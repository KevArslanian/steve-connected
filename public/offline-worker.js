const name='steve-offline-v1'
const files=['/offline','/connection.js','/ui.css','/errors.css','/bit.css','/bit-art.js','/bit.js','/assets/dot.svg','/assets/cursor.svg','/assets/geist.woff2','/assets/geist-mono.woff2','/assets/press.woff2']
self.addEventListener('install',e=>e.waitUntil(caches.open(name).then(cache=>cache.addAll(files))))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
  const req=e.request,url=new URL(req.url)
  if(req.method!=='GET'||url.origin!==location.origin)return
  // Only the public offline screen and its assets belong in the cache.
  const fallback=req.mode==='navigate'?'/offline':files.includes(url.pathname)?url.pathname:null
  if(fallback)e.respondWith(fetch(req).catch(()=>caches.match(fallback,{cacheName:name})))
})
