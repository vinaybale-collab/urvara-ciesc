'use strict';
const fs=require('node:fs');
const e=require('../src/engine'),{questions}=require('../src/http');
const {factors,receipt}=require('../src/registry');
fs.mkdirSync('data',{recursive:true});
fs.writeFileSync('data/factors.json',JSON.stringify(factors));
const save=(file,obj)=>fs.writeFileSync(file,JSON.stringify(obj,null,2)+'\n');
const obj=properties=>({type:'object',properties,required:Object.keys(properties)});
const decimal={type:'number'}, nullable={type:['number','null']}, str={type:'string'};
const array=items=>({type:'array',items});
const common={version:str,receipt:obj({version:str,registry:str,registrySha256:str,engineSha256:str})};
const legacyResults={
  footprint:obj({...common,biodiversity:{type:['object','null']},serviceValue:{type:['object','null']},serviceAccount:array({type:'object'}),scope:str,missing:array(str),activityCoverage:obj({answered:decimal,total:decimal}),
    kgCO2e:decimal,climateAcres:decimal,benchmark:{type:'object',additionalProperties:obj({tonnesCarbonHaYr:decimal,acres:decimal})},
    dietWaterM3Year:{type:['object','null']},foodLandAcreYears:nullable,residentialAcres:nullable,householdWaterM3PerPersonYear:nullable,
    categoryTotals:array(obj({label:str,kgCO2e:nullable,fraction:nullable})),drivers:array(obj({key:str,label:str,kgCO2e:decimal,fraction:decimal,reduceByTenPercent:obj({kgCO2e:decimal,climateAcres:decimal})})),
    rows:array(obj({key:str,label:str,unit:str,input:decimal,annualMultiplier:decimal,share:decimal,quantity:decimal,source:str,kgPerUnit:nullable,kgCO2e:nullable,landM2Years:nullable})),caveats:array(str)}),
  project:obj({...common,cumulativeAdditionalMsaAcreYears:nullable,context:{type:['object','null']},serviceValue:{type:['object','null']},serviceAccount:array({type:'object'}),msaYear:nullable,msaHeldAcreYears:nullable,additionalMsaAcreYears:nullable,byHabitat:array({type:'object'}),weakestDimensionAcres:nullable,serviceSensitivity:array({type:'object'}),state:str,district:str,boundaryAcres:decimal,excludedAcres:decimal,assessedAcres:decimal,
    referenceAcres:nullable,horizonYears:nullable,incrementalReferenceAcres:nullable,climateAcres:nullable,priceYear:nullable,
    selectedServicesInrYear:nullable,subtotals:array(obj({method:str,acres:decimal,inrYear:decimal})),
    parcels:array(obj({name:str,habitat:str,acres:decimal,ha:decimal,reference:{type:['string','null']},
      condition:{type:['object','null']},referenceAcres:nullable,projection:{type:['object','null']},
      valuation:{type:['object','null']},comparisons:array({type:'object'}),carbon:{type:['object','null']}})),warnings:array(str)}),
  factors:{type:'object'},questions:obj({version:str,groups:array({type:'object'}),project:{type:'object'},sources:{type:'object'}})
};
const results=require('./openapi-contract')(e,questions,factors,legacyResults);
const api={openapi:'3.1.0',info:{title:'Urvara CIESC · India',version:e.version,
  description:'Screening only. Inputs are per person unless the prompt says shared. Climate and condition acres are distinct. See METHODOLOGY.md.'},servers:[{url:'https://urvara-ciesc.vinay-bale.workers.dev',description:'Urvara public beta'}],paths:{}};
