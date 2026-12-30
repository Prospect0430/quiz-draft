import {randomUUID} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {createInterface} from 'node:readline';

// No network, file writes, telemetry, stored answers or tool for submitting a choice.
const app=readFileSync(new URL('./app.html',import.meta.url),'utf8');
const uri='ui://quiz-draft/answer-v2.html';
const mimeType='text/html;profile=mcp-app';
const meta={name:'quiz-draft',version:'1.2.0',title:'随堂点答'};
const guidance='用户想互动学习、出题或自测时，把题面交给 show_quiz 一次。支持单选、多选、判断、填空，填空每空用（ ）标记。题面不得含答案、提示性解析或隐藏答案。不要重复输出题面。仅在用户主动发送后调用 grade_quiz 按原题号批改。填空用「…」表示，多空以 / 分隔。未答位置用 - 表示，不能错位。';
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
const outcomes=['正确','错误','部分正确','未答','待确认'];
const fields={
  number:{type:'integer',minimum:1,maximum:9999},
  type:tool.inputSchema.properties.questions.items.properties.type,
  stem:{type:'string',minLength:1,maxLength:3000},
  status:{type:'string',enum:outcomes},
  answer:{type:'string',minLength:1,maxLength:2500},
  expected:{type:'string',minLength:1,maxLength:2500},
  explanation:{type:'string',minLength:1,maxLength:2000}
};
const grade={name:'grade_quiz',title:'随堂点答 · 批改报告',
  description:'仅在用户主动提交答案并需要批改时使用。按原题号逐题给出题干、作答、参考答案与解析，未答写 -，无法判定写待确认。多空逐空解释。不要读取本地草稿。',
  annotations:tool.annotations,
  _meta:{ui:{resourceUri:uri},'openai/outputTemplate':uri},
  inputSchema:{type:'object',additionalProperties:false,required:['title','results'],properties:{
    title:tool.inputSchema.properties.title,
    results:{type:'array',minItems:1,maxItems:100,items:{type:'object',additionalProperties:false,required:Object.keys(fields),properties:fields}}
  }}
};
function report(input){
  check(hasKeys(input,['title','results'])&&plain(input.title,80)&&Array.isArray(input.results)&&input.results.length>=1&&input.results.length<=100,'请提供标题与 1–100 条批改结果');
  const seen=new Set();
  for(const row of input.results){
    check(hasKeys(row,Object.keys(fields)),'批改字段无效');
    for(const [key,spec] of Object.entries(fields)){
      const v=row[key];
      check(spec.enum?spec.enum.includes(v):key==='number'?Number.isInteger(v)&&v>=1&&v<=9999&&!seen.has(v):plain(v,spec.maxLength),'请检查批改字段 '+key);
    }
    seen.add(row.number);
  }
  const total=input.results.length;
  const correct=input.results.filter(r=>r.status==='正确').length;
  return {structuredContent:input,content:[{type:'text',text:input.title+' · 整题正确 '+correct+' / '+total}],_meta:{'openai/outputTemplate':uri}};
}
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
    case 'tools/list':return ok({tools:[tool,grade]});
    case 'resources/list':return ok({resources:[resource]});
    case 'resources/templates/list':return ok({resourceTemplates:[]});
    case 'resources/read':return [uri,'ui://quiz-draft/answer-v1.html'].includes(params?.uri)?ok({contents:[{uri:params.uri,mimeType,text:app,_meta:viewMeta}]}):err(-32002,'Unknown quiz resource');
    case 'tools/call':{
      if(params?.name===grade.name){
        try{return ok(report(params.arguments))}catch(e){return ok({isError:true,content:[{type:'text',text:e.message}]})}
      }
      if(params?.name!==tool.name)return err(-32602,'Unknown tool');
      try{
        const sheet=quiz(params.arguments);
        return ok({structuredContent:{...sheet,quizId:randomUUID()},content:[{type:'text',text:'已生成《'+sheet.title+'》，共 '+sheet.questions.length+' 题。等用户主动发送答案后再批改。'}],_meta:{'openai/outputTemplate':uri}});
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
