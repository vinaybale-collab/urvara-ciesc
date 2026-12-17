'use strict';
const e=require('./engine');
const {factors,receipt}=require('./registry');
const limit=65536;
const send=(res,status,body)=>{
  res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
  res.end(JSON.stringify(body));
};
const publicProjectSchema=structuredClone(e.projectSchema);
delete publicProjectSchema.properties.parcels.items.properties.esvdRecords;
const questions={version:e.version,dietPatterns:factors.dietPatterns,groups:e.groups.map(g=>({...g,fields:g.fields.map(([key,label,unit,max])=>
  ({key,label,unit,required:key==='residents',max,min:key==='residents'?1:0}))})),
  project:{habitats:e.habitats,services:e.services,condition:e.conditionFields,schema:publicProjectSchema},
  sources:e.sources};
function endpoint(name,db=null){
  return async(req,res)=>{
    const method=['questions','factors'].includes(name)?'GET':'POST';
    if(req.method!==method){res.setHeader('Allow',method);return send(res,405,{error:'Use '+method})}
    if(method==='GET')return send(res,200,name==='factors'?factors:questions);
    if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||''))return send(res,415,{error:'Use application/json'});
    try{
      let data=req.body;
      if(data===undefined){
        const chunks=[];
        let size=0;
        for await(const chunk of req){
          size+=chunk.length;
          if(size>limit)return send(res,413,{error:'Body exceeds 64 KiB'});
          chunks.push(chunk);
        }
        data=Buffer.concat(chunks).toString('utf8');
      }
      if(Buffer.byteLength(typeof data==='string'?data:JSON.stringify(data))>limit)return send(res,413,{error:'Body exceeds 64 KiB'});
      if(typeof data==='string')data=JSON.parse(data);
      const result=name==='footprint'?e.footprint(data):e.project(data,db);
      return send(res,200,{...result,receipt});
    }catch(err){
      if(err instanceof e.InputError)return send(res,422,{error:err.message,path:err.path});
      if(err instanceof SyntaxError)return send(res,400,{error:'Malformed JSON'});
      return send(res,500,{error:'Unable to calculate'});
    }
  };
}
module.exports={endpoint,questions};
