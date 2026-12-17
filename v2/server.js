'use strict';
const http=require('node:http'), fs=require('node:fs'), path=require('node:path');
const {endpoint}=require('./src/http');
function createServer(db=null){
  const routes=new Map(['questions','footprint','project','factors'].map(k=>['/api/v2/'+k,endpoint(k,db)]));
  const assets=new Map(Object.entries({'/':'text/html','/index.html':'text/html','/src/engine.js':'text/javascript',
    '/data/kodagu.js':'text/javascript','/src/ui.js':'text/javascript','/logo.webp':'image/webp','/logo.png':'image/png',
    '/METHODOLOGY.md':'text/plain','/openapi.json':'application/json'}));
  return http.createServer((req,res)=>{
    const url=req.url.split('?')[0];
    if(routes.has(url))return routes.get(url)(req,res);
    if(req.method==='GET'&&assets.has(url)){
      const file=path.join(__dirname,url==='/'?'index.html':url);
      if(fs.existsSync(file)){
        res.writeHead(200,{'Content-Type':assets.get(url)+'; charset=utf-8','X-Content-Type-Options':'nosniff'});
        return fs.createReadStream(file).pipe(res);
      }
    }
    res.writeHead(404);res.end('Not found');
  });
}
if(require.main===module){
  const db=null;
  const port=Number(process.env.PORT||8787);
  createServer(db).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port+' | '+(db?'private ESVD':'public factors')));
}
module.exports={createServer};
