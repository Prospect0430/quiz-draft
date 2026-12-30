const fs=require('fs'),cp=require('child_process'),assert=require('assert/strict')
const title='光与色彩 · 随堂练习'
const questions=[{number:1,type:'单选',stem:'晴朗的白天，天空通常呈现（ ）色。',options:['红','蓝','黄']},{number:2,type:'多选',stem:'下列属于光的三原色的有（ ）。',options:['红光','绿光','蓝光','黄光']},{number:3,type:'填空',stem:'红光和绿光等量叠加得到（ ）光。'}]
const results=questions.map(({number,type,stem},i)=>({number,type,stem,status:['正确','部分正确','正确'][i],answer:['B','AC','黄'][i],expected:['B · 蓝','ABC · 红光、绿光、蓝光','黄'][i],explanation:['空气分子对短波蓝光的散射更强。','漏选了 B。屏幕用红、绿、蓝三种光混合出不同颜色。','加色混合中，红光与绿光叠加可得到黄光。'][i]}))
const call=(name,args)=>({name,arguments:args})
const req=[call('show_quiz',{title,questions}),call('grade_quiz',{title,results}),call('grade_quiz',{title,results:[results[0],results[0]]}),call('show_quiz',{title,questions}),call('show_quiz',{title,questions:Array.from({length:100},(_,i)=>({...questions[0],number:i+1}))})]
const out=cp.execFileSync(process.execPath,[require('path').join(__dirname,'../server/index.mjs')],{input:req.map((params,id)=>JSON.stringify({jsonrpc:'2.0',id,method:'tools/call',params})).join('\n')+'\n'}).toString().trim().split('\n').map(x=>JSON.parse(x).result)
assert(out[2].isError);assert(out[0].structuredContent.quizId!==out[3].structuredContent.quizId)

const vm=require('node:vm')
const html=fs.readFileSync(require('path').join(__dirname,'../server/app.html'),'utf8')
const state=new Map(), sent=[]
async function open(index,blocked=false){
  const nodes=[], ids={}
  class Node{
    constructor(){this.children=[];this.style={};this.attrs={};this.events={};this.value='';nodes.push(this)}
    querySelector(sel){return sel==='main'?ids.paper:ids[sel.slice(1)]}
    querySelectorAll(){return nodes.filter(n=>n.className==='mq-input')}
    append(...kids){this.children.push(...kids)}
    replaceChildren(...kids){this.children=kids}
    setAttribute(k,v){this.attrs[k]=v}
    getAttribute(k){return this.attrs[k]}
    addEventListener(k,f){this.events[k]=f}
    dispatchEvent(e){this.events[e.type]?.(e)}
    click(){if(!this.disabled)return (this.onclick||this.events.click)?.({isTrusted:true})}
    scrollIntoView(){}
    focus(){}
  }
  for(const [,id] of html.matchAll(/id="([^"]+)"/g))ids[id]=new Node()
  ids.paper=new Node()
  ids['mq-confirm'].hidden=true
  let receive
  const parent={postMessage(m){
    if(m.method==='ui/message')sent.push(m.params)
    if(m.id)queueMicrotask(()=>receive({source:parent,data:{id:m.id,jsonrpc:'2.0',result:{hostCapabilities:{experimental:{'openai/message':{}}}}}}))
  }}
  const sandbox={window:{parent,addEventListener(k,f){receive=f}},Event,
    localStorage:{setItem(k,v){if(blocked)throw Error();state.set(k,v)},getItem(k){if(blocked)throw Error();return state.get(k)||null},removeItem(k){state.delete(k)}},
    document:{getElementById:k=>ids[k],createElement:()=>new Node(),createElementNS:()=>new Node(),addEventListener(){}},
    requestAnimationFrame:()=>1,setTimeout:()=>1,clearTimeout(){}}
  vm.runInNewContext(html.split('<script>')[1].split('</script>')[0],sandbox)
  await new Promise(resolve=>setImmediate(resolve))
  receive({source:parent,data:{jsonrpc:'2.0',method:'ui/notifications/tool-result',params:out[index]}})
  assert.equal(ids.loading.hidden,true,ids.loading.textContent)
  return {all:cls=>nodes.filter(n=>n.className===cls),get:k=>ids['mq-'+k]}
}
async function run(){
  let {all,get}=await open(0)
  for(const i of [1,3,5])all('mq-option')[i].click()
  all('mq-flag')[0].click()
  const input=all('mq-input')[0]
  input.value='黄';input.dispatchEvent(new Event('input'))
  ;({all,get}=await open(0))
  assert.equal(all('mq-input')[0].value,'黄')
  assert.equal(all('mq-flag')[0].attrs['aria-pressed'],'true')
  get('reset').click();get('cancel').click()
  assert.equal(sent.length,0)
  await get('fill').click()
  assert.equal(sent.length,1)
  assert.equal(sent[0]._meta['openai/message'].send,false)
  assert.equal(sent[0].content[0].text,'1.B 2.AC 3.「黄」')
  assert.equal((await open(3)).all('mq-input')[0].value,'')
  get('reset').click();get('erase').click()
  assert.equal((await open(0)).all('mq-input')[0].value,'')
  ;({all,get}=await open(4))
  get('next').click()
  assert.match((await open(4)).get('page').textContent,/2 \/ 25/)
  ;({all,get}=await open(1))
  all('qd-tools')[0].children[1].click()
  assert.equal(all('qd-row').filter(row=>!row.hidden).length,1)
  ;({all,get}=await open(0,true))
  all('mq-option')[0].click()
  assert.match(get('memory').textContent,/无法保存/)
  console.log('Quiz Draft smoke tests passed')
}
run().catch(e=>{console.error(e);process.exitCode=1})