const json=(schema,example)=>({'application/json':{schema,example}});
const person=structuredClone(e.personSchema);
for(const g of e.groups)for(const [k,l,u] of g.fields)person.properties[k].description=l+' ('+u+')';
const details={
footprint:'Inputs describe one person over 365 days. Residents is required. Only grid, water, LPG and ground area are divided by residents. Enter at least one emissions field or a diet pattern; an explicit zero counts, but water, plot or serviceAccount alone do not. A diet pattern and itemised food are mutually exclusive, including food zeros. Omit unknown inputs; null input is invalid. Never add carbon, food-land, MSA or service acres together. No air-pollution or offset estimate.',
project:'Use a state, district, boundaryArea, shared area unit and uniquely named, nonoverlapping parcels; boundaryArea must equal parcels plus exclusions within 1e-9 × max(1,boundaryArea). Pin context is optional (decimal degrees; 2015 Kodagu tile only), never a site score. No place lookup, KML/raster ingestion or habitat inference. Use condition OR observations and identify a local reference; scenarios also require current condition and one common horizon. Regional services require eligible Karnataka habitat, beneficiaries and overlapReview with multiple services; local flows are an alternative per parcel. Valuations use one price year; incomplete or mixed valuation methods suppress overall subtotal. Annual MSA and consecutive MSA series are alternatives, terrestrial only; align annual years and series across parcels. Project condition/annual MSA is not a funding recommendation.',
questions:'Returns authoritative labels, units and limits plus diet and project metadata. Apply conditional rules in the POST operations in addition to field-level metadata.',
factors:'Versioned public factor snapshot. Save alongside the result receipt. A factor source or rate is not proof of site-level benefit.'
};
const headers=Object.fromEntries(Object.entries({'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'GET, POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Access-Control-Max-Age':'3600'}).map(([k,v])=>[k,{schema:{type:'string'},example:v}]));
const error=(description,example,withPath=false)=>({description,headers,content:json(obj(withPath?{error:str,path:str}:{error:str}),withPath?{error:example,path:'$'}:{error:example})});
api.paths['/']={get:{operationId:'status',summary:'Public Worker identity, version and route list',responses:{200:{description:'Worker status',headers,content:json(results.root,{name:'Urvara CIESC',version:e.version,routes:['/api/v2/footprint','/api/v2/project','/api/v2/questions','/api/v2/factors']})}}}};
api['x-transport-notes']='Unknown paths or non-GET requests to / return JSON 404 Route not found. POST accepts UTF-8 application/json with optional media parameters, up to 65,536 bytes. JSON 500 reports an unexpected calculation failure; edge or network failures can have other shapes. CORS is credential-free.';
const hasAny=keys=>({anyOf:keys.map(k=>({required:[k]}))});
person.allOf=[hasAny(['dietPattern',...e.groups.flatMap(g=>g.fields).filter(f=>f[4]!==undefined).map(f=>f[0])]),{if:{required:['dietPattern']},then:{not:hasAny(e.groups.flatMap(g=>g.fields).filter(f=>f[5]==='food').map(f=>f[0]))}}];
const project=structuredClone(questions.project.schema);
const parcel=project.properties.parcels.items;
const has=(...keys)=>({required:keys});
parcel.dependentRequired={condition:['reference'],observations:['reference'],scenario:['reference'],services:['beneficiaries'],beneficiaries:['services']};
parcel.allOf=[
  {not:has('condition','observations')},{not:has('local','services')},{not:has('annualMSA','msaSeries')},
  {if:has('scenario'),then:hasAny(['condition','observations'])},
  {if:{required:['services'],properties:{services:{minItems:2}}},then:has('overlapReview')},
  {if:{required:['habitat'],properties:{habitat:{const:'openWater'}}},then:{properties:{services:{items:{enum:['purification','recharge']}}}}},
  {if:{required:['habitat'],properties:{habitat:{enum:['openWater','estuary','mangrove','wetland','seagrass']}}},then:{not:hasAny(['annualMSA','msaSeries'])}}
];
details.project+=' Open water accepts only purification and recharge as regional services. The Worker also checks observed values against distinct anchors, later species surveys, unique service names within local parcel valuations, and unique normalized service + zone + period lines. Service-ledger totals require every line priced in the same period and price year; otherwise serviceValue is null. These cross-record arithmetic and date checks are enforced by the Worker even when basic JSON Schema passes.';
for(const [name,schema,input,raw] of [
  ['footprint',person,e.examplePerson,e.footprint(e.examplePerson)],
  ['project',project,e.exampleProject,e.project(e.exampleProject)],
  ['questions',null,null,questions],['factors',null,null,factors]]){
  const output=schema?{...raw,receipt}:raw;
  const op={operationId:name,description:details[name],summary:({footprint:'Estimate personal pressures over 365 days',project:'Assess Indian reserve parcels, services and change',questions:'Retrieve prompts and acceptable fields',factors:'Download the public versioned calculation factors'})[name],responses:{200:{description:'Calculated response',content:json(results[name],output)},
    default:{description:'Invalid request',content:json(obj({error:str}),{error:'Invalid request'})}}};
  op.responses[200].headers=headers;
  const allowed=schema?'POST':'GET';
  op.responses[405]=error('Method not allowed','Use '+allowed);
  op.responses[405].headers={...headers,Allow:{schema:{type:'string'},example:allowed}};
  op.responses[404]=error('Route not found','Route not found');
  if(schema){
    op.responses[400]=error('Malformed JSON','Malformed JSON');
    op.responses[413]=error('Request exceeds 64 KiB','Body exceeds 64 KiB');
    op.responses[415]=error('Expected JSON','Use application/json');
    op.responses[422]=error('Input does not validate or is not supported',name==='project'?'$.state is required':'$ needs at least one emissions activity',true);
    if(name==='project')op.responses[422].content['application/json'].example.path='$.state';
    op.responses[500]=error('Calculation failed','Unable to calculate');
    for(const r of Object.values(op.responses))r.headers??=headers;
    op.requestBody={required:true,content:json(schema,input)};
    const ids=name==='footprint'?['footprint','quick','bengaluru-hybrid','bengaluru-hybrid-water']:['project','digital-reserve','bhagamandala-scenario-base','bhagamandala-demo-pin','kanha-worked-scenario','water-funding-supply'];
    for(const side of [op.requestBody.content['application/json'],op.responses[200].content['application/json']]){
      const outputSide=side===op.responses[200].content['application/json'];delete side.example;
      side.examples=Object.fromEntries(ids.map(id=>[id,{summary:id.replaceAll('-',' '),externalValue:'https://vinaybale-collab.github.io/urvara-ciesc/v2/examples/'+id+(outputSide?'-result':'')+'.json'}]));
    }

    save('examples/'+name+'.json',input);
    save('examples/'+name+'-result.json',output);
  }
  api.paths['/api/v2/'+name]={[schema?'post':'get']:op,options:{operationId:name+'Preflight',summary:'CORS preflight',responses:{204:{description:'Preflight accepted; no response body',headers}}}};
}
save('openapi.json',api);
const read=f=>fs.readFileSync(f,'utf8');
const page=read('index.html').replace(/<footer.*?<\/footer>/,'').replace('src="logo.webp"','src="data:image/webp;base64,'+fs.readFileSync('logo.webp').toString('base64')+'"')
  .replace(/<script src="((?:src|data)\/\w+.js)"><\/script>/g,(_,f)=>'<script>'+read(f)+'</script>');
fs.mkdirSync('dist',{recursive:true});
fs.writeFileSync('dist/Urvara-CIESC-v2.html',page);
for(const [name,calc] of [['quick',e.footprint],['digital-reserve',e.project]]){
  save('examples/'+name+'-result.json',{...calc(JSON.parse(read('examples/'+name+'.json'))),receipt});
}
// Generate a single self-contained ES module usable in a browser or edge runtime.
const tile=read('data/kodagu.js').split("if(typeof module")[0];
const core=read('src/engine.js').split("\nif(typeof module")[0]
  .replace("typeof module!=='undefined'?require('../data/kodagu'):globioTile","globioTile");
const metadata={factors,questions,receipt};
fs.writeFileSync('dist/Urvara-API.mjs',[tile,core,...Object.entries(metadata).map(([k,v])=>'const '+k+'='+JSON.stringify(v)+';'),
  read('src/worker-template.txt')].join('\n'));
