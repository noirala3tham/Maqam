'use strict';
const uid5=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('');
const vault5=(()=>{
 let db=null;
 const scratch=new Map(),audioMem=new Map();
 const opened=new Promise(done=>{
  try{
   const req=indexedDB.open('maqam.private.studio',1);
   req.onupgradeneeded=()=>{req.result.createObjectStore('meta',{keyPath:'id'});req.result.createObjectStore('audio')};
   req.onerror=req.onblocked=()=>done(false);
   req.onsuccess=()=>{db=req.result;db.onversionchange=()=>{db?.close();db=null};done(true)};
  }catch{done(false)}
 });
 const row=(store,id)=>new Promise((resolve,reject)=>{
  const o=db.transaction(store).objectStore(store),r=id?o.get(id):o.getAll();
  r.onerror=()=>reject(r.error);r.onsuccess=()=>resolve(r.result);
 });
 async function items(){
  await opened;const m=new Map();
  if(db)try{for(const r of await row('meta'))m.set(r.id,r)}catch{db=null}
  for(const [k,r] of scratch)m.set(k,r);
  return Array.from(m.values()).sort((a,b)=>b.at-a.at);
 }
 async function audio(id){await opened;return audioMem.get(id)||(db?await row('audio',id):null)}
 function transaction(rows,drop=[]){
  return new Promise((ok,no)=>{
   const tx=db.transaction(['meta','audio'],'readwrite');
   tx.oncomplete=()=>ok(true);tx.onabort=()=>no(tx.error);tx.onerror=()=>no(tx.error);
   const m=tx.objectStore('meta'),a=tx.objectStore('audio');
   for(const id of drop){m.delete(id);a.delete(id)}
   for(const {item,blob} of rows){m.put(item);if(blob)a.put(blob,item.id)}
  });
 }
 async function put(item,blob){
  await opened;
  if(db)try{
   const bytes=blob||audioMem.get(item.id);
   await transaction([{item:{...item},blob:bytes}]);
   scratch.delete(item.id);audioMem.delete(item.id);return true;
  }catch{}
  scratch.set(item.id,{...item});if(blob)audioMem.set(item.id,blob);return false;
 }
 async function remove(ids){
  await opened;if(db)await transaction([],ids);
  for(const id of ids){scratch.delete(id);audioMem.delete(id)}
 }
 async function restore(rows){
  await opened;if(!db)throw Error('تعذّر الحفظ الدائم. افتح الملف في متصفّح يسمح بالتخزين.');
  await transaction(rows);
 }
 return {opened,items,audio,put,remove,restore,stable:()=>!!db&&!scratch.size};
})();
async function key5(password,salt){
 const pass=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:600000},pass,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
function nonce5(prefix,idx){
 const iv=new Uint8Array(12);iv.set(prefix);new DataView(iv.buffer).setUint32(8,idx);return {name:'AES-GCM',iv};
}
const tag5='MAQAM05!';
async function backup5(password,progress,vault=vault5){
 const salt=crypto.getRandomValues(new Uint8Array(16)),prefix=crypto.getRandomValues(new Uint8Array(8));
 const key=await key5(password,salt),items=await vault.items();
 const enc=new TextEncoder().encode(JSON.stringify({items,progress}));
 const manifest=await crypto.subtle.encrypt(nonce5(prefix,0),key,enc);
 const len=new Uint8Array(4);new DataView(len.buffer).setUint32(0,manifest.byteLength);
 const parts=[tag5,salt,prefix,len,manifest];let ix=1;
 for(const item of items){
  const blob=await vault.audio(item.id);
  if(!blob||blob.size!==item.size)throw Error('تعذّر قراءة تسجيل محفوظ. لم يتم إنشاء نسخة ناقصة.');
  for(let j=0;j<blob.size;j+=2097152){
   const chunk=await blob.slice(j,j+2097152).arrayBuffer();
   parts.push(await crypto.subtle.encrypt(nonce5(prefix,ix++),key,chunk));
  }
 }
 return new Blob(parts,{type:'application/octet-stream'});
}
async function unpack5(file,password){
 const fail=()=>{throw Error('كلمة المرور غير صحيحة أو النسخة غير مكتملة.')};
 const head=await file.slice(0,36).arrayBuffer();
 if(head.byteLength!==36||new TextDecoder().decode(head.slice(0,8))!==tag5)fail();
 const salt=head.slice(8,24),prefix=new Uint8Array(head.slice(24,32));
 const key=await key5(password,salt);
 let ix=0,at=36;
 async function take(n){
  if(at+n>file.size)fail();
  const block=await file.slice(at,at+n).arrayBuffer();at+=n;
  try{return await crypto.subtle.decrypt(nonce5(prefix,ix++),key,block)}catch{fail()}
 }
 const len=new DataView(head).getUint32(32);if(len>16000000)fail();
 const {items,progress}=JSON.parse(new TextDecoder().decode(await take(len)));
 if(!Array.isArray(items)||items.length>50000)fail();
 const ids=new Set(),rows=[],parents=new Set(items.filter(x=>x.type==='ref').map(x=>x.id));
 for(const item of items){
  if(!/^[0-9a-f]{32}$/.test(item.id)||ids.has(item.id)||!['ref','take','recording','text'].includes(item.type)||typeof item.name!=='string'||item.name.length>300||!Number.isSafeInteger(item.size)||item.size<1||item.size>100*1024*1024||!Number.isFinite(item.at)||!Number.isFinite(item.length)||item.length<=0||(['ref','take'].includes(item.type)&&(!Number.isFinite(item.a)||!Number.isFinite(item.b)||item.b<=item.a||item.a<0||item.b-item.a>41))||(item.type==='take'&&!parents.has(item.parent)))fail();
  ids.add(item.id);
  const blocks=[];
  for(let j=0;j<item.size;j+=2097152)blocks.push(await take(Math.min(2097152,item.size-j)+16));
  rows.push({item,blob:new Blob(blocks,{type:'application/octet-stream'})});
 }
 if(at!==file.size)fail();
 return {progress:validProgress(progress),trainer6:progress.trainer6,rows};
}
function saveAs5(blob,name){
 const url=URL.createObjectURL(blob),a=document.createElement('a');
 a.download=name;a.href=url;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
}

// Streaming tracker, no recognizer or network calls. Time coordinate = seconds in the reference.
// Points are voiced frames in absolute cents. Synthesize only between adjacent voiced frames.
