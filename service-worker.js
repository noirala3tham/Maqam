'use strict';
const version='maqam44-glass-ui-contrast-20261226',base=self.registration.scope,prefix='maqam-shell-'+base+'-',key=prefix+version;
const files=["academy.js?v=20261226-spectrum2","app.js?v=20261226-glass2","user-model.js?v=20261225-expertphrases","audio-engine.js?v=20261225-expertphrases","axis10.js?v=20261226-spectrum","coach.js","comparison.js","icon192.png","icon512.png","index.html","install.js","manifest.webmanifest?v=20261226-spectrum","melody.js","lame.min.js","mp3-save18.js","recordings20.js","scales.js","shell11.js","storage.js","studio.js?v=20261226-spectrum","style11.css?v=20261226-spectrum","ui28.css?v=20261226-spectrum","glass29.css?v=20261226-spectrum","identity30.css?v=20261226-midnight","icon30.svg","assets/GE-SS-Two-Bold.otf","styles.css?v=20261226-spectrum","tracker.js","training.js?v=20261226-spectrum","text-reciter25.js","texts23.js","examples27-data.js","learning-references.js","reference-guide.js","examples27.js?v=20261225-refs"];
const shell=new Set(files.map(f=>new URL(f,base).href));
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(key);
 await Promise.allSettled([...shell].map(url=>cache.add(new Request(url,{cache:'reload'}))));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==key)await caches.delete(k);
 await self.clients.claim();
 const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});
 for(const client of windows)if(client.url.startsWith(base))try{await client.navigate(client.url)}catch{}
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
