'use strict';
const voiceKeys12=(()=>{
 const el=id=>document.getElementById(id);
 let buffer=null,segments=[],source=null,token=0,active=false,filename='';
 const wrap=c=>((c+600)%1200+1200)%1200-600;
 const base=()=>+el('base10').value;
 function stop(){
  token++;active=false;
  if(source){try{source.stop()}catch{}source=null}
 }
 function nearest(c){
  let best=null,diff=Infinity;
  for(const p of segments){const d=Math.abs(wrap(p.c-c));if(d<diff){diff=d;best=p}}
  return diff<=43?best:null;
 }
 function render(){
  const box=el('degreeKeys12');if(!box)return;box.replaceChildren();
  const m=readCoach10.getTarget();
  if(m<0){el('voiceState12').textContent=buffer?'اختر مقام الانتقال لعرض درجاته من التسجيل البشري.':'اختر مقام الانتقال وتلاوة قارئ لتفعيل المفاتيح المتاحة.';return}
  const notes=modes[m].degrees[0],c0=6900+1200*Math.log2(base()/440),names=tonicNames10[m]||0;
  for(let i=0;i<Math.min(8,notes.length);i++){
   const aim=c0+notes[i],match=buffer?nearest(aim):null,b=document.createElement('button'),label=document.createElement('b'),info=document.createElement('small');
   label.textContent=nameNote10(notes[i]+names);info.textContent=(base()*2**(notes[i]/1200)).toFixed(1)+' Hz'+(match?' · صوت قارئ':' · بصري');
   b.append(label,info);b.disabled=!match;b.title=match?'مقطع بشري من '+filename:'هذه الدرجة غير متاحة في التسجيل';
   if(match)b.onclick=()=>play(match);box.append(b);
  }
  if(buffer)el('voiceState12').textContent=filename+' · مفاتيح '+[...box.children].filter(x=>!x.disabled).length+' من '+box.children.length+' متاحة بصوت القارئ. ما تبقى مرئي وصامت.';
 }
 async function play(p){
  stop();const current=token;
  try{
   const ac=audioContext();await ac.resume();if(current!==token||!buffer)return;
   const begin=Math.max(0,Math.floor((p.t-.04)*buffer.sampleRate)),len=Math.min(Math.floor(.62*buffer.sampleRate),buffer.length-begin);
   if(len<buffer.sampleRate*.22)return;
   const clip=ac.createBuffer(1,len,buffer.sampleRate);clip.copyToChannel(buffer.getChannelData(0).subarray(begin,begin+len),0);
   const n=ac.createBufferSource(),gain=ac.createGain();n.buffer=clip;n.connect(gain);gain.connect(ac.destination);
   gain.gain.setValueAtTime(.001,ac.currentTime);
   gain.gain.linearRampToValueAtTime(.9,ac.currentTime+.04);
   gain.gain.setValueAtTime(.9,ac.currentTime+len/buffer.sampleRate-.08);
   gain.gain.linearRampToValueAtTime(.001,ac.currentTime+len/buffer.sampleRate);
   source=n;active=true;n.onended=()=>{if(source===n){source=null;active=false}};n.start();
  }catch{active=false;el('voiceState12').textContent='تعذّر تشغيل المقطع البشري. جرّب تسجيلًا آخر.'}
 }
 async function load(blob,label){
  stop();const job=++token;buffer=null;segments=[];filename=label||'تلاوة قارئ';render();
  if(!blob||!blob.size||blob.size>22*1048576){el('voiceState12').textContent='اختر تلاوة قصيرة لا يتجاوز حجمها ٢٢ ميغابايت.';return}
  try{
   el('voiceState12').textContent='أفحص النغمات المستقرة في التسجيل على جهازك…';
   const ac=audioContext(),buf=await ac.decodeAudioData(await blob.arrayBuffer());
   if(job!==token)return;
   if(buf.duration<3||buf.duration>90)throw Error('اختر تسجيلًا بشريًا مدته من ٣ إلى ٩٠ ثانية.');
   const rate=buf.sampleRate,data=buf.getChannelData(0),detector=makePitch(rate,.0025),step=Math.round(rate*.06);
   const max=Math.min(data.length,Math.round(rate*45)),window=[],candidates=[];
   let at=0;
   await new Promise((resolve,reject)=>{
    function batch(){
     if(job!==token){resolve();return}
     const until=Math.min(max-detector.size,at+step*13);
     for(;at<=until;at+=step){
      const p=detector.read(data,at);window.push(p?{c:p.cents,q:p.quality,t:at/rate}:null);
      if(window.length>7)window.shift();
      if(window.length!==7||window.some(x=>!x||x.q<.77))continue;
      const vals=window.map(x=>x.c).sort((a,b)=>a-b);
      if(vals[6]-vals[0]>38)continue;
      const t=window[0].t;if(candidates.length&&t-candidates.at(-1).t<.36)continue;
      candidates.push({c:vals[3],t,q:window.reduce((s,x)=>s+x.q,0)/7});
     }
     if(at+detector.size<=max)setTimeout(batch,0);else resolve();
    }try{batch()}catch(e){reject(e)}
   });
   if(job!==token)return;
   buffer=buf;segments=candidates;
   el('voiceState12').textContent=segments.length?'وجدت '+segments.length+' موضعًا مستقرًا من صوت القارئ. اضغط المفاتيح المتاحة.':'لم أجد مقاطع صوت بشرية مستقرة تكفي للمفاتيح. جرّب تلاوة واضحة دون مؤثرات.';
   render();
  }catch(e){if(job===token){buffer=null;el('voiceState12').textContent=e.message||'تعذّر تحليل الملف الصوتي.';render()}}
 }
 async function refresh(){
  const select=el('voiceSaved12');if(!select)return;
  try{
   const items=(await vault5.items()).filter(x=>x.type==='ref'&&x.source!=='practice:scale7').sort((a,b)=>b.at-a.at).slice(0,80);
   select.replaceChildren();const placeholder=document.createElement('option');placeholder.value='';placeholder.textContent=items.length?'اختر تلاوة من مكتبتي':'المكتبة فارغة · يمكنك رفع ملف';select.append(placeholder);
   items.forEach(x=>{const o=document.createElement('option');o.value=x.id;o.textContent=x.name;select.append(o)});
  }catch{select.replaceChildren();el('voiceState12').textContent='تعذّر قراءة المكتبة المحلية. يمكنك رفع ملف صوتي.'}
 }
 el('quickHuman12').onclick=async()=>{
  el('voiceState12').textContent='أجلب تلاوة المنشاوي البشرية عند الطلب…';el('quickHuman12').disabled=true;
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),18000);
  try{
   const r=await fetch('https://cdn.islamic.network/quran/audio/128/ar.minshawi/262.mp3',{signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer'});
   if(!r.ok)throw Error('لم يتوفر الصوت الآن');
   const blob=await r.blob();await load(blob,'المنشاوي · البقرة ٢:٢٥٥');
  }catch(e){el('voiceState12').textContent='تعذّر جلب التلاوة. اختر تسجيلًا من المكتبة أو ملفًا من جهازك.'}
  finally{clearTimeout(timeout);el('quickHuman12').disabled=false}
 };
 el('voiceSaved12').onchange=async e=>{
  if(!e.target.value)return;
  const name=e.target.selectedOptions[0]?.textContent||'تلاوة محفوظة';
  try{await load(await vault5.audio(e.target.value),name)}catch{el('voiceState12').textContent='تعذّر فتح التلاوة المحفوظة.'}
 };
 el('voiceFile12').onchange=e=>{const file=e.target.files?.[0];if(file)load(file,file.name)};
 refresh();
 return {refresh,render,stop,playing:()=>active};
})();
