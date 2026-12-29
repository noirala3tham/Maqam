'use strict';
const version='maqam63-contrast3-20261229',base=self.registration.scope,prefix='maqam-shell-'+base+'-',key=prefix+version;
const files=["academy.js?v=20261229-contrast2","app.js?v=20261229-contrast2","user-model.js?v=20261225-expertphrases","detector-model-v2.js?v=20261228-v2","audio-engine.js?v=20261228-v2","axis10.js?v=20261229-contrast2","coach.js?v=20261229-contrast2","comparison.js","index.html","install.js?v=20261229-audit","manifest.webmanifest?v=20261226-serene","melody.js?v=20261229-contrast2","lame.min.js","mp3-save18.js","recordings20.js","scales.js","shell11.js","storage.js","studio.js?v=20261229-contrast2","style11.css?v=20261226-serene","ui28.css?v=20261226-serene","glass29.css?v=20261226-serene","identity30.css?v=20261227-full-contour","design31.css?v=20261228-ambient1","pages32.css?v=20261229-contrast3","icon30.svg?v=20261226-serene","icon192.png","icon512.png","assets/GE-SS-Two-Bold.otf","styles.css?v=20261226-serene","tracker.js?v=20261229-contrast2","training.js?v=20261229-contrast2","text-reciter25.js?v=20261229-contrast2","texts23.js?v=20261229-audit2","examples27-data.js","learning-references.js","reference-guide.js?v=20261229-contrast2","examples27.js?v=20261229-contrast2"];
const shell=new Set(files.map(f=>new URL(f,base).href));
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(key);
 await cache.addAll([...shell].map(url=>new Request(url,{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const old=(await caches.keys()).filter(k=>k.startsWith(prefix)&&k!==key);
 for(const k of old)await caches.delete(k);
 await self.clients.claim();
 if(old.length){const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  for(const client of windows)if(client.url.startsWith(base))client.postMessage({type:'MAQAM_UPDATE_READY'});
 }
})()));
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||new URL(req.url).origin!==self.location.origin)return;
 const url=new URL(req.url);
 if(req.mode==='navigate'){
  event.respondWith(fetch(new Request(req,{cache:'no-store'})).then(response=>{
   if(response.ok)caches.open(key).then(cache=>cache.put(base+'index.html',response.clone())).catch(()=>{});
   return response;
  }).catch(()=>caches.open(key).then(cache=>cache.match(base+'index.html'))));
  return;
 }
 if(!shell.has(url.href))return;
 event.respondWith(caches.open(key).then(async cache=>(await cache.match(req))||fetch(req)));
});
