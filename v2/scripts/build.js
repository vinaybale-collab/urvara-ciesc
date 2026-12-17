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
const results={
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
const api={openapi:'3.1.0',info:{title:'Urvara CIESC · India',version:e.version,
  description:'Screening only. Inputs are per person unless the prompt says shared. Climate and condition acres are distinct. See METHODOLOGY.md.'},servers:[{url:'https://urvara-ciesc.vinay-bale.workers.dev',description:'Urvara public beta'}],paths:{}};
const json=(schema,example)=>({'application/json':{schema,example}});
const person=structuredClone(e.personSchema);
for(const g of e.groups)for(const [k,l,u] of g.fields)person.properties[k].description=l+' ('+u+')';
for(const [name,schema,input,raw] of [
  ['footprint',person,e.examplePerson,e.footprint(e.examplePerson)],
  ['project',questions.project.schema,e.exampleProject,e.project(e.exampleProject)],
  ['questions',null,null,questions],['factors',null,null,factors]]){
  const output=schema?{...raw,receipt}:raw;
  const op={operationId:name,summary:({footprint:'Estimate personal pressures over 365 days',project:'Assess Indian reserve parcels, services and change',questions:'Retrieve prompts and acceptable fields',factors:'Download the public versioned calculation factors'})[name],responses:{200:{description:'Calculated response',content:json(results[name],output)},
    default:{description:'Invalid request',content:json(obj({error:str}),{error:'Invalid request'})}}};
  if(schema){
    for(const [status,description] of Object.entries({400:'Malformed JSON',405:'Method not allowed',413:'Request exceeds 64 KiB',415:'Expected JSON',422:'Invalid input or unsupported evidence'})){
      op.responses[status]={description,content:json(status==='422'?{type:'object',properties:{error:str,path:str},required:['error']}:obj({error:str}),{error:description})};
    }
    op.requestBody={required:true,content:json(schema,input)};
    save('examples/'+name+'.json',input);
    save('examples/'+name+'-result.json',output);
  }
  api.paths['/api/v2/'+name]={[schema?'post':'get']:op};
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
