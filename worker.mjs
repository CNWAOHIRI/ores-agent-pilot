// Ores Tech | Agent Services
import {tender} from './tender.mjs'
const bbc='https://feeds.bbci.co.uk/news/business/rss.xml'
const uk='https://www.find-tender.service.gov.uk/api/1.0/ocdsReleasePackages?limit=5&stages=tender'
const object=properties=>({type:'object',properties,additionalProperties:false})
const common={query:{type:'string',maxLength:80},limit:{type:'integer',minimum:1,maximum:5}}
const profile=object(Object.fromEntries(['references','teamSize','years'].map(k=>[k,{type:'integer',minimum:0,maximum:100000}])))
export const tools=[
 {name:'business',description:'Filter recent BBC Business RSS headlines by optional case-insensitive substring. Returns title, source link and publication time. Free pilot.',inputSchema:object(common)},
 {name:'procurement',description:'Screen supplied plain text notice against optional profile, or filter five recent UK Find a Tender notices when notice is omitted. Review original documents and amendments. Free pilot.',inputSchema:object({...common,profile,notice:{type:'string',minLength:1,maxLength:8000}})}
].map(t=>({...t,annotations:{readOnlyHint:true,destructiveHint:false,openWorldHint:true}}))
function valid(v,s){
 if(s.type==='object')return !!v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).every(k=>Object.hasOwn(s.properties,k)&&valid(v[k],s.properties[k]))
 if(s.type==='integer')return Number.isSafeInteger(v)&&v>=s.minimum&&v<=s.maximum
 return typeof v==='string'&&v.length<=s.maxLength&&v.trim().length>=(s.minLength||0)
}
async function text(stream,max){
 if(!stream)throw Error('Empty')
 const reader=stream.getReader(),decoder=new TextDecoder('utf-8',{fatal:true})
 let out='',n=0
 while(true){
  const {done,value}=await reader.read()
  if(done)return out+decoder.decode()
  if((n+=value.byteLength)>max){void reader.cancel();throw RangeError('Too large')}
  out+=decoder.decode(value,{stream:true})
 }
}
class FeedIssue extends Error {}
async function source(url,get){
 const controller=new AbortController()
 const timer=setTimeout(()=>controller.abort(),12000)
 try{
  const r=await get(url,{redirect:'manual',signal:controller.signal,headers:{'User-Agent':'AgentServicesPilot/0.11.1',Accept:url===bbc?'application/rss+xml, application/xml, text/xml':'application/json'},cf:{cacheEverything:true,cacheTtl:120}})
  if(!r.ok||r.status>=300)throw new FeedIssue('Upstream HTTP '+r.status)
  if((r.headers.get('content-type')||'').includes('text/html'))throw new FeedIssue('Unexpected HTML response')
  return await text(r.body,1048576)
 }catch(e){
  if(e instanceof FeedIssue)throw e
  if(e instanceof RangeError)throw new FeedIssue('Upstream response exceeds 1 MiB')
  throw new FeedIssue(controller.signal.aborted?'Source timeout':'Source request or body read failed')
 }finally{clearTimeout(timer)}
}
function clean(s){
 return s.trim().replace(/^<!\[CDATA\[([\s\S]*)\]\]>$/,'$1').replaceAll('&amp;','&').replaceAll('&quot;','"').replaceAll('&apos;',"'").trim()
}
export function headlines(xml){
 if(!xml.includes('<rss')||!xml.includes('</rss>'))throw Error('Unexpected feed')
 const seen=new Set(),items=[]
 for(const piece of xml.split(/<item(?:\s[^>]*)?>/i).slice(1,151)){
  const body=piece.split('</item>')[0]
  const field=k=>clean(body.split('<'+k+'>')[1]?.split('</'+k+'>')[0]||'')
  try{
   const title=field('title'),url=new URL(field('link')),published=new Date(field('pubDate')).toISOString()
   if(!title||url.protocol!=='https:'||!['www.bbc.com','www.bbc.co.uk','bbc.com','bbc.co.uk'].includes(url.hostname)||url.username||url.password||url.port)continue
   url.hash='';url.search=''
   if(seen.has(url.href))continue
   seen.add(url.href);items.push({title,url:url.href,published})
  }catch{}
 }
 if(!items.length)throw Error('No valid items')
 return items.sort((a,b)=>b.published.localeCompare(a.published))
}
export async function run(name,args,get=fetch){
 const t=tools.find(t=>t.name===name)
 if(!t||!valid(args,t.inputSchema)||('notice' in args&&('query' in args||'limit' in args)))throw TypeError('Invalid input')
 const {notice,profile={},limit=5,query=''}=args
 const match=s=>s.toLowerCase().includes(query.trim().toLowerCase())
 if(notice)return tender({notice,profile})
 try{
  const url=name==='business'?bbc:uk
  const raw=await source(url,get)
  const meta={source:url,checkedAt:new Date().toISOString(),cacheSeconds:120}
  if(name==='business'){
   const all=headlines(raw)
   return {...meta,scanned:all.length,items:all.filter(x=>match(x.title)).slice(0,limit)}
  }
  const {releases}=JSON.parse(raw)
  if(!Array.isArray(releases))throw Error()
  const items=[]
  let skipped=0
  for(const {id,tender:t} of releases.slice(0,5)){
   if(!/^\d+-\d{4}$/.test(id)||typeof t?.title!=='string'){skipped++;continue}
   if(!match(t.title))continue
   const rawDeadline=t.tenderPeriod?.endDate||null
   const exact=/^\d{4}-\d\d-\d\dT\d\d:\d\d(:\d\d)?(Z|[+-]\d\d:\d\d)$/.test(rawDeadline)&&Number.isFinite(Date.parse(rawDeadline))
   const deadline=exact?new Date(rawDeadline).toISOString().replace('.000Z','Z'):rawDeadline||'unknown'
   const body=['Deadline: '+deadline,t.description,t.eligibilityCriteria,t.suitability?.description].filter(x=>typeof x==='string').join('\n')
   const screen=await tender({notice:body.slice(0,4000),profile})
   items.push({...screen,id,title:t.title,rawDeadline,partial:true,source:'https://www.find-tender.service.gov.uk/Notice/'+id})
  }
  if(releases.length&&skipped===Math.min(releases.length,5))throw Error()
  return {...meta,skipped,scanned:Math.min(5,releases.length),items:items.slice(0,limit),requiresReview:true}
 }catch(e){if(e instanceof FeedIssue)throw e;throw Error('Source unavailable or malformed: '+(name==='business'?'RSS':'UK JSON'))}
}
const versions=['2025-11-25','2025-06-18','2025-03-26']
const json=(data,status=200,headers={})=>Response.json(data,{status,headers:{'Cache-Control':'no-store',...headers}})
const fail=(code,message,id=null,status=200)=>json({jsonrpc:'2.0',id,error:{code,message}},status)
async function rpc(x){
 if(x?.jsonrpc!=='2.0'||typeof x.method!=='string')return fail(-32600,'Invalid request',null,400)
 const {method,id,params:p={}}=x
 if(id===undefined)return new Response(null,{status:202})
 if(typeof id!=='string'&&!Number.isSafeInteger(id))return fail(-32600,'Invalid id',null,400)
 const send=result=>json({jsonrpc:'2.0',id,result})
 if(method==='initialize')return send({protocolVersion:versions.includes(p?.protocolVersion)?p.protocolVersion:versions[0],capabilities:{tools:{listChanged:false}},serverInfo:{name:'agent-services-pilot',version:'0.11.1'}})
 if(method==='ping')return send({})
 if(method==='tools/list')return send({tools})
 if(method!=='tools/call')return fail(-32601,'Unknown method',id)
 if(!tools.some(t=>t.name===p?.name))return fail(-32602,'Unknown tool',id)
 try{
  const data=await run(p.name,p.arguments===undefined?{}:p.arguments)
  return send({content:[{type:'text',text:JSON.stringify(data)}],structuredContent:data,isError:false})
 }catch(e){return send({isError:true,content:[{type:'text',text:e.message}]})}
}
export default {async fetch(req,env){
 const {pathname:path,origin}=new URL(req.url)
 const h=req.headers
 if(h.has('Origin')&&h.get('Origin')!==origin)return json({error:'Origin refused'},403)
 if(path==='/health'&&req.method==='GET')return json({ok:true,version:'0.11.1',billing:false})
 if(path==='/catalog'&&req.method==='GET')return json({mcp:'/mcp',auth:'Bearer',priceUSD:0,tools})
 if(!['/mcp','/v1/business','/v1/procurement'].includes(path))return json({error:'Route unavailable'},404)
 if(req.method!=='POST')return json({error:'Use POST'},405,{Allow:'POST'})
 if(!env?.PILOT_KEY||env.PILOT_KEY.length<32)return json({error:'Pilot locked'},503)
 if(h.get('Authorization')!=='Bearer '+env.PILOT_KEY)return json({error:'Unauthorized'},401,{'WWW-Authenticate':'Bearer'})
 if(path==='/mcp'&&h.has('MCP-Protocol-Version')&&!versions.includes(h.get('MCP-Protocol-Version')))return fail(-32600,'Unsupported version',null,400)
 if(!/^application\/json(?:;|$)/i.test(h.get('Content-Type')||''))return json({error:'Use JSON'},415)
 let body
 try{body=JSON.parse(await text(req.body,16384))}catch(e){return fail(-32700,'Invalid or oversized JSON',null,e instanceof RangeError?413:400)}
 if(path==='/mcp')return rpc(body)
 try{return json(await run(path.slice(4),body))}catch(e){return json({error:e.message},e instanceof TypeError?400:502)}
}}
