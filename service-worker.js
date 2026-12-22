const files=["academy.js","app.js","audio-engine.js","axis10.js","coach.js","comparison.js","icon192.png","icon512.png","index.html","install.js","manifest.webmanifest","melody.js","read10.js","scales.js","shell11.js","storage.js","studio.js","style11.css","styles.css","tracker.js","training.js","voice12.js"],version='maqam12-voice-20261222b';
'use strict';
const base=self.registration.scope,prefix='maqam-shell-'+base+'-',key=prefix+version;
const shell=new Set(files.map(f=>new URL(f,base).href));
self.addEventListener('install',event=>event.waitUntil(caches.open(key).then(c=>c.addAll([...shell].map(url=>typeof Request==='undefined'?url:new Request(url,{cache:'reload'}))).then(()=>self.skipWaiting?.()))));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==key)await caches.delete(k);
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const u=new URL(e.request.url);
 if(u.origin!==self.location.origin)return;
 if(e.request.mode==='navigate')u.search='';
 const file=u.href===base?base+'index.html':u.href;
 if(!shell.has(file))return;
 e.respondWith(caches.open(key).then(async c=>(await c.match(file))||fetch(e.request)));
});

