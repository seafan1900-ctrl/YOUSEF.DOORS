// Offline cache for Yosef Doors
const CACHE='yosef-v3';
const CORE=["./", "index.html", "manifest.json", "icons/icon-192.png", "icons/favicon-32.png", "icons/apple-touch-icon.png"];
const IMGS=["img/logo_crop.jpg", "img/logo_square.jpg", "img/door/bd-20001-b-01.jpg", "img/door/bd-51007-b-01.jpg", "img/door/bd-50004-b-02.jpg", "img/door/bd-20009-b-02.jpg", "img/door/bd-70002-b-03.jpg", "img/door/bd-12001-b-01.jpg"];
// gallery images are cached on first view (see fetch handler)
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE).then(()=>c.addAll(IMGS).catch(()=>{}))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET')return;
  const url=new URL(r.url);
  // video: let the browser stream it (range requests), never cache
  if(r.headers.has('range')||url.pathname.endsWith('.mp4'))return;
  // pages: network first, fall back to cache
  if(r.mode==='navigate'){
    e.respondWith(fetch(r).then(res=>{const c=res.clone();caches.open(CACHE).then(x=>x.put(r,c));return res}).catch(()=>caches.match(r).then(m=>m||caches.match('index.html'))));
    return;
  }
  // everything else (images, fonts): cache first
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{
    if(res.ok&&(url.origin===location.origin||url.host.includes('gstatic')||url.host.includes('googleapis'))){const c=res.clone();caches.open(CACHE).then(x=>x.put(r,c))}
    return res;
  })));
});
