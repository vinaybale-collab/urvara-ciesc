import assert from 'node:assert/strict'
import fs from 'node:fs'
const origin = new URL(process.argv[2])
if (origin.protocol !== 'https:' && !['localhost','127.0.0.1'].includes(origin.hostname)) throw Error('Use HTTPS')
const read = file => fs.readFileSync(new URL('../'+file,import.meta.url),'utf8')
const base = new URL('/api/v2/', origin)
const request = async (route, options = {}, status = 200) => {
  const start = performance.now()
  const r = await fetch(new URL(route,base),{...options,redirect:'error',signal:AbortSignal.timeout(15000)})
  assert.equal(r.status,status,route)
  console.log(route, r.status, Math.round(performance.now()-start), "ms to headers")
  return r
}
const factors = await request('factors')
assert.equal(await factors.text(),read('data/factors.json'))
const schema=JSON.parse(read('openapi.json'))
assert.deepEqual(await (await request('questions')).json(),schema.paths['/api/v2/questions'].get.responses[200].content['application/json'].example)
console.log('Verified question set and public factors')
for(const [file,route] of [['footprint','footprint'],['quick','footprint'],['project','project'],['digital-reserve','project']]){
  const r=await request(route,{method:'POST',headers:{'Content-Type':'application/json'},body:read('examples/'+file+'.json')})
  assert.deepEqual(await r.json(),JSON.parse(read('examples/'+file+'-result.json')))
  console.log('Verified',file)
}
const preflight=await request('project',{method:'OPTIONS',headers:{Origin:'https://earthship.vercel.app','Access-Control-Request-Method':'POST','Access-Control-Request-Headers':'content-type'}},204)
assert.equal(preflight.headers.get('access-control-allow-origin'),'*')
await request('footprint',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'},422)
console.log('Verified cross-origin access and input validation')
