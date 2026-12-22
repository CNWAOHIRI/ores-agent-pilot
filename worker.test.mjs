// Ores Tech | Agent Services
import test from 'node:test'
import assert from 'node:assert/strict'
import worker,{run} from './worker.mjs'
const env={PILOT_KEY:'a'.repeat(64)}
const call=(body,path='/mcp',headers={},config=env)=>worker.fetch(new Request('https://example.org'+path,{method:'POST',headers:{Authorization:'Bearer '+env.PILOT_KEY,'Content-Type':'application/json',...headers},body}),config)
for(const [name,body,headers,status] of [
 ['invalid origin','{}',{Origin:'https://other.invalid'},403],
 ['wrong token','{}',{Authorization:'Bearer bad'},401],
 ['bad JSON','{',{},400],
 ['size cap','x'.repeat(16385),{},413],
 ['wrong media','{}',{'Content-Type':'text/plain'},415],
 ['version','{}',{'MCP-Protocol-Version':'bad'},400]
])test(name,async()=>assert.equal((await call(body,'/mcp',headers)).status,status))
test('locked by default',async()=>assert.equal((await call('{}','/mcp',{},{})).status,503))
test('catalog',async()=>assert.equal((await (await worker.fetch(new Request('https://example.org/catalog'))).json()).tools.length,2))
test('no streaming',async()=>assert.equal((await worker.fetch(new Request('https://example.org/mcp'))).status,405))
test('no caller URLs',async()=>assert.equal((await call('{"url":"https://example.org"}','/v1/business')).status,400))
test('profile types',async()=>await assert.rejects(run('procurement',{notice:'x',profile:{references:'4'}})))
test('evidence',async()=>assert.equal((await run('procurement',{notice:'Minimum references: 4',profile:{references:3}})).checks[0].quote,'Minimum references: 4'))
test('deadline conflict',async()=>assert.equal((await run('procurement',{notice:'Deadline: 2027-01-01T10:00Z\nDeadline: 2027-01-02T10:00Z'})).decision,'conflicting_deadlines'))
test('UK fixture',async()=>{
 const r=await run('procurement',{},async()=>Response.json({releases:[{id:'12-2026',tender:{title:'IT',tenderPeriod:{endDate:'2027-06-02T10:00:00+01:00'}}}]}))
 assert.equal(r.items[0].checks[0].quote,'Deadline: 2027-06-02T09:00:00Z')
})
test('RSS filters tracking, duplicates and foreign links',async()=>{
 const item=host=>'<item><title><![CDATA[Bank]]></title><link>https://'+host+'/news?utm_source=a</link><pubDate>2026-01-01</pubDate></item>'
 const r=await run('business',{query:'bank'},async()=>new Response('<rss>'+item('bbc.com').repeat(2)+item('other.org')+'</rss>'))
 assert.deepEqual(r.items.map(x=>x.url),['https://bbc.com/news'])
})
test('upstream failure',async()=>await assert.rejects(run('business',{},async()=>new Response('unavailable',{status:503}))))
test('unknown RPC method',async()=>assert.equal((await (await call('{"jsonrpc":"2.0","id":0,"method":"bad"}')).json()).error.code,-32601))
test('MCP errors',async()=>assert.equal((await (await call('{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"business","arguments":{"limit":0}}}')).json()).result.isError,true))
test('Workers compatibility and no redirect following',async()=>{
 let count=0
 await assert.rejects(run('business',{},async(u,o)=>{
  count++
  assert.equal(o.redirect,'manual')
  return Response.redirect('https://example.org/',302)
 }),/Upstream HTTP 302/)
 assert.equal(count,1)
})
test('rate limit visible',async()=>assert.rejects(run('procurement',{},async()=>new Response('',{status:429})),/HTTP 429/))
test('transport details sanitized',async()=>assert.rejects(run('business',{},async()=>{throw Error('private')}),/Source request or body read failed/))
