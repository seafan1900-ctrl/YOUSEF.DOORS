// Offline cache for Yosef Doors
const CACHE='yosef-v2';
const CORE=["./", "index.html", "manifest.json", "icons/icon-192.png", "icons/favicon-32.png", "icons/apple-touch-icon.png"];
const IMGS=["img/alexandra.jpg", "img/amelia.jpg", "img/amit.jpg", "img/andromeda.jpg", "img/arcos.jpg", "img/arcos_lifestyle.jpg", "img/arna.jpg", "img/aya_gold.jpg", "img/basic.jpg", "img/bologna.jpg", "img/canterbury.jpg", "img/classic_double.jpg", "img/cleopatra.jpg", "img/cnc_interior.jpg", "img/doai.jpg", "img/feat_wood.jpg", "img/firenze.jpg", "img/garda.jpg", "img/gaya.jpg", "img/helena.jpg", "img/hero_firenze.jpg", "img/ids7700.jpg", "img/ids9000.jpg", "img/interior_windows.jpg", "img/kyoto.jpg", "img/kyoto_light.jpg", "img/limasol.jpg", "img/lines_black.jpg", "img/lines_gold.jpg", "img/logo_crop.jpg", "img/logo_square.jpg", "img/mamila.jpg", "img/micro_kyoto.jpg", "img/micro_nara.jpg", "img/minimal.jpg", "img/modern_black.jpg", "img/nara.jpg", "img/nara_light.jpg", "img/neve_tzedek.jpg", "img/or.jpg", "img/oxford.jpg", "img/provence.jpg", "img/rei.jpg", "img/romi.jpg", "img/roxana.jpg", "img/shachar.jpg", "img/smart_lifestyle.jpg", "img/sol.jpg", "img/tal.jpg", "img/tom.jpg", "img/tom_z.jpg", "img/triple.jpg", "img/valencia.jpg", "img/versailles.jpg", "img/yaffo.jpg"];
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
