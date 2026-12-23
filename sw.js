// Network first, so updates arrive when online; the saved copy is used without signal.
const CACHE='family-tree-v14'
const FILES=['./','./index.html','./manifest.webmanifest?v=7','./tree-32.png?v=7','./tree-192.png?v=7','./tree-512.png?v=7','./apple-touch-icon.png?v=7','./mark.svg']
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url)
 if(e.request.method!=='GET'||url.origin!==location.origin||url.pathname.startsWith('/api/')||url.pathname.includes('/api/'))return
 e.respondWith(fetch(e.request,{cache:'no-cache'}).then(response=>{
  if(response.ok){const copy=response.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(e.request,copy)))}
  return response
 }).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(hit=>hit||Response.error())))
})
