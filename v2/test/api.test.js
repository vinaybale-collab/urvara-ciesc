'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {Duplex}=require('node:stream');
const {readFileSync}=require('node:fs');
const {createServer}=require('../server');
const {digest,receipt}=require('../src/registry');
const e=require('../src/engine');
// Exercise Node's real HTTP parser and response writer over an in-memory duplex.
function call(path,body,method='POST',type='application/json',db=null){
  const server=createServer(db);
  const data=typeof body==='string'?body:JSON.stringify(body??{});
  return new Promise((resolve,reject)=>{
    let output='';
    const socket=new Duplex({read(){},write(chunk,_,done){output+=chunk.toString();done()}});
    socket.on('error',reject);
    socket.once('finish',()=>{
      try{
        const [head,...parts]=output.split('\r\n\r\n');
        const body=parts.join('\r\n\r\n');
        resolve({status:Number(head.split(' ')[1]),head,body});
      }catch(err){reject(err)}
    });
    server.emit('connection',socket);
    socket.push(Buffer.from(method+' '+path+' HTTP/1.0\r\nHost: localhost\r\nConnection: close\r\nContent-Type: '+type+'\r\nContent-Length: '+Buffer.byteLength(data)+'\r\n\r\n'+data));
  });
}
for(const name of ['footprint','project']){
  test('HTTP '+name+' matches checked-in example and receipt',async()=>{
    const res=await call('/api/v2/'+name,require('../examples/'+name+'.json'));
    assert.equal(res.status,200);assert.match(res.head,/no-store/);
    assert.deepEqual(JSON.parse(res.body),require('../examples/'+name+'-result.json'));
  });
}
test('factors and question contract',async()=>{
  const r=await call('/api/v2/factors',{},'GET');assert.equal(r.status,200);
  assert.equal(digest(r.body),receipt.registrySha256);
  assert.equal(r.body,readFileSync('data/factors.json','utf8'));
  const questions=JSON.parse((await call('/api/v2/questions',{},'GET')).body);
  assert.equal(questions.groups.length,6);assert.equal(Object.keys(questions.dietPatterns).length,5);
});
test('reject broken transport, schema and unsupported paths',async()=>{
  const u='/api/v2/footprint';
  for(const [expected,...args] of [[400,u,'{'],[405,u,{},'GET'],[415,u,{},'POST','text/plain'],[413,u,' '.repeat(65537)],
    [422,u,{residents:0,grid:1}],[404,'/private/esvd.csv',{},'GET'],[404,'/api/v2/match',{}]]){
    const r=await call(...args);
    assert.equal(r.status,expected,r.body);
  }
});
test('serverless handlers accept pre-parsed bodies',async()=>{
  for(const name of ['project','footprint','factors','questions']){
    const handler=require('../api/v2/'+name);
    const post=['project','footprint'].includes(name);
    const res={writeHead(s){this.status=s},end(d){this.data=JSON.parse(d)}};
    await handler({method:post?'POST':'GET',headers:{'content-type':'application/json'},body:post?require('../examples/'+name+'.json'):undefined},res);
    assert.equal(res.status,200);assert.equal(res.data.version,e.version);
  }
});
