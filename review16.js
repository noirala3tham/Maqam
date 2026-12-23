'use strict';
const recitationReport16=(()=>{
 const byId=id=>document.getElementById(id);
 const labels=['القرار','الثانية','الثالثة','الرابعة'];
 const colors=['#087d63','#b76518','#2462a4','#8752aa','#a94172','#aa4a31','#6c7821','#287486','#565eb0'];
 const gray='#7c8990';
 const reasons={
  silent:'لم نلتقط صوتًا واضحًا يكفي للتحليل.',
  short:'المقطع قصير أو لا يحتوي جملة صوتية كاملة.',
  range:'لم تظهر درجات مختلفة بما يكفي للتمييز.',
  unstable:'تغيرت النغمات بسرعة أو لم تتكرر درجات مستقرة.',
  mixed:'تغير الترجيح بين أجزاء المقطع؛ وهذا لا يثبت انتقالًا مقاميًا.',
  overlap:'تشابهت الأدلة بين أكثر من مقام.',
  unclear:'لم تتضح الدرجات المميزة والوقفة بما يكفي.'
 };
 let take=null,sequence=0,encoderPromise=null;
 const valid=r=>r?.out?.[0]?.id!=null&&!r.weak&&!r.mixed&&!r.conflict&&r.voiced>=7.5&&r.distinct>=4;
 const title=id=>modes[id]?.name||'مقام غير محدد';
 const safe=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const labelTime=t=>clock(t);
 const asHz=c=>440*2**((c-6900)/1200);
 function explanation(r,frames){
  if(!valid(r)){
   const why=r?.mixed?'mixed':r?.conflict?'unstable':r?.why||(r?.weak?'overlap':'short');
   const top=r?.ranking?.slice(0,2).map(x=>title(x.id));
   return {id:null,name:'غير محسوم',body:(reasons[why]||reasons.unclear)+(top?.length===2?' أقرب احتمالين هما '+top.join(' و')+'.':'')+' لا نعطي هذا الموضع اسم مقام محدد.',detail:'لا توجد درجة فاصلة يمكن الاستناد إليها هنا.',lesson:''};
  }
  const id=r.out[0].id,modeName=title(id),alternative=r.ranking?.find(x=>x.id!==id)?.id;
  const e=assess(frames),actual=e?.out?.[0],lesson='ما يميّز مثال '+modeName+': '+modes[id].hint;
  const stable='رُصدت نحو '+r.distinct+' درجات مستقرة، مع '+Math.round(r.voiced)+' ثوانٍ من الصوت الواضح.';
  if(actual?.id===id&&Array.isArray(e.intervals)&&e.intervals.length>=4&&Number.isFinite(e.root)){
   const heard=e.intervals,own=modes[id].degrees[0],other=alternative==null?null:modes[alternative].degrees[0];
   let pick=-1,best=25;
   if(other)for(let i=1;i<4;i++){
    if(!Number.isFinite(heard[i]))continue;
    const ours=Math.abs(heard[i]-own[i]),theirs=Math.abs(heard[i]-other[i]);
    if(ours<55&&theirs-ours>best){best=theirs-ours;pick=i}
   }
   const core=pick>0?'سمعنا '+labels[pick]+' في هذا المقطع أقرب إلى مثال '+modeName+' منها إلى '+title(alternative)+'. ':'الدرجات الأربع الأولى المرصودة تقاربت مع مثال '+modeName+'. ';
   const ending=actual.cadence>.6?'وظهرت عودة قريبة من درجة الاستقرار عند الوقفة. ':'';
   const numeric=pick>0?'المسافة المرصودة للدرجة '+labels[pick]+' عن القرار نحو '+Math.round(heard[pick])+' سنت؛ مثال '+modeName+' نحو '+own[pick]+'، ومثال '+title(alternative)+' نحو '+other[pick]+' سنت. ':'';
   return {id,name:'الأقرب: '+modeName,body:core+ending+'لذلك رجّحناه هنا، مع بقاء احتمال الخطأ.',detail:stable+' '+numeric,lesson};
  }
  return {id,name:'الأقرب: '+modeName,body:'تكررت نغمات مستقرة، وقارن الكاشف مسارها بأمثلته فكان '+modeName+' أقرب نتيجة. لم تثبت درجة مميزة بعينها بما يكفي لنقول إن تلك الدرجة هي سبب القرار؛ اعتبره ترجيحًا يحتاج إلى مراجعة سمعية.',detail:stable+' المقارنة هنا آلية، ولا يوجد قياس فواصل مفصل لهذا الموضع.',lesson};
 }
 function movements(frames,offset){
  const stable=tones(frames).filter(x=>x.n>=4),out=[];let run=null;
  const finish=()=>{if(run&&Math.abs(run.delta)>=125&&run.end-run.start>=.12)out.push(run);run=null};
  for(let i=1;i<stable.length;i++){
   const a=stable[i-1],b=stable[i],gap=(b.start-a.end)*hop,delta=b.c-a.c;
   if(gap>1.55||Math.abs(delta)<74||Math.abs(delta)>700){finish();continue}
   const sign=Math.sign(delta),start=offset+a.end*hop,end=offset+b.start*hop;
   if(run&&run.sign===sign&&start-run.end<=1.8){run.end=end;run.to=b.c;run.delta=run.to-run.from}
   else{finish();run={start,end,from:a.c,to:b.c,delta,sign}}
  }
  finish();
  return out.map(x=>({start:x.start,end:x.end,dir:x.sign>0?'صعود':'نزول',arrow:x.sign>0?'↑':'↓',from:Math.round(asHz(x.from)),to:Math.round(asHz(x.to)),strength:Math.abs(x.delta)>=300?'واضح':'خفيف'}));
 }
 function build({clipData,blob,frames,result,name}){
  const duration=clipData.data.length/clipData.rate;
  const pieces=result.sections?.length?result.sections:[{start:0,end:frames.length,result}];
  const segments=pieces.map((p,i)=>{
   const start=Math.max(0,Math.min(duration,p.start*hop)),end=i===pieces.length-1?duration:Math.max(start,Math.min(duration,p.end*hop));
   const local=frames.slice(p.start,p.end),info=explanation(p.result,local);
   return {start,end,...info,motions:movements(local,start),color:info.id==null?gray:colors[info.id]||gray};
  }).filter(p=>p.end-p.start>.4);
  return {clipData,blob,frames,result,name,segments,duration,mp3:null,active:-1};
 }
 function chartSvg(data,needleId){
  const w=900,h=236,frames=data.frames,duration=Math.max(.1,data.duration);
  const all=frames.filter(p=>Number.isFinite(p?.cents)).map(p=>p.cents).sort((a,b)=>a-b);
  const lo=all.length?all[Math.floor(all.length*.045)]:5000,hi=all.length?all[Math.floor(all.length*.955)]:5600;
  const span=Math.max(420,hi-lo+130),mid=(lo+hi)/2,min=mid-span/2,max=mid+span/2;
  const y=c=>Math.round(28+(max-Math.max(min,Math.min(max,c)))/span*170);
  const x=t=>Math.max(0,Math.min(w,Math.round(t/duration*w)));
  let svg='<svg viewBox="0 0 '+w+' '+h+'" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="خط طبقة الصوت ومقاطع المقامات">';
  svg+='<rect width="'+w+'" height="'+h+'" rx="14" fill="#f8faf9"/>';
  for(const s of data.segments)svg+='<rect x="'+x(s.start)+'" y="22" width="'+Math.max(1,x(s.end)-x(s.start))+'" height="180" fill="'+s.color+'" fill-opacity=".075"/>';
  for(let i=0;i<5;i++){const yy=28+i*42.5;svg+='<path d="M 0 '+yy+' H 900" stroke="#dce8e2" stroke-dasharray="3 6"/>'}
  const stride=Math.max(1,Math.ceil(frames.length/1600)),limit=Math.max(.25,stride*hop*2.5);
  for(const seg of data.segments){
   let path='',last=null;
   const left=Math.max(0,Math.floor(seg.start/hop)),right=Math.min(frames.length-1,Math.ceil(seg.end/hop));
   for(let i=left;i<=right;i+=stride){
    const p=frames[i],t=i*hop;
    if(!Number.isFinite(p?.cents)||p.cents<min-150||p.cents>max+150){last=null;continue}
    const X=x(t),Y=y(p.cents);
    path+=(last&&t-last.t<=limit&&Math.abs(p.cents-last.c)<260?' L ':' M ')+X+' '+Y;
    last={t,c:p.cents};
   }
   svg+='<path d="'+path+'" fill="none" stroke="'+seg.color+'" stroke-width="3.3" stroke-linejoin="round" stroke-linecap="round"/>';
  }
  for(let i=0;i<=4;i++){const xx=i*w/4;svg+='<text x="'+xx+'" y="224" fill="#63776f" font-size="12" text-anchor="'+(i===0?'start':i===4?'end':'middle')+'">'+safe(labelTime(i*duration/4))+'</text>'}
  svg+='<text x="880" y="42" fill="#61766b" font-size="12" text-anchor="end">أعلى</text><text x="880" y="191" fill="#61766b" font-size="12" text-anchor="end">أخفض</text>';
  svg+='<line id="'+needleId+'" x1="0" x2="0" y1="17" y2="203" stroke="#263d35" stroke-width="2" stroke-dasharray="4 3"/>';
  return svg+'</svg>';
 }
 function seekTo(t){
  stopPlayback();held=t;drawTrack(held);sync(held);
  play(audio,byId('playSample'),'player',held);
 }
 function render(input){
  clear();if(!input?.clipData?.data?.length||!input?.blob)return;
  take=build(input);
  byId('reviewGraphSvg17').innerHTML=chartSvg(take,'reviewNeedle17');
  const used=[...new Map(take.segments.map(s=>[s.id??-1,{name:s.id==null?'غير محسوم':title(s.id),color:s.color}])).values()];
  byId('reviewLegend17').innerHTML=used.map(x=>'<span><i style="background:'+x.color+'"></i>'+safe(x.name)+'</span>').join('');
  const box=byId('reviewCards16'),rail=byId('reviewRail17');box.replaceChildren();rail.replaceChildren();
  take.segments.forEach((seg,i)=>{
   const button=document.createElement('button');button.type='button';button.className='reviewRailPiece17';button.style.background=seg.color;button.style.flexGrow=String(Math.max(1,seg.end-seg.start));button.title=seg.name+' · '+labelTime(seg.start)+' – '+labelTime(seg.end);
   button.setAttribute('aria-label','استمع إلى '+seg.name+' من '+labelTime(seg.start));button.onclick=()=>seekTo(seg.start);rail.append(button);
   const card=document.createElement('article');card.className='reviewCard16';card.style.setProperty('--maqam17',seg.color);card.setAttribute('aria-current','false');
   const motion=seg.motions.length?seg.motions.map(m=>'<button type="button" class="motion17" data-at="'+m.start+'"><b>'+m.arrow+' '+m.dir+' '+m.strength+'</b><time>'+labelTime(m.start)+' – '+labelTime(m.end)+'</time><small>من نحو '+m.from+' إلى '+m.to+' هرتز</small></button>').join(''):'<p class="noMotion17">لم نرصد صعودًا أو نزولًا متصلًا واضحًا في هذا المقطع.</p>';
   card.innerHTML='<button type="button" class="reviewPlay17"><span class="reviewTop16"><b>'+safe(seg.name)+'</b><time>'+labelTime(seg.start)+' – '+labelTime(seg.end)+'</time></span><small>▶ استمع إلى هذا المقطع</small></button><div class="reviewWhy17"><strong>لماذا هذا الترجيح؟</strong><p>'+safe(seg.body)+'</p><small>'+safe(seg.detail)+'</small>'+(seg.lesson?'<p class="reviewLesson17">'+safe(seg.lesson)+'</p>':'')+'</div><details class="reviewMotions17"><summary>مواضع الصعود والنزول · '+seg.motions.length+'</summary><div>'+motion+'</div></details>';
   card.querySelector('.reviewPlay17').onclick=()=>seekTo(seg.start);
   card.querySelectorAll('.motion17').forEach((b,j)=>b.onclick=()=>seekTo(seg.motions[j].start));
   box.append(card);
  });
  byId('myReview16').hidden=false;sync(0);
 }
 function sync(seconds){
  if(!take)return;
  const x=Math.max(0,Math.min(900,Math.round(seconds/Math.max(.1,take.duration)*900)));
  const needle=byId('reviewNeedle17');if(needle){needle.setAttribute('x1',String(x));needle.setAttribute('x2',String(x))}
  const idx=take.segments.findIndex((s,i)=>seconds>=s.start&&(seconds<s.end||i===take.segments.length-1));
  if(idx===take.active)return;
  take.active=idx;
  [...byId('reviewCards16').children].forEach((el,i)=>el.setAttribute('aria-current',String(i===idx)));
  [...byId('reviewRail17').children].forEach((el,i)=>el.setAttribute('aria-current',String(i===idx)));
 }
 function clear(){
  sequence++;take=null;
  byId('myReview16').hidden=true;
  for(const id of ['reviewCards16','reviewRail17','reviewGraphSvg17','reviewLegend17'])byId(id).replaceChildren();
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
  const data=take.segments.map(s=>({start:s.start,end:s.end,name:s.name,body:s.body,detail:s.detail,lesson:s.lesson,color:s.color,motions:s.motions}));
  const json=JSON.stringify(data).replace(/</g,'\\u003c');
  const svg=chartSvg(take,'reportNeedle17');
  const legend=[...new Map(data.map(s=>[s.color,{name:s.name.replace(/^الأقرب: /,''),color:s.color}])).values()].map(x=>'<span><i style="background:'+x.color+'"></i>'+safe(x.name)+'</span>').join('');
  const cards=data.map((s,i)=>{
   const motion=s.motions.length?s.motions.map(m=>'<button class="motion" data-at="'+m.start+'">'+m.arrow+' '+safe(m.dir)+' · '+labelTime(m.start)+' – '+labelTime(m.end)+' · '+m.from+' إلى '+m.to+' هرتز</button>').join(''):'<p>لم تظهر حركة متصلة واضحة.</p>';
   return '<article class="card" style="--tone:'+s.color+'" data-i="'+i+'"><button class="play" data-i="'+i+'"><span><strong>'+safe(s.name)+'</strong><time>'+labelTime(s.start)+' – '+labelTime(s.end)+'</time></span><small>▶ استمع إلى المقطع</small></button><div class="why"><b>لماذا هذا الترجيح؟</b><p>'+safe(s.body)+'</p><small>'+safe(s.detail)+'</small>'+(s.lesson?'<p class="lesson">'+safe(s.lesson)+'</p>':'')+'</div><details><summary>مواضع الصعود والنزول · '+s.motions.length+'</summary>'+motion+'</details></article>';
  }).join('');
  const css='body{font:16px/1.8 system-ui,Tahoma,sans-serif;background:#f5f8f6;color:#19342b;margin:0;padding:clamp(17px,5vw,44px)}main{max-width:850px;margin:auto}h1{font-size:clamp(1.6rem,5vw,2.4rem)}audio{width:100%;position:sticky;top:0;z-index:3;background:#f5f8f6;padding:10px 0}.hint,small{color:#526a5f}.graph{background:#fff;border:1px solid #d8e6df;border-radius:18px;padding:12px;margin:19px 0}.graph svg{display:block;width:100%;height:auto}.legend{display:flex;gap:12px;flex-wrap:wrap;font-size:.85rem}.legend span{display:inline-flex;align-items:center;gap:5px}.legend i{width:10px;height:10px;border-radius:50%}.cards{display:grid;gap:12px}.card{border:1px solid #d8e6df;border-right:5px solid var(--tone);border-radius:16px;background:white;padding:16px}.card.active{background:#f1f8f4;outline:2px solid var(--tone)}.play{border:0;background:none;width:100%;text-align:right;font:inherit;color:inherit;cursor:pointer}.play span{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap}.play small{display:block}.why{padding:10px 0}.why p{margin:7px 0}.lesson{border-top:1px solid #d8e6df;padding-top:8px;color:#415b50}details{border-top:1px solid #d8e6df;padding-top:8px}summary{cursor:pointer;font-weight:650}.motion{display:block;border:1px solid #d8e6df;background:#f7faf8;border-radius:10px;padding:8px;margin:7px 0;text-align:right;font:inherit;color:inherit;cursor:pointer;width:100%}time{direction:ltr;color:#526a5f;font-variant-numeric:tabular-nums}';
  const js='const pieces='+json+';const audio=document.getElementById("voice"),cards=[...document.querySelectorAll(".card")],needle=document.getElementById("reportNeedle17");document.querySelectorAll(".play").forEach(b=>b.onclick=()=>{audio.currentTime=pieces[+b.dataset.i].start;audio.play().catch(()=>{})});document.querySelectorAll(".motion").forEach(b=>b.onclick=()=>{audio.currentTime=+b.dataset.at;audio.play().catch(()=>{})});audio.ontimeupdate=()=>{const t=audio.currentTime,i=pieces.findIndex((s,k)=>t>=s.start&&(t<s.end||k===pieces.length-1));cards.forEach((b,k)=>b.classList.toggle("active",k===i));const x=Math.max(0,Math.min(900,Math.round(t/Math.max(.1,audio.duration||1)*900)));needle.setAttribute("x1",x);needle.setAttribute("x2",x)};';
  return '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>تلاوتي مع التحليل</title><style>'+css+'</style></head><body><main><h1>تلاوتي مع التحليل</h1><p class="hint">الألوان ترجيحات وليست أحكامًا قطعية. الخط يوضح الصعود والنزول في طبقة الصوت، ولا يثبت المقام وحده. اضغط موضعًا للاستماع.</p><audio id="voice" controls preload="metadata" src="'+dataUrl+'"></audio><div class="graph">'+svg+'<div class="legend">'+legend+'</div></div><div class="cards">'+cards+'</div><p class="hint">هذا التقرير محفوظ على جهازك ويعمل دون حساب أو اتصال.</p></main><script>'+js+'<'+'/script></body></html>';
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