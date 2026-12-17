const test=require('node:test'),assert=require('node:assert/strict');
const getModule=()=>import('../dist/Urvara-API.mjs');
const url='https://example.invalid/api/v2/';
test('portable module and Worker responses equal all four reference answers',async()=>{
  const api=await getModule();
  for(const [name,method] of [['project','project'],['digital-reserve','project'],['footprint','footprint'],['quick','footprint']]){
    const payload=require('../examples/'+name+'.json'),expected=require('../examples/'+name+'-result.json');
    assert.deepEqual(api[method](payload),expected);
    const res=await api.default.fetch(new Request(url+method,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)}));
    assert.equal(res.status,200);assert.deepEqual(await res.json(),expected);
  }
});
test('portable API supports cross-origin preflight, registry digest and request limits',async()=>{
  const worker=(await getModule()).default;
  const r=await worker.fetch(new Request(url+'factors'));
  const {digest,receipt}=require('../src/registry');
  assert.equal(digest(await r.text()),receipt.registrySha256);
  for(const [method,body,status] of [['OPTIONS',undefined,204],['GET',undefined,405],['POST','{',400],['POST','x'.repeat(65537),413],['POST','{}',422]]){
    const response=await worker.fetch(new Request(url+'footprint',{method,headers:{'Content-Type':'application/json'},body}));
    assert.equal(response.status,status);assert.equal(response.headers.get('Access-Control-Allow-Origin'),'*');
  }
});
