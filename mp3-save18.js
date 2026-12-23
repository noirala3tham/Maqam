'use strict';
const mp3Save18=(()=>{
 const $id=id=>document.getElementById(id);
 let source=null,token=0,encoderPromise=null;
 function set(clipData,blob,name){
  token++;source=clipData&&blob?{clipData,blob,name,mp3:null}:null;
  $id('mp3Actions18').hidden=!source;
  $id('mp3Status18').textContent='';
  $id('downloadMp318').disabled=false;
  $id('saveRecording20').disabled=false;$id('saveRecording20').textContent='أضف إلى مكتبتي';
 }
 function clear(){set(null,null,'')}
 function loadEncoder(){
  if(window.lamejs?.Mp3Encoder)return Promise.resolve();
  if(!encoderPromise)encoderPromise=new Promise((resolve,reject)=>{
   const script=document.createElement('script');script.src='./lame.min.js';
   script.onload=()=>window.lamejs?.Mp3Encoder?resolve():reject(Error('encoder'));
   script.onerror=()=>reject(Error('encoder'));document.head.append(script);
  }).catch(e=>{encoderPromise=null;throw e});
  return encoderPromise;
 }
 async function resample(data,rate){
  if(rate===44100)return data;
  const offline=new OfflineAudioContext(1,Math.ceil(data.length*44100/rate),44100);
  const buf=offline.createBuffer(1,data.length,rate);buf.copyToChannel(data);
  const node=offline.createBufferSource();node.buffer=buf;node.connect(offline.destination);node.start();
  return (await offline.startRendering()).getChannelData(0);
 }
 async function encode(item,job,progress){
  await loadEncoder();if(job!==token)throw Error('cancelled');
  const pcm=await resample(item.clipData.data,item.clipData.rate);
  if(job!==token)throw Error('cancelled');
  const encoder=new window.lamejs.Mp3Encoder(1,44100,128),parts=[],block=1152,values=new Int16Array(block);
  for(let at=0;at<pcm.length;at+=block){
   const n=Math.min(block,pcm.length-at);values.fill(0);
   for(let i=0;i<n;i++)values[i]=Math.round(Math.max(-1,Math.min(1,pcm[at+i]))*32767);
   const encoded=encoder.encodeBuffer(n===block?values:values.subarray(0,n));
   if(encoded.length)parts.push(encoded);
   if(at%(block*96)===0){
    if(progress)progress(Math.round(100*at/pcm.length));else $id('mp3Status18').textContent='تحويل الصوت إلى MP3: '+Math.round(100*at/pcm.length)+'٪';
    await new Promise(done=>setTimeout(done,0));
    if(job!==token)throw Error('cancelled');
   }
  }
  const tail=encoder.flush();if(tail.length)parts.push(tail);
  return new Blob(parts,{type:'audio/mpeg'});
 }
 function save(blob,name){
  const url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download=name;document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
 }
 async function prepare(){
  const item=source;if(!item)throw Error('missing');
  const job=token;
  if(!item.mp3)item.mp3=item.blob.type==='audio/mpeg'||/\.mp3$/i.test(item.name||'')?item.blob:await encode(item,job);
  if(job!==token)throw Error('cancelled');
  return {blob:item.mp3,name:item.name||'تلاوتي',length:item.clipData.data.length/item.clipData.rate};
 }
 async function prepareExternal(clipData,blob,name,progress){
  if(!clipData?.data?.length||!blob?.size)throw Error('missing');
  const job=token,item={clipData,blob,name};
  const mp3=blob.type==='audio/mpeg'?blob:await encode(item,job,progress);
  if(job!==token)throw Error('cancelled');
  return {blob:mp3,name:name||'قراءتي',length:clipData.data.length/clipData.rate};
 }
 async function download(){
  if(!source)return;
  const job=token,button=$id('downloadMp318');
  button.disabled=true;$id('mp3Status18').textContent='أجهّز الصوت على جهازك…';
  try{
   const item=await prepare();
   if(job!==token)return;
   const filename=(item.name||'تلاوتي').replace(/\.[^.]+$/,'').replace(/[\\/:*?"<>|]/g,'_').slice(0,70)||'تلاوتي';
   save(item.blob,filename+'.mp3');
   $id('mp3Status18').textContent='تم تجهيز ملف MP3.';
  }catch(e){if(job===token)$id('mp3Status18').textContent='تعذّر تحويل هذا التسجيل. جرّب مقطعًا أقصر أو متصفحًا حديثًا.'}
  finally{if(job===token)button.disabled=false}
 }
 $id('downloadMp318').onclick=download;
 return {set,clear,prepare,prepareExternal};
})();