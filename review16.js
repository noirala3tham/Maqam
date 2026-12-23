'use strict';
const recitationReport16=(()=>{
 const byId=id=>document.getElementById(id);
 const labels=['القرار','الثانية','الثالثة','الرابعة'];
 const reasons={
  silent:'لم نلتقط صوتًا واضحًا يكفي للتحليل.',
  short:'المقطع قصير أو لا يحتوي جملة صوتية كاملة.',
  range:'لم تظهر درجات مختلفة بما يكفي للتمييز.',
  unstable:'تغيرت النغمات بسرعة أو لم تتكرر درجات مستقرة.',
  mixed:'تغير الترجيح بين أجزاء المقطع؛ لا يكفي ذلك لإثبات انتقال مقامي.',
  overlap:'تشابهت الأدلة بين أكثر من مقام.',
  unclear:'لم تتضح الدرجات المميزة والوقفة بما يكفي.'
 };
 let take=null,sequence=0,encoderPromise=null;
 const valid=r=>r?.out?.[0]?.id!=null&&!r.weak&&!r.mixed&&!r.conflict&&r.voiced>=7.5&&r.distinct>=4;
 const title=id=>modes[id]?.name||'مقام غير محدد';
 const safe=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const labelTime=t=>clock(t);
 function explanation(r,frames){
  if(!valid(r)){
   let why=r?.mixed?'mixed':r?.conflict?'unstable':r?.why||(r?.weak?'overlap':'short');
   const top=r?.ranking?.slice(0,2).map(x=>title(x.id));
   return {name:'غير محسوم',body:(reasons[why]||reasons.unclear)+(top?.length===2?' أقرب المرشحين: '+top.join(' و')+'.':'')+' استمع إلى جملة أطول فيها صعود وعودة طبيعية.',detail:'لم ننسب هذا المقطع إلى مقام محدد.'};
  }
  const id=r.out[0].id,modeName=title(id),alternative=r.ranking?.find(x=>x.id!==id)?.id;
  const e=assess(frames);
  const actual=e?.out?.[0];
  if(actual?.id===id&&Array.isArray(e.intervals)&&e.intervals.length>=4&&Number.isFinite(e.root)){
   const heard=e.intervals,own=modes[id].degrees[0],other=alternative==null?null:modes[alternative].degrees[0];
   let pick=-1,best=25;
   if(other)for(let i=1;i<4;i++){
    if(!Number.isFinite(heard[i]))continue;
    const ours=Math.abs(heard[i]-own[i]),theirs=Math.abs(heard[i]-other[i]);
    if(ours<55&&theirs-ours>best){best=theirs-ours;pick=i}
   }
   const core=pick>0?'الدرجة '+labels[pick]+' التي ظهرت في صوتك كانت أقرب إلى مثال '+modeName+' منها إلى '+title(alternative)+'. ':'أول أربع درجات مرصودة تقاربت مع مثال '+modeName+'. ';
   const ending=actual.cadence>.6?'كما ظهرت عودة قريبة من القرار عند الوقفة. ':'';
   return {name:'الأقرب: '+modeName,body:core+ending+'هذا يدعم الترجيح ولا يثبت المقام وحده.',detail:'رُصدت '+r.distinct+' درجات مستقرة تقريبًا خلال '+Math.round(r.voiced)+' ثوانٍ من الصوت الواضح.'};
  }
  return {name:'الأقرب: '+modeName,body:'قارن الكاشف تكرار النغمات ومسار الصعود والعودة بأمثلة المقامات الثمانية، وكان هذا المثال الأقرب. لم تتوفر فواصل موثوقة كافية لتحديد درجة فاصلة بعينها؛ لذلك يبقى الترجيح مبدئيًا.',detail:'رُصدت '+r.distinct+' درجات مستقرة تقريبًا خلال '+Math.round(r.voiced)+' ثوانٍ من الصوت الواضح.'};
 }
 function build({clipData,blob,frames,result,name}){
  const duration=clipData.data.length/clipData.rate;
  const pieces=result.sections?.length?result.sections:[{start:0,end:frames.length,result}];
  const segments=pieces.map((p,i)=>{
   const start=Math.max(0,Math.min(duration,p.start*hop)),end=i===pieces.length-1?duration:Math.max(start,Math.min(duration,p.end*hop));
   const local=frames.slice(p.start,p.end),info=explanation(p.result,local);
   return {start,end,...info};
  }).filter(p=>p.end-p.start>.4);
  return {clipData,blob,frames,result,name,segments,duration,mp3:null,active:-1};
 }
 function render(input){
  clear();if(!input?.clipData?.data?.length||!input?.blob)return;
  take=build(input);const box=byId('reviewCards16');box.replaceChildren();
  take.segments.forEach((seg,i)=>{
   const button=document.createElement('button');button.type='button';button.className='reviewCard16';button.setAttribute('aria-current','false');
   const top=document.createElement('span'),heading=document.createElement('b'),time=document.createElement('time'),body=document.createElement('span'),detail=document.createElement('small');
   top.className='reviewTop16';body.className='reviewExplanation16';
   heading.textContent=seg.name;time.textContent=labelTime(seg.start)+' – '+labelTime(seg.end);
   body.textContent=seg.body;detail.textContent=seg.detail;
   top.append(heading,time);button.append(top,body,detail);
   button.onclick=()=>{stopPlayback();held=seg.start;drawTrack(held);sync(held);play(audio,byId('playSample'),'player',held)};
   box.append(button);
  });
  byId('myReview16').hidden=false;sync(0);
 }
 function sync(seconds){
  if(!take)return;
  const idx=take.segments.findIndex((s,i)=>seconds>=s.start&&(seconds<s.end||i===take.segments.length-1));
  if(idx===take.active)return;
  take.active=idx;
  [...byId('reviewCards16').children].forEach((el,i)=>el.setAttribute('aria-current',String(i===idx)));
 }
 function clear(){
  sequence++;take=null;
  byId('myReview16').hidden=true;byId('reviewCards16').replaceChildren();
  byId('reviewStatus16').textContent='';
  for(const id of ['downloadMp316','downloadReport16'])byId(id).disabled=false;
 }
 function save(blob,filename){
  const url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
 }
 function baseName(){
  return (take?.name||'تلاوتي').replace(/\.[^.]+$/,'').replace(/[\\/:*?"<>|]/g,'_').slice(0,70)||'تلاوتي';
 }
 function loadEncoder(){
  if(window.lamejs?.Mp3Encoder)return Promise.resolve();
  if(!encoderPromise)encoderPromise=new Promise((resolve,reject)=>{
   const script=document.createElement('script');script.src='./lame.min.js';
   script.onload=()=>window.lamejs?.Mp3Encoder?resolve():reject(Error('encoder'));
   script.onerror=()=>reject(Error('encoder'));document.head.append(script);
  }).catch(err=>{encoderPromise=null;throw err});
  return encoderPromise;
 }
 async function resample(data,rate){
  if(rate===44100)return data;
  const outLength=Math.ceil(data.length*44100/rate),offline=new OfflineAudioContext(1,outLength,44100);
  const buf=offline.createBuffer(1,data.length,rate);buf.copyToChannel(data);
  const source=offline.createBufferSource();source.buffer=buf;source.connect(offline.destination);source.start();
  return (await offline.startRendering()).getChannelData(0);
 }
 async function mp3(job){
  if(take?.mp3)return take.mp3;
  await loadEncoder();if(job!==sequence||!take)throw Error('cancelled');
  const pcm=await resample(take.clipData.data,take.clipData.rate);
  if(job!==sequence)throw Error('cancelled');
  const encoder=new window.lamejs.Mp3Encoder(1,44100,128),parts=[],block=1152,tmp=new Int16Array(block);
  for(let at=0;at<pcm.length;at+=block){
   const n=Math.min(block,pcm.length-at);tmp.fill(0);
   for(let i=0;i<n;i++)tmp[i]=Math.round(Math.max(-1,Math.min(1,pcm[at+i]))*32767);
   const chunk=encoder.encodeBuffer(n===block?tmp:tmp.subarray(0,n));
   if(chunk.length)parts.push(chunk);
   if(at%(block*96)===0){byId('reviewStatus16').textContent='تحويل الصوت إلى MP3: '+Math.round(100*at/pcm.length)+'٪';await new Promise(r=>setTimeout(r,0));if(job!==sequence)throw Error('cancelled')}
  }
  const tail=encoder.flush();if(tail.length)parts.push(tail);
  const output=new Blob(parts,{type:'audio/mpeg'});
  if(job!==sequence)throw Error('cancelled');
  take.mp3=output;return output;
 }
 async function getMp3(job){
  if(take.mp3)return take.mp3;
  if(take.blob.type==='audio/mpeg'||/\.mp3$/i.test(take.name||'')){
   take.mp3=new Blob([take.blob],{type:'audio/mpeg'});return take.mp3;
  }
  return mp3(job);
 }
 function dataURL(blob){return new Promise((resolve,reject)=>{const fr=new FileReader();fr.onload=()=>resolve(fr.result);fr.onerror=()=>reject(Error('read'));fr.readAsDataURL(blob)})}
 function htmlExport(dataUrl){
  const data=take.segments.map(s=>({start:s.start,end:s.end,name:s.name,body:s.body,detail:s.detail}));
  const json=JSON.stringify(data).replace(/</g,'\\u003c');
  const cards=data.map((s,i)=>'<button class="card" data-i="'+i+'"><span class="top"><strong>'+safe(s.name)+'</strong><time>'+labelTime(s.start)+' – '+labelTime(s.end)+'</time></span><span>'+safe(s.body)+'</span><small>'+safe(s.detail)+'</small></button>').join('');
  return '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>تلاوتي مع التحليل</title><style>body{font:16px/1.8 system-ui,Tahoma,sans-serif;background:#f5f8f6;color:#19342b;margin:0;padding:clamp(18px,5vw,45px)}main{max-width:760px;margin:auto}h1{font-size:clamp(1.5rem,5vw,2.3rem)}audio{width:100%;position:sticky;top:0;background:#fff;padding:12px 0;z-index:2}.cards{display:grid;gap:10px;margin:22px 0}.card{text-align:right;border:1px solid #d8e6df;background:white;border-radius:16px;padding:16px;display:grid;gap:7px;color:inherit;font:inherit;cursor:pointer}.card[aria-current=true]{border:2px solid #078b67;background:#ecf8f1}.top{display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap}time,small{color:#64796e}small{font-size:.82rem}.hint{color:#526a5f}</style></head><body><main><h1>تلاوتي مع التحليل</h1><p class="hint">شغّل الصوت؛ ستضيء البطاقة الموافقة له. اضغط بطاقة للاستماع إلى مقطعها. الترجيح تقديري، ولا يثبت انتقالًا مقاميًا.</p><audio id="voice" controls preload="metadata" src="'+dataUrl+'"></audio><div class="cards">'+cards+'</div><p class="hint">هذا التقرير محفوظ على جهازك ولا يحتاج إلى حساب أو اتصال.</p></main><script>const pieces='+json+';const player=document.getElementById("voice"),cards=[...document.querySelectorAll(".card")];cards.forEach((b,i)=>b.onclick=()=>{player.currentTime=pieces[i].start;player.play().catch(()=>{})});player.ontimeupdate=()=>{let i=pieces.findIndex((s,k)=>player.currentTime>=s.start&&(player.currentTime<s.end||k===pieces.length-1));cards.forEach((b,k)=>b.setAttribute("aria-current",String(i===k)))};<'+'/script></body></html>';
 }
 async function download(kind){
  if(!take)return;
  const job=sequence,buttons=['downloadMp316','downloadReport16'].map(byId);
  buttons.forEach(b=>b.disabled=true);
  byId('reviewStatus16').textContent='أجهّز الملف على جهازك…';
  try{
   const output=await getMp3(job);
   if(job!==sequence)return;
   if(kind==='mp3')save(output,baseName()+'.mp3');
   else{
    if(output.size>24*1024*1024)throw Error('large');
    byId('reviewStatus16').textContent='أضيف الصوت إلى التقرير التفاعلي…';
    const src=await dataURL(output);if(job!==sequence)return;
    save(new Blob([htmlExport(src)],{type:'text/html;charset=utf-8'}),baseName()+'-تحليل.html');
   }
   byId('reviewStatus16').textContent=kind==='mp3'?'تم تجهيز MP3.':'تم تجهيز التقرير مع الصوت.';
  }catch(e){
   if(job===sequence)byId('reviewStatus16').textContent=e.message==='large'?'التسجيل طويل جدًا لإرفاقه داخل تقرير واحد على الهاتف. حمّل MP3 أولًا، ثم استخدم تسجيلًا أقصر للتقرير.':'تعذّر تجهيز الملف على هذا الجهاز. جرّب تسجيلًا أقصر أو متصفحًا حديثًا.';
  }finally{if(job===sequence)buttons.forEach(b=>b.disabled=false)}
 }
 byId('downloadMp316').onclick=()=>download('mp3');
 byId('downloadReport16').onclick=()=>download('report');
 return {render,sync,clear};
})();