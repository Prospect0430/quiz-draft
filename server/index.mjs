import {readFileSync} from 'node:fs';
import {createInterface} from 'node:readline';

// No network, file writes, telemetry, stored answers or tool for submitting a choice.
const app=readFileSync(new URL('./app.html',import.meta.url),'utf8');
const uri='ui://quiz-draft/answer-v2.html';
const mimeType='text/html;profile=mcp-app';
const meta={name:'quiz-draft',version:'1.1.0',title:'随堂点答'};
const guidance='用户想互动学习、出题或自测时，把题面交给 show_quiz 一次。支持单选、多选、判断、填空，填空每空用（ ）标记。题面不得含答案、提示性解析或隐藏答案。不要重复输出题面。仅在用户主动发送后按原题号批改。填空用「…」表示，多空以 / 分隔。未答位置用 - 表示，不能错位。';
const resource={uri,name:'quiz-draft-sheet',title:'随堂点答',mimeType};
const noNetwork={connectDomains:[],resourceDomains:[],frameDomains:[]};
const viewMeta={ui:{availableDisplayModes:['inline'],csp:noNetwork,prefersBorder:false},
  'openai/ui':{preferredDisplayMode:'inline',availableDisplayModes:['inline']},
  'openai/widgetPrefersBorder':false,'openai/widgetDescription':'用户在题干括号中选答，最后自主将简短答案填入当前草稿。不要在消息里重复试卷。'};
const tool={name:'show_quiz',title:'随堂点答',
  description:'将题目、笔记或图片内容变成聊天中的交互练习。整卷一次传入，支持单选、多选、判断和可直接打字的填空题。仅提供题面，保留原题号。用户主动发送后再批改。',
  inputSchema:{type:'object',additionalProperties:false,required:['title','questions'],properties:{
    title:{type:'string',minLength:1,maxLength:80,description:'试卷短标题'},
    passage:{type:'string',maxLength:12000,description:'可选的共用材料。'},
    questions:{type:'array',minItems:1,maxItems:100,items:{
      type:'object',additionalProperties:false,required:['type','stem'],properties:{
        number:{type:'integer',minimum:1,maximum:9999,description:'不重复的原题号，省略时从 1 起按顺序编号'},
        type:{type:'string',enum:['单选','多选','判断','填空']},
        stem:{type:'string',minLength:1,maxLength:3000,description:'题干。填空题用 1 至 8 个（ ）表示空位，也识别连续下划线。无空位时末尾补一个。不要传答案。'},
        options:{type:'array',minItems:2,maxItems:8,items:{type:'string',minLength:1,maxLength:1000},description:'按原顺序给出纯选项文本，省去 A、B 等标号。判断和填空题省略此字段。'}
      }
    }}
  }},
  annotations:{readOnlyHint:true,destructiveHint:false,openWorldHint:false,idempotentHint:true},
  _meta:{ui:{resourceUri:uri},'openai/outputTemplate':uri,'openai/toolInvocation/invoking':'正在排题','openai/toolInvocation/invoked':'试卷已就绪'}
};
function check(ok,message){if(!ok)throw new Error(message)}
function plain(x,max){return typeof x==='string'&&x.trim().length>0&&x.length<=max}
function hasKeys(obj,allow){
  return !!obj&&typeof obj==='object'&&!Array.isArray(obj)&&Object.keys(obj).every(k=>allow.includes(k))
}
function quiz(a){
  check(hasKeys(a,['title','questions','passage']),'请传入题面，去掉答案、解析及额外字段。');
  check(plain(a.title,80),'请填写简短标题。');
  check(a.passage===undefined||typeof a.passage==='string'&&a.passage.length<=12000,'共用材料过长。');
  check(Array.isArray(a.questions)&&a.questions.length>0&&a.questions.length<=100,'请提供 1 至 100 道题。');
  const seen=new Set();
  const questions=a.questions.map((q,i)=>{
    check(hasKeys(q,['number','stem','options','type']),'第 '+(i+1)+' 道题只接受题号、题型、题干和选项。');
    const number=q.number===undefined?i+1:q.number;
    check(Number.isInteger(number)&&number>=1&&number<=9999&&!seen.has(number),'请检查第 '+(i+1)+' 道题的题号，不能重复。');
    seen.add(number);
    check(['单选','多选','判断','填空'].includes(q.type)&&plain(q.stem,3000),'请检查第 '+number+' 题的题干和题型。');
    if(q.type==='填空'){
      check(q.options===undefined,'第 '+number+' 题为填空题，请省略选项。');
      const blanks=Math.max(1,(q.stem.match(/（[ \t　]*）|\([ \t　]*\)|_{2,}|＿{2,}/gu)||[]).length);
      check(blanks<=8,'第 '+number+' 题超过 8 个空，请拆成多题。');
      return {number,type:q.type,stem:q.stem.trim(),blanks,options:[]};
    }
    let opts=q.options;
    if(q.type==='判断'){
      check(opts===undefined||Array.isArray(opts)&&opts.length===2&&
        ['对','正确','√','是'].includes(opts[0])&&['错','错误','×','否'].includes(opts[1]),'判断题省略选项即可。');
      opts=['对','错'];
    }
    check(Array.isArray(opts)&&opts.length>=2&&opts.length<=8&&opts.every(v=>plain(v,1000)),'请补齐第 '+number+' 题选项。');
    const options=opts.map(v=>v.trim());
    check(new Set(options).size===options.length,'第 '+number+' 题有重复选项。');
    return {number,type:q.type,stem:q.stem.trim(),options};
  });
  return {title:a.title.trim(),passage:a.passage?.trim()||'',questions};
}
const modernVersion='2026-07-28';
const legacyVersions=['2025-11-25','2025-06-18','2025-03-26','2024-11-05'];
const capabilities={tools:{listChanged:false},resources:{subscribe:false,listChanged:false}};
const cacheable=new Set(['server/discover','tools/list','resources/list','resources/templates/list','resources/read']);
// A stdio connection may use the legacy handshake or per-request metadata.
// Keep the protocol envelope outside the answer sheet and UI payload.
let legacy=false;
function complete(method,body){
  return {
    ...body,resultType:'complete',
    ...(cacheable.has(method)?{cacheScope:'private',ttlMs:0}:{}),
    _meta:{...body._meta,'io.modelcontextprotocol/serverInfo':meta}
  };
}
function rpc(input){
  const {id,method,params={}}=input||{};
  const err=(code,message,data)=>({jsonrpc:'2.0',id:id??null,error:{code,message,data}});
  if(input?.jsonrpc!=='2.0'||typeof method!=='string')return err(-32600,'Invalid request');
  if(id===undefined)return;
  const requested=params?._meta?.['io.modelcontextprotocol/protocolVersion'];
  if(method==='initialize')legacy=true;
  if(method==='server/discover')legacy=false;
  if(requested&&requested!==modernVersion&&!legacyVersions.includes(requested)&&method!=='server/discover'&&method!=='initialize'){
    return err(-32022,'Unsupported protocol version',{requested,supported:[modernVersion]});
  }
  const modern=method==='server/discover'||(method!=='initialize'&&(requested?requested===modernVersion:!legacy));
  const ok=body=>({jsonrpc:'2.0',id,result:modern?complete(method,body):body});
  switch(method){
    case 'initialize':return ok({protocolVersion:legacyVersions.includes(params?.protocolVersion)?params.protocolVersion:legacyVersions[0],capabilities,serverInfo:meta,instructions:guidance});
    case 'server/discover':return ok({supportedVersions:[modernVersion],capabilities,instructions:guidance});
    case 'ping':return ok({});
    case 'tools/list':return ok({tools:[tool]});
    case 'resources/list':return ok({resources:[resource]});
    case 'resources/templates/list':return ok({resourceTemplates:[]});
    case 'resources/read':return [uri,'ui://quiz-draft/answer-v1.html'].includes(params?.uri)?ok({contents:[{uri:params.uri,mimeType,text:app,_meta:viewMeta}]}):err(-32002,'Unknown quiz resource');
    case 'tools/call':{
      if(params?.name!==tool.name)return err(-32602,'Unknown tool');
      try{
        const sheet=quiz(params.arguments);
        return ok({structuredContent:sheet,content:[{type:'text',text:'已生成《'+sheet.title+'》，共 '+sheet.questions.length+' 题。等用户主动发送答案后再批改。'}],_meta:{'openai/outputTemplate':uri}});
      }catch(e){return ok({isError:true,content:[{type:'text',text:e.message}]})}
    }
    default:return err(-32601,'Method not found');
  }
}
const lines=createInterface({input:process.stdin,crlfDelay:Infinity,terminal:false});
for await(const line of lines){
  if(!line.trim())continue;
  let reply;
  try{reply=rpc(JSON.parse(line))}catch{reply={jsonrpc:'2.0',id:null,error:{code:-32700,message:'Parse error'}}}
  if(reply)process.stdout.write(JSON.stringify(reply)+'\n');
}
