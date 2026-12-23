// Serves the family tree, keeps a usage log and collects suggested changes. Nothing here changes the tree:
// suggestions wait in the database until they are reviewed. There is no way to read them from the web.
const reply=(status,body)=>Response.json(body,{status,headers:{'cache-control':'no-store'}})
export default {
 async fetch(request,env){
  const url=new URL(request.url)
  if(!url.pathname.startsWith('/api/'))return env.ASSETS.fetch(request)
  if(url.pathname==='/api/ping'&&request.method==='GET')return reply(200,{ok:true})
  if(!['/api/suggest','/api/log'].includes(url.pathname)||request.method!=='POST')return reply(404,{ok:false})
  if(request.headers.get('origin')!==url.origin)return reply(403,{ok:false})
  const raw=await request.text()
  if(raw.length>6000)return reply(413,{ok:false})
  let data
  try{data=JSON.parse(raw)}catch{return reply(400,{ok:false})}
  const text=(value,max)=>typeof value==='string'?value.trim().slice(0,max):''
  const id=value=>Number.isInteger(value)?value:null
  if(url.pathname==='/api/log'){
   if(!['screen','profile','search','start','suggestion'].includes(data?.action))return reply(400,{ok:false})
   const {n}=await env.DB.prepare("SELECT count(*) AS n FROM events WHERE created>datetime('now','-1 day')").first()
   if(n>=5000)return reply(429,{ok:false})
   await env.DB.batch([
    env.DB.prepare('INSERT INTO events (device,kind,country,action,who,who_name,person,person_name,detail) VALUES (?,?,?,?,?,?,?,?,?)')
     .bind(text(data.device,16),text(data.kind,30),request.cf?.country||'',data.action,id(data.who),text(data.whoName,120),id(data.person),text(data.personName,120),text(data.detail,100)),
    env.DB.prepare("DELETE FROM events WHERE created<datetime('now','-12 months')")
   ])
   return reply(200,{ok:true})
  }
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
