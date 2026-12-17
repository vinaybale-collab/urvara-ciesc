import fs from 'node:fs';import assert from 'node:assert/strict';import worker from '../dist/Urvara-API.mjs';
const api=JSON.parse(fs.readFileSync('openapi.json'));const root='https://contract.test';
function errors(s,v,p='$'){
if(s===true||s==null)return [];if(s===false)return[p+' prohibited'];
let a=[];if(s.allOf)for(const x of s.allOf)a.push(...errors(x,v,p));
if(s.anyOf&&!s.anyOf.some(x=>!errors(x,v,p).length))a.push(p+' anyOf');
if(s.oneOf&&s.oneOf.filter(x=>!errors(x,v,p).length).length!==1)a.push(p+' oneOf');
if(s.if&&!errors(s.if,v,p).length&&s.then)a.push(...errors(s.then,v,p));
if(s.not&&!errors(s.not,v,p).length)a.push(p+' not');
if(v&&typeof v==='object'&&!Array.isArray(v))for(const [k,fields] of Object.entries(s.dependentRequired??{}))if(Object.hasOwn(v,k))for(const f of fields)if(!Object.hasOwn(v,f))a.push(p+'.'+f+' dependentRequired');
if(s.const!==undefined&&s.const!==v)a.push(p+' const');
if(s.enum&&!s.enum.includes(v))a.push(p+' enum');
let type=v===null?'null':Array.isArray(v)?'array':typeof v;
let ok=t=>t==='integer'?Number.isInteger(v):t===type;
if(s.type&&!(Array.isArray(s.type)?s.type:[s.type]).some(ok))return [...a,p+' type '+type+' not '+s.type];
if(v!==null&&type==='object'){for(const k of s.required??[])if(!Object.hasOwn(v,k))a.push(p+'.'+k+' missing');for(const [k,x] of Object.entries(v)){const b=s.properties?.[k]??s.additionalProperties;if(b!==undefined)a.push(...errors(b,x,p+'.'+k));}}
if(type==='array'){if(s.minItems!==undefined&&v.length<s.minItems||s.maxItems!==undefined&&v.length>s.maxItems)a.push(p+' length');if(s.uniqueItems&&new Set(v.map(x=>JSON.stringify(x))).size!==v.length)a.push(p+' duplicate');v.forEach((x,i)=>a.push(...errors(s.items,x,p+'['+i+']')));}
if(type==='string'&&(s.minLength!==undefined&&v.length<s.minLength||s.maxLength!==undefined&&v.length>s.maxLength||s.pattern&&!new RegExp(s.pattern).test(v)))a.push(p+' text bounds');
if(type==='number'&&(s.maximum!==undefined&&v>s.maximum||s.minimum!==undefined&&v<s.minimum))a.push(p+' number bounds');
return a}
function check(s,v,name){assert.deepEqual(errors(s,v),[],name)}
const asJSON=async (path,method='GET',body)=>{const r=await worker.fetch(new Request(root+path,{method,headers:{'Content-Type':'application/json',Origin:'https://earthship.vercel.app'},body:body===undefined?undefined:JSON.stringify(body)}));return [r,r.status===204?null:await r.json()]};
let count=0;
for(const fname of fs.readdirSync('examples').filter(n=>n.endsWith('-result.json'))){
 const out=JSON.parse(fs.readFileSync('examples/'+fname)),input=JSON.parse(fs.readFileSync('examples/'+fname.replace('-result',''))),key='residents' in input?'footprint':'project',p='/api/v2/'+key,op=api.paths[p].post;
 check(op.requestBody.content['application/json'].schema,input,fname+' input');check(op.responses[200].content['application/json'].schema,out,fname+' output');
 let [r,body]=await asJSON(p,'POST',input);assert.equal(r.status,200);assert.deepEqual(body,out,fname);
 count++;
}
for(const p of ['/', '/api/v2/questions','/api/v2/factors']){const [r,v]=await asJSON(p);assert.equal(r.status,200);check(api.paths[p].get.responses[200].content['application/json'].schema,v,p)}
for(const p of Object.keys(api.paths).filter(p=>p!=='/')){const [r]=await asJSON(p,'OPTIONS');assert.equal(r.status,204);assert.equal(r.headers.get('access-control-allow-origin'),'*')}
const p='/api/v2/footprint';for(const invalid of [{residents:1},{residents:1,water:2},{residents:1,dietPattern:'riceSimple',rice:0}]){assert.notEqual(errors(api.paths[p].post.requestBody.content['application/json'].schema,invalid).length,0);const [r,v]=await asJSON(p,'POST',invalid);assert.equal(r.status,422);check(api.paths[p].post.responses[422].content['application/json'].schema,v,'422')}
const v=JSON.parse(fs.readFileSync('examples/project.json'));v.location={longitude:80,latitude:22};const path='/api/v2/project';const [r,y]=await asJSON(path,'POST',v);assert.equal(r.status,200);assert.equal(y.context.status,'outside regional tile');check(api.paths[path].post.responses[200].content['application/json'].schema,y,'outside tile');
const proj=api.paths['/api/v2/project'].post.requestBody.content['application/json'].schema;
for(const patch of [
  p=>{delete p.beneficiaries},
  p=>{p.local={}},
  p=>{delete p.condition},
  p=>{delete p.overlapReview},
  p=>{p.habitat='openWater'}
]){const input=JSON.parse(fs.readFileSync('examples/project.json'));patch(input.parcels[0]);assert.ok(errors(proj,input).length);const [r]=await asJSON('/api/v2/project','POST',input);assert.equal(r.status,422);}
console.log('Verified '+count+' fixture pairs against strict OpenAPI response shapes and live-engine replay; GETs, CORS, outside tile and footprint rejections pass.');
