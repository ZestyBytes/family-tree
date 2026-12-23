// Serves the family tree and collects suggested changes. Nothing here changes the tree:
// suggestions wait in the database until they are reviewed. There is no way to read them from the web.
const reply=(status,body)=>Response.json(body,{status,headers:{'cache-control':'no-store'}})
export default {
 async fetch(request,env){
  const url=new URL(request.url)
  if(!url.pathname.startsWith('/api/'))return env.ASSETS.fetch(request)
  if(url.pathname==='/api/ping'&&request.method==='GET')return reply(200,{ok:true})
  if(url.pathname!=='/api/suggest'||request.method!=='POST')return reply(404,{ok:false})
  if(request.headers.get('origin')!==url.origin)return reply(403,{ok:false})
  const raw=await request.text()
  if(raw.length>6000)return reply(413,{ok:false})
  let data
  try{data=JSON.parse(raw)}catch{return reply(400,{ok:false})}
  const text=(value,max)=>typeof value==='string'?value.trim().slice(0,max):''
  const message=text(data?.message,1500),sender=text(data?.sender,60)
  if(!message||!sender)return reply(400,{ok:false})
  // a hidden box that people never see; only form-filling bots complete it
  if(data.website)return reply(200,{ok:true})
  const {n}=await env.DB.prepare("SELECT count(*) AS n FROM suggestions WHERE created>datetime('now','-1 day')").first()
  if(n>=200)return reply(429,{ok:false})
  await env.DB.prepare('INSERT INTO suggestions (person,person_name,sender,message) VALUES (?,?,?,?)')
   .bind(Number.isInteger(data.person)?data.person:null,text(data.name,120),sender,message).run()
  return reply(200,{ok:true})
 }
}
