'use strict';
const $=id=>document.getElementById(id);
const all=q=>[...document.querySelectorAll(q)];
const svg=s=>'<svg aria-hidden="true"><use href="#'+s+'"/></svg>';
function icon(el,id){el.querySelector('use').setAttribute('href','#'+id)}
function clock(t){const s=Math.max(0,Math.floor(t));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}
let mode='idle',ctx=null,live=null,job=0,analysis=null,sessionTime=0,alertTimer;
let audio=null,current=null,playing=null,held=0,wavePeaks=[],tab='studio',quiz;
let lastFrames=[],pendingId=-1,streak=0,clockLabel="";
const words={
 unstable:'النغمات تتغيّر بسرعة أو لا تتكرّر بما يكفي. جرّب جملة واضحة بصوت منفرد.',
 mixed:'اختلفت النغمات المميّزة بين أجزاء المقطع. جرّب تحليل كل جملة على حدة.',
 overlap:'يمكن تفسير النغمات بأكثر من سلّم. جرّب إكمال الجملة والعودة إلى القرار.',

 silent:'لم ألتقط نغمات واضحة. قرّب الميكروفون أو اختر تسجيلًا بصوت منفرد.',
 short:'المقطع قصير أو على نغمة واحدة. جرّب جملة أطول فيها صعود وهبوط.',
 range:'أحتاج إلى تنوّع أكبر في النغمات. أكمل جملة كاملة وأنهِها بوقفة طبيعية.',
 unclear:'لم تتضح نغمات مستقرة بما يكفي. جرّب مقطعًا أقصر يخلو من الضوضاء وتداخل الأصوات.'
};
function notify(msg){
 clearTimeout(alertTimer);$('alert').textContent=msg;$('alert').hidden=!msg;
 if(msg)alertTimer=setTimeout(()=>notify(''),9500);
}
function settings(){
 for(const id of ['windowSize','sensitivity','hzOption','motion']){
  const el=$(id),check=el.type==='checkbox';
  if(id==='motion')el.checked=!matchMedia('(prefers-reduced-motion: reduce)').matches;
  try{
   const saved=localStorage.getItem('maqam.1.'+id);
   if(saved!==null){if(check)el.checked=saved==='true';else if([...el.options].some(o=>o.value===saved))el.value=saved}
  }catch{}
  el.onchange=()=>{
   try{localStorage.setItem('maqam.1.'+id,check?String(el.checked):el.value)}catch{}
   if(id==='sensitivity'&&live)live.pitch=makePitch(ctx.sampleRate,+el.value);
   if(!isActive())drawDial();
  }
 }
}
function isActive(){return ['listening','loading','asking'].includes(mode)}
function setHeadline(a,b,c){
 $('caption').textContent=a;
 if($('headline').textContent!==b)$('headline').textContent=b;
 $('desc').textContent=c;
}
function setMode(next,label){
 mode=next;updateLink();$('detect').classList.toggle('filled',mode==='done'||mode==='file');
 const busy=isActive(),pending=mode==='asking'||mode==='loading',idle=mode==='idle';
 $('status').textContent=label;
 $('monitor').classList.toggle('busy',busy);
 $('notice').hidden=!idle;
 $('rootPicker').hidden=true;
 $('evidence').hidden=true;
 $('quality').textContent=busy?'قيد القياس':'بانتظار الصوت';
 $('start').querySelector('span').textContent=pending?'إلغاء':busy?'إنهاء التسجيل':idle?'سجّل وحلّل صوتي':'سجّل تلاوة جديدة';
 icon($('start'),busy?'stop':'mic');icon($('center'),busy?'stop':'mic');
 $('center').setAttribute('aria-label',$('start').textContent);
 $('choose').disabled=busy;
 $('review').hidden=busy||idle;
 $('liveNote').hidden=!busy;
 $('player').hidden=!audio||busy;
 $('compare').hidden=!analysis?.out;
 $('readHz').hidden=true;
 $('time').textContent=clock(sessionTime);
 
 drawDial();
}
const asHz=c=>440*2**((c-6900)/1200);
function foldHz(c){let f=asHz(c);while(f>320)f/=2;while(f<110)f*=2;return f}
function drawPitch(frames){
 const canvas=$('pitchGraph'),w=canvas.clientWidth||390,h=canvas.clientHeight||128;
 canvas.width=w*2;canvas.height=h*2;
 const g=canvas.getContext('2d');g.scale(2,2);
 const points=frames.filter(p=>p?.hz).map(p=>p.cents).sort((a,b)=>a-b);
 $('graphEmpty').hidden=!(!points.length);
 const a=points.length?quantile(points,.035):0,b=points.length?quantile(points,.965):0;
 const span=Math.max(480,b-a+155),mid=(b+a)/2;
 const high=mid+span/2, y=c=>8+((high-c)/span)*(h-26);
 const left=points.length?42:10;
 g.lineWidth=1;g.font='12px Segoe UI, Arial';g.fillStyle='#4c6275';g.textAlign='left';g.direction='ltr';
 for(let i=0;i<4;i++){
  const value=high-i*span/3,py=y(value);
  g.beginPath();g.moveTo(left,py);g.lineTo(w-7,py);g.strokeStyle='#dfe5eb';g.stroke();
  if(points.length)g.fillText(Math.round(asHz(value))+'',5,py+4);
 }
 if(!points.length)return;
 g.fillText('Hz',6,h-3);g.textAlign='right';g.fillText(clock(frames.length*hop),w-7,h-2);
 g.textAlign='left';g.fillText('00:00',left,h-2);
 g.strokeStyle='#57738b';g.fillStyle='#57738b';g.lineWidth=2;g.lineJoin='round';g.lineCap='round';
 let last=null;
 for(let i=0;i<frames.length;i++){
  let p=frames[i];if(!p||Math.abs(p.cents-mid)>span*.5){last=null;continue}
  const x=left+(w-left-7)*i/Math.max(1,frames.length-1),py=y(p.cents);
  if(last&&Math.abs(p.cents-last.c)<225){
   g.beginPath();g.moveTo(last.x,last.y);g.lineTo(x,py);g.stroke();
  }else g.fillRect(x,py,1.4,1.4);
  last={c:p.cents,x,y:py};
 }
}
function clearChart(){$('judge8').hidden=true;$('expanded6').hidden=true;wipeParts();
 lastFrames=[];pendingId=-1;streak=0;analysis=null;
 $('degrees').textContent='—';$('stable').textContent='—';
 $('rootPicker').hidden=true;$('evidence').hidden=true;
 $('rootChoice').value='';
 drawPitch([]);
}
function showRootOptions(r){
 const sel=$('rootChoice');
 sel.replaceChildren();
 const auto=document.createElement('option');auto.value='';auto.textContent='تلقائي';sel.append(auto);
 for(const c of r.choices||[]){
  const o=document.createElement('option');o.value=c;o.textContent=Math.round(asHz(c))+' Hz';sel.append(o);
 }
 $('rootPicker').hidden=(r.choices||[]).length<4;
 $('rootPlay').disabled=!r.out;
}
$('rootChoice').onchange=()=>{
 stopPlayback();
 const pick=$('rootChoice').value;
 report(pick?detectPitch(lastFrames,true,+pick):(segment<0?fullAnalysis:fullAnalysis.sections[segment].result),true,true);
};
$('rootPlay').onclick=()=>{
 const c=$('rootChoice').value?+$('rootChoice').value:analysis?.root;
 if(!c)return;
 const f=asHz(c),rate=22050,data=Float32Array.from({length:rate},(_,i)=>.18*Math.sin(2*Math.PI*i*f/rate)*clip(i/800)*clip((rate-i)/1800));
 play({data,rate},$('rootPlay'),'root');
};
let totalFrames=[],fullAnalysis=null,segment=-1;
function wipeParts(){
 totalFrames=[];fullAnalysis=null;segment=-1;
 $('parts').hidden=true;$('partList').replaceChildren();
 $('best').hidden=true;$('resultClarity21').hidden=true;$('manualBox').hidden=true;$('manualBox').open=false;
}
function selectSegment(idx){
 stopPlayback();
 segment=idx;
 const section=idx===-1?null:fullAnalysis.sections[idx];
 lastFrames=section?totalFrames.slice(section.start,section.end):totalFrames;
 const view=section?section.result:fullAnalysis;
 $('manualBox').open=false;$('rootChoice').value='';
 report(view,true);
 for(const b of $('partList').children)b.setAttribute('aria-pressed',String(+b.dataset.n===idx));
 if(audio){
  held=section?section.start*hop:0;
  drawTrack(held);
 }
}
function displayResult(result){
 result=shortSections8(lastFrames,evidence8(lastFrames,result));
 totalFrames=lastFrames;fullAnalysis=result;segment=-1;
 report(result,true);

 const list=$('partList');list.replaceChildren();
 $('parts').hidden=!result.sections?.length;
 if(!result.sections?.length)return;
 function entry(k,title,detail){
  const b=document.createElement('button');b.dataset.n=k;b.type='button';
  b.setAttribute('aria-pressed',k===-1?'true':'false');
  const from=document.createElement('bdi');from.dir=k===-1?'rtl':'ltr';from.textContent=title;
  const text=document.createElement('span');text.textContent=detail;
  b.append(from,text);b.onclick=()=>selectSegment(k);list.append(b);
 }
 const summary=r=>r.out?(r.weak?'محتمل · ':'')+modes[r.out[0].id].name:'غير كافٍ';
 entry(-1,'كامل المقطع',summary(result));
 result.sections.forEach((s,k)=>entry(k,clock(s.start*hop)+' – '+clock(s.end*hop),summary(s.result)));
 $('pieceHelp').textContent=audio?'اختر جزءًا لمراجعة نتيجته وضبط المشغّل على بدايته.':'اختر جزءًا لمراجعة نتيجته. يُجهَّز تسجيلك للاستماع والتحميل بعد إنهائه.';
}
function shares12(r){
 if(!r?.ranking||r.ranking.length<5)return [];
 if(r.modelV2)return r.ranking.slice(0,5).map(x=>({id:x.id,percent:Math.round(x.s*100)}));
 const top=r.ranking[0].s,weights=r.ranking.map(x=>Math.exp(Math.max(-18,Math.min(0,(x.s-top)*4))));
 const sum=weights.reduce((a,b)=>a+b,0)||1;
 return r.ranking.slice(0,5).map((x,i)=>({id:x.id,percent:Math.round(weights[i]*100/sum)}));
}
const maqamColors30={bayati:'#c5a26f',hijaz:'#bb806d',rast:'#7899a9',saba:'#b47c87',nahawand:'#8397a5',kurd:'#9bb8bf',ajam:'#c1ae77',sikah:'#a8807a'};
function renderFive12(r){
 const root=$('best');root.replaceChildren();
 if(!r?.ranking?.length)return;
 for(const item of shares12(r)){
  const card=document.createElement('div'),name=document.createElement('b'),score=document.createElement('small'),bar=document.createElement('span');
  name.textContent=modes[item.id].name;score.textContent=item.percent+'%';score.className='matchPercent30';score.dir='ltr';bar.className='matchBar12';bar.style.setProperty('--match',item.percent+'%');card.className='maqamMatch30';card.style.setProperty('--maqam-color',maqamColors30[modes[item.id].key]||'#c2ced9');
  card.append(name,score,bar);root.append(card);
 }
}
function report(r,done=false,manual=false){

 if(done&&!manual){
  showRootOptions(r);
  $('rootChoice').value='';
  $('manualBox').hidden=$('rootPicker').hidden;
 }
 if(done){expanded6(r,lastFrames);judge8.show(r,lastFrames)}
 const id=r?.out?.[0]?.id;
 if(!done){
  streak=id!=null&&id===pendingId?streak+1:1;
  pendingId=id;
  if(id!=null&&streak<2){
   if(analysis?.out){drawPitch(lastFrames);return}
   r={...r,out:null,why:'pending',ranking:null};
  }
 }
 analysis=r;updateLink();
 const clarity=$('resultClarity21');
 clarity.hidden=!done;
 if(done){
  const clear=!!(r?.out?.length&&r.ml&&!r.weak&&!r.mixed&&!r.conflict);
  clarity.dataset.state=clear?'enough':'uncertain';
  $('clarityTitle21').textContent=clear?'كافٍ للتحليل · الأقرب '+modes[r.out[0].id].name:'غير محسوم';
  $('clarityDetail21').textContent=clear?'النغمات الملتقطة تسمح بترجيح صوتي. قارن البدائل الخمسة؛ هذه ليست شهادة مؤكدة بالمقام.':r?.mixed?'تغيّر الترجيح بين الجمل. اختر جزءًا واحدًا للمراجعة.':r?.conflict?'تعارضت أجزاء المقطع؛ جرّب جملة واحدة بصوت واضح.':r?.weak?'البدائل متقاربة. اقرأ جملة أطول مع قفلة واضحة.':r?.out?.length?'الأقرب '+modes[r.out[0].id].name+' من مقارنة فواصل تجريبية؛ يلزم صوت أوضح للتحقق.':(words[r?.why]||words.short);
 }
 const locked=!!$('rootChoice').value;
 $('compare').hidden=!r?.out;
 $('rootPlay').disabled=!r?.root&&!locked;
 $('stable').textContent=r?.seconds?r.seconds.toFixed(1)+' ث':'—';
 $('degrees').textContent=r?.distinct||'—';
 $('evidence').hidden=true;drawPitch(lastFrames);
 const part=segment===-1?null:fullAnalysis.sections[segment];
 const scope=part?'الجزء '+(segment+1):mode==='file'?'التسجيل كاملًا':done?'التلاوة كاملة':'تحليل مباشر';
 const subject=locked?'مقارنة يدوية للسلّم':scope;
 $('best').hidden=!r?.ranking;
 renderFive12(r);
 if(r?.out){
  const a=modes[r.out[0].id].name;
  $('compare').textContent='سماع درجات '+a;
  if(r.ml){
   const b=modes[r.ranking[1].id].name;
   const tail=r.mixed?'تغيّر الترجيح بين الأجزاء. راجع كل جزء في الأسفل.':done?'هذا ترجيح من النغمات الملتقطة. قد يتغيّر مع جملة أخرى.':'تابع حتى نهاية الجملة للحصول على ترجيح المقطع كاملًا.';
   const msg=r.weak?'الترجيح ضعيف. أقرب احتمال آخر هو '+b+'. '+(done?'جرّب جملة أطول بصوت منفرد.':'أكمل جملتك حتى الوقف.'):tail;
   setHeadline(subject,r.mixed?'تغيّر الترجيح بين الأجزاء':r.conflict?'الترجيح غير مستقر':r.weak?'المقام غير محسوم':'الأقرب إلى '+a,r.mixed?'راجع الأجزاء منفردة. اختلاف الترجيحات لا يثبت انتقالًا مقاميًا.':r.conflict?'اختلفت المقاطع المتداخلة. راجع الجملة والقرار قبل اعتماد النتيجة.':r.weak?'تتقارب الاحتمالات. استمع للخيارات وجرّب جملة أطول تنتهي بوقفة واضحة.':msg);
   $('quality').textContent=r.weak?'ترجيح ضعيف':'ترجيح صوتي';

  }else{
   $('quality').textContent='مقارنة الفواصل';
   setHeadline(subject,'الأقرب إلى '+a,locked?'عند اعتماد القرار الذي اخترته، تتوافق الفواصل مع سلّم '+a+'.':'تظهر درجات متتابعة قريبة من سلّم '+a+'. يبقى التقدير مبدئيًا.');
   if(done){
    $('evidence').textContent='القرار '+(locked?'المختار':'المقدّر')+' نحو '+Math.round(asHz(locked?+$('rootChoice').value:r.root))+' هرتز. أبعاد الدرجات الأربع عن الأولى بالسنت تقريبًا هي '+r.intervals.join('، ')+'.';
    $('evidence').hidden=false;
   }
  }
 }else if(done){
  $('quality').textContent='غير محسوم';
  setHeadline(subject,locked?'الفواصل غير حاسمة':'لم يتّضح المقام',locked?'لم تتوافق الدرجات مع القرار المختار. عُد إلى الخيار التلقائي لاسترجاع نتيجة الكاشف.':words[r?.why||'short']);
 }else{
  const pause=live&&sessionTime-live.lastVoice>3;
  $('quality').textContent=pause?'بانتظار الصوت':'قيد القياس';
  const reason=r?.why;
  setHeadline(subject,pause?'بانتظار صوتك':'أستمع إليك…',pause?'اقرأ أو أنشد بالقرب من الميكروفون في مكان هادئ.':reason==='pending'?'أتحقّق من ثبات الترجيح. استمرّ في القراءة.':reason==='range'?'التقطت نغمة محدودة. أكمل الجملة بصوتك الطبيعي.':'أكمل الجملة حتى الوقف. يظهر الترجيح مع تراكم النغمات.');
 }
}


function home(){
 stopPlayback();job++;closeMic();notify('');
 sessionTime=0;analysis=null;setAudio(null,'');clearChart();
 $('resultClarity21').hidden=true;
 setMode('idle','جاهز للاستماع');
 setHeadline('كاشف المقامات · الإصدار ٨','ما مقام صوتك؟','اقرأ أو أنشد، وشاهد أقرب المقامات ثم استمع لتسجيلك.');
}


// A fixed reference ring at rest. During capture the bars respond to the live frequency spectrum.
const dial=$('circle'),pen=dial.getContext('2d'),tau=2*Math.PI;
let dialRequest=0,prevTime=0;
function drawDial(now=0){
 const moving=$('motion').checked,signal=live&&moving?live.bins:null;
 const idleActive=playing?.kind==='player'&&moving;
 const t=(signal||idleActive||mode==='loading'&&moving)?now*.002:0;
 pen.setTransform(2,0,0,2,420,420);pen.clearRect(-210,-210,420,420);
 const ring=(r,stroke,width=1)=>{pen.beginPath();pen.arc(0,0,r,0,tau);pen.strokeStyle=stroke;pen.lineWidth=width;pen.stroke()};
 ring(193,'#bbc9d5',1.1);ring(171,'#ccd6df',.8);ring(68,'#bfccd7',1);
 pen.lineCap='round';
 for(let i=0;i<160;i++){
  const ang=i*tau/160;
  const c=Math.cos(ang),s=Math.sin(ang),r=i%5?183:180;
  pen.strokeStyle=i%5?'#b9c7d3':'#8ca3b7';pen.lineWidth=i%5?1.15:1.6;
  pen.beginPath();pen.moveTo(c*r,s*r);pen.lineTo(186*c,186*s);pen.stroke();
 }
 const gradient=pen.createLinearGradient(-128,-139,140,140);
 gradient.addColorStop(0,'#a3b6c6');gradient.addColorStop(.28,'#5e7c97');gradient.addColorStop(.6,'#5d7a94');gradient.addColorStop(1,'#4b6378');
 for(let i=0;i<112;i++){
  const a=tau*i/112, c=Math.cos(a),s=Math.sin(a);
  const u=Math.sin(3*a+1.04+t*.6)*.20+Math.sin(5*a-.62-t*.7)*.125+Math.cos(8*a+.15+t)*.11+Math.cos(14*a-1.4+t)*.077+Math.sin(i*59.1)*.075;
  const strength=signal?signal[Math.floor((i%56)*1.65)+3]/255:idleActive?(wavePeaks[Math.min(wavePeaks.length-1,Math.floor(position()/duration()*wavePeaks.length))]||0):0;
  const h=clip(.42+u+.4*strength,.065,1);
  const inner=75,outer=inner+15+h*77;
  pen.strokeStyle=gradient;pen.lineWidth=3.35;
  pen.beginPath();pen.moveTo(c*inner,s*inner);pen.lineTo(c*outer,s*outer);pen.stroke();
 }
 for(let i=0;i<8;i++){
  const a=i*tau/8, x=193*Math.cos(a),y=193*Math.sin(a);
  pen.beginPath();pen.arc(x,y,i%2?4.4:5.6,0,tau);pen.fillStyle=i%2?'#7b95ac':'#58748d';pen.fill();pen.strokeStyle='#f1f4f7';pen.lineWidth=2.2;pen.stroke();
 }
}
function paint(t){
 dialRequest=0;
 if(t-prevTime>30){
  if(live||playing?.kind==='player'||mode==='loading')drawDial(t);
  if(playing?.kind==='player')drawTrack(position())
  prevTime=t;
 }
 if(live||playing?.kind==='player'||mode==='loading')startPaint();
}
function startPaint(){if(!dialRequest)dialRequest=requestAnimationFrame(paint)}
function audioContext(){
 if(!ctx||ctx.state==='closed'){
  const AC=window.AudioContext||window.webkitAudioContext;
  if(!AC)throw Error('AudioContext');
  ctx=new AC();
 }
 return ctx;
}
function audioError(){notify('تعذّر تشغيل الصوت في هذا المتصفح. افتح الصفحة في متصفح حديث ثم أعد المحاولة.')}
function setAudio(clipData,name,sourceBlob=null){
 held=0;audio=clipData;
 if(!audio){mp3Save18.clear();$('audioName').textContent='';$('audioName').title='';wavePeaks=[];return}
 $('audioName').textContent=name;$('audioName').title=name;mp3Save18.set(clipData,sourceBlob,name);
 $('playSample').setAttribute('aria-label','تشغيل التسجيل');
 const data=audio.data, count=80;
 wavePeaks=Array.from({length:count},(_,i)=>{
  const a=Math.floor(i*data.length/count),b=Math.floor((i+1)*data.length/count);
  let sum=0,n=0;
  for(let j=a;j<b;j+=Math.max(1,Math.floor((b-a)/135))){sum+=data[j]**2;n++}
  return Math.sqrt(sum/(n||1));
 });
 const high=Math.max(.001,...wavePeaks);
 wavePeaks=wavePeaks.map(x=>x/high);
 requestAnimationFrame(()=>drawTrack(0));
}
function duration(){return audio?audio.data.length/audio.rate:0}
function position(){return playing?.kind==='player'?clip(ctx.currentTime-playing.from,0,duration()):held}
function drawTrack(sec){
 if(!audio)return;
 const f=sec/duration()||0,canvas=$('seekGraph'),g=canvas.getContext('2d'),w=canvas.clientWidth||155;
 const bars=Math.max(10,Math.floor(w/4));
 canvas.width=w*2;canvas.height=78;g.scale(2,2);
 g.lineWidth=2.3;g.lineCap='round';
 for(let i=0;i<bars;i++){
  const x=(i+.5)*w/bars;
  const h=1.5+14*wavePeaks[Math.floor(i/bars*wavePeaks.length)];
  g.strokeStyle=i/bars<f?'#536e85':'#9caebd';g.beginPath();g.moveTo(x,19.5-h);g.lineTo(x,19.5+h);g.stroke();
 }
 $('length').textContent=clock(sec>0?sec:duration());$('seek').value=String(Math.round(f*1000));
 $('seek').setAttribute('aria-valuetext',clock(sec)+' من '+clock(duration()));
}
function stopPlayback(pause=false){
 current=null;
 if(!playing)return;
 const p=playing;
 if(p.kind==='player')held=pause?position():0;
 playing=null;
 p.source.onended=null;
 try{p.source.stop();p.source.disconnect()}catch{}
 p.btn.classList.remove('playing');
 if(p.kind!=='compare')icon(p.btn,'play');
 if(p.kind==='player'){
  $('playSample').setAttribute('aria-label',held?'متابعة التشغيل':'تشغيل التسجيل');
  drawTrack(held);drawDial();
 }else if(p.kind==='question')$('question').querySelector('span').textContent='استمع من جديد';
 else if(p.kind==='compare')$('compare').textContent='سماع درجات '+modes[analysis.out[0].id].name;
}
async function play(clipData,btn,kind,offset=0){
 if(!clipData||isActive())return;
 if(playing?.btn===btn){stopPlayback(kind==='player');return}
 stopPlayback();const token={};current=token;
 try{
  const ac=audioContext();
  await ac.resume();
  if(token!==current)return;
  const buffer=clipData.buf||ac.createBuffer(1,clipData.data.length,clipData.rate);
  if(!clipData.buf)buffer.copyToChannel(clipData.data,0);
  const source=ac.createBufferSource();source.buffer=buffer;source.connect(ac.destination);
  playing={btn,kind,source,from:ac.currentTime-offset};
  source.onended=()=>{if(playing?.source===source)stopPlayback()};
  source.start(0,offset);
  if(kind!=='compare')icon(btn,kind==='player'?'pause':'stop');
  btn.classList.add('playing');
  if(kind==='question')btn.querySelector('span').textContent='إيقاف الجملة';
  if(kind==='compare')btn.textContent='إيقاف المثال';
  if(kind==='player'){$('playSample').setAttribute('aria-label','إيقاف مؤقت');startPaint()}
 }catch{stopPlayback();audioError()}
}
$('playSample').onclick=()=>play(audio,$('playSample'),'player',held);
$('seek').oninput=()=>{
 const pos=+$('seek').value/1000*duration();
 if(playing?.kind==='player')stopPlayback();
 held=pos>=duration()?0:pos;drawTrack(held);
};
let wasPlaying=false;
$('seek').addEventListener('pointerdown',()=>{wasPlaying=playing?.kind==='player'});
$('seek').onchange=()=>{if(wasPlaying&&playing?.kind!=='player')play(audio,$('playSample'),'player',held);wasPlaying=false};
$('compare').onclick=()=>{if(analysis?.out)play(phrase(analysis.out[0].id,analysis.root?foldHz(analysis.root):185),$('compare'),'compare')};
window.addEventListener('resize',()=>{drawTrack(position());drawPitch(lastFrames)});
function closeMic(){
 if(!live)return;
 const take=live;live=null;
 clearInterval(take.loop);
 if(take.rec&&take.rec.state!=='inactive')try{take.rec.stop()}catch{}
 for(const track of take.stream.getTracks()){track.onended=null;track.stop()}
 take.src.disconnect();take.analyser.disconnect();
}
function endLive(){
 if(!live){home();return}
 const take=live,frames=take.history.slice(),token=++job;
 const recorded=take.rec?new Promise(resolve=>{
  const done=()=>resolve(new Blob(take.recChunks,{type:take.rec.mimeType||'audio/webm'}));
  if(take.rec.state==='inactive')done();
  else take.rec.addEventListener('stop',done,{once:true});
 }):Promise.resolve(null);
 closeMic();
 const last=frames.findLastIndex(x=>x!=null);
 lastFrames=frames.slice(0,last+1);
 const result=detectPitch(lastFrames,true);
 setMode('done','انتهى التسجيل');displayResult(result);
 recorded.then(async blob=>{
  if(token!==job)return;
  if(!blob?.size){notify('اكتمل التحليل، لكن المتصفح لم يوفّر ملف تسجيل. جرّب متصفحًا يدعم تسجيل الصوت.');return}
  const ac=audioContext(),buf=await ac.decodeAudioData(await blob.arrayBuffer());
  if(token!==job)return;
  const samples=buf.getChannelData(0);
  setAudio({buf,data:samples,rate:buf.sampleRate},'تلاوتي',blob);
  setMode('done','جاهز للاستماع والتحميل');
  $('pieceHelp').textContent='يمكنك الاستماع إلى التسجيل واختيار جزء من التحليل أعلاه.';
 }).catch(()=>{if(token===job)notify('تم التحليل، لكن تعذّر فتح التسجيل الصوتي. جرّب متصفحًا حديثًا.')});
}
function tick(){
 const m=live;if(!m)return;
 sessionTime=(performance.now()-m.began)/1000;
 m.analyser.getFloatTimeDomainData(m.pcm);
 m.analyser.getByteFrequencyData(m.bins);
 const p=m.pitch.read(m.pcm,m.pcm.length-m.pitch.size);
 m.frames.push(p);m.history.push(p);
 const n=Math.round(+$('windowSize').value/hop);
 if(m.frames.length>n)m.frames.splice(0,m.frames.length-n);
 if(p)m.lastVoice=sessionTime;
 
 if(++m.ticks%4===0){
  $('time').textContent=clock(sessionTime);
  $('readHz').hidden=!p||!$('hzOption').checked;
  if(p)$('readHz').textContent=Math.round(p.hz)+' Hz';
 }
 if(m.ticks%17===0){
  lastFrames=m.frames;const r=detectPitch(m.frames);report(r);
  if(sessionTime-m.lastVoice>2.4)$('liveNote').lastElementChild.textContent='لا أسمع صوتًا واضحًا الآن. تأكّد من الميكروفون.';
  else $('liveNote').lastElementChild.textContent='يعتمد الترجيح على آخر '+$('windowSize').value+' ثانية من صوتك.';
 }
}
function failure(title,desc){
 closeMic();job++;analysis=null;sessionTime=0;setAudio(null);setMode('error','توقّف التحليل');
 setHeadline('تحليل الصوت',title,desc);clearChart();
}
function prepare(next,label){
 stopPlayback();closeMic();notify('');analysis=null;sessionTime=0;setAudio(null);
 setMode(next,label);clearChart();
 return ++job;
}
async function begin(){
 if(isActive()){if(live)endLive();else home();return}
 const key=prepare('asking','طلب الإذن');
 setHeadline('تحليل الصوت','السماح بالميكروفون','اسمح للمتصفح باستخدام الميكروفون لتبدأ القراءة أو الإنشاد.');
 $('liveNote').lastElementChild.textContent='بانتظار إذن الميكروفون…';
 if(!navigator.mediaDevices?.getUserMedia||!window.isSecureContext){
  failure('الميكروفون غير متاح','افتح الصفحة مباشرة في متصفح مستقل عبر اتصال آمن، أو اختر ملفًا صوتيًا من جهازك.');return;
 }
 let stream;
 try{
  const ac=audioContext();
  const resume=ac.resume().catch(()=>{});
  stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:{ideal:1},echoCancellation:false,noiseSuppression:false,autoGainControl:false},video:false});
  if(key!==job){stream.getTracks().forEach(t=>t.stop());return}
  await Promise.race([resume,new Promise(resolve=>setTimeout(resolve,1800))]);
  if(key!==job){stream.getTracks().forEach(t=>t.stop());return}
  if(ac.state!=='running')throw Error('suspended');
  const src=ac.createMediaStreamSource(stream),analyser=ac.createAnalyser();
  const pitch=makePitch(ac.sampleRate,+$('sensitivity').value);
  analyser.fftSize=Math.min(32768,Math.max(2048,2**Math.ceil(Math.log2(pitch.size))));
  analyser.smoothingTimeConstant=.64;analyser.minDecibels=-92;analyser.maxDecibels=-14;
  src.connect(analyser);
  const recChunks=[];let rec=null;
  try{
   if(window.MediaRecorder){
    const type=['audio/webm;codecs=opus','audio/mp4','audio/webm'].find(x=>MediaRecorder.isTypeSupported(x));
    rec=new MediaRecorder(stream,type?{mimeType:type}:undefined);
    rec.ondataavailable=e=>{if(e.data?.size)recChunks.push(e.data)};
    rec.start(1000);
   }
  }catch{rec=null}
  live={stream,src,analyser,pitch,rec,recChunks,pcm:new Float32Array(analyser.fftSize),bins:new Uint8Array(128),frames:[],history:[],began:performance.now(),lastVoice:0,ticks:0};
  stream.getAudioTracks()[0].onended=()=>{if(key===job){endLive();notify('انقطع اتصال الميكروفون. يمكنك بدء استماع جديد.')}};
  setMode('listening','جارٍ الاستماع');report(null);
  $('liveNote').lastElementChild.textContent=rec?'ابدأ القراءة الآن. التسجيل والتحليل على جهازك فقط.':'ابدأ القراءة الآن. هذا المتصفح لا يتيح حفظ التسجيل.';
  live.loop=setInterval(tick,Math.round(hop*1000));startPaint();
 }catch(e){
  stream?.getTracks().forEach(t=>t.stop());if(key!==job)return;
  const denied=['NotAllowedError','SecurityError','PermissionDeniedError'].includes(e.name);
  const missing=['NotFoundError','DevicesNotFoundError'].includes(e.name);
  failure(denied?'إذن الميكروفون مطلوب':missing?'لا يوجد ميكروفون':'تعذّر تشغيل الميكروفون',denied?'اسمح بالميكروفون من إعدادات الموقع ثم أعد المحاولة. إذا كنت داخل المعاينة، افتح الصفحة في متصفح مستقل.':missing?'وصّل ميكروفونًا بجهازك أو اختر ملفًا صوتيًا لتحليله.':'تحقق من إعدادات الصوت وأغلق أي تطبيق يحتكر الميكروفون، أو اختر ملفًا صوتيًا.');
 }
}
$('start').onclick=$('center').onclick=begin;$('again').onclick=home;
$('choose').onclick=()=>$('file').click();
$('file').onchange=async e=>{
 const file=e.target.files[0];e.target.value='';if(!file||isActive())return;
 const key=prepare('loading','جارٍ التحليل');
 setHeadline('تحليل الملف الصوتي','أحلّل التسجيل…','أتتبّع نبرة الصوت وأقارن مسارها بأمثلة من ثمانية مقامات.');
 $('liveNote').lastElementChild.textContent='جارٍ فتح الملف على جهازك…';startPaint();
 try{
  if(file.size>64*1024*1024){failure('التسجيل كبير','اختر مقتطفًا أقصر بحجم يقلّ عن 64 ميغابايت.');return}
  const ac=audioContext(),data=await file.arrayBuffer();
  if(key!==job)return;
  const buf=await ac.decodeAudioData(data);
  if(key!==job)return;
  if(!buf.length)throw Error('empty');
  const rate=buf.sampleRate, channel=buf.getChannelData(0);
  let samples=channel;
  if(buf.numberOfChannels>1){
   const alt=buf.getChannelData(1);let a=0,b=0;
   for(let i=0;i<alt.length;i+=127){a+=channel[i]**2;b+=alt[i]**2}
   if(b>a)samples=alt;
  }
  const pitch=makePitch(rate,.0015),step=Math.round(rate*hop),frames=[];
  let i=0;
  while(i+pitch.size<=samples.length){
   const now=performance.now();
   do{frames.push(pitch.read(samples,i));i+=step}while(i+pitch.size<=samples.length&&performance.now()-now<21);
   if(key!==job)return;
   $('time').textContent=clock(i/rate);
   $('liveNote').lastElementChild.textContent='تحليل النغمات  '+Math.min(100,Math.round(100*i/samples.length))+'%';
   await new Promise(r=>setTimeout(r,0));
   if(key!==job)return;
  }
  lastFrames=frames;const result=detectPitch(frames,true);
  sessionTime=buf.duration;setAudio({buf,data:samples,rate},file.name,file);
  setMode('file','اكتمل التحليل');displayResult(result);
 }catch{if(key===job)failure('تعذّرت قراءة الملف','اختر تسجيلًا صوتيًا سليمًا بصيغة يدعمها متصفحك، مثل MP3 أو WAV.')}
};
function randomOrder(arr){
 for(let i=arr.length-1;i>0;i--){let k=Math.floor(Math.random()*(i+1));[arr[k],arr[i]]=[arr[i],arr[k]]}
 return arr;
}
// The detector's eight classes stay unchanged. The ninth entry is for practice only.
const lessons=[
 {title:'البياتي',ref:'bayati',maz:'maqam_albayat',pair:3,focus:1,
 intro:'ابدأ من نغمة مريحة، واصعد خطوتين متقاربتين. ثبّت الثالثة لحظة، ثم انزل عبر الثانية إلى البداية.',
 cue:'صوت الثانية يقع بين الثانية المنخفضة في الكرد والثانية الأعلى في النهاوند. جرّب سماع الثلاثة من قرار واحد.',
 path:'بياتي من القرار، ثم نهاوند أو راست من الرابعة.',task:'عند نهاية الجملة، هل تسمع العودة عبر الدرجة الثانية إلى القرار؟',pattern:'12324321'},
 {title:'الحجاز',ref:'hijaz',maz:'maqam_alhijaz',pair:5,focus:2,
 intro:'اقترب قليلًا من الثانية، ثم وسّع المسافة إلى الثالثة. بعد هذه القفزة تكفي خطوة صغيرة لبلوغ الرابعة.',
 cue:'كرّر الثانية ثم الثالثة وحدهما. إذا صارت القفزة ضيّقة، قارنها بالكرد ثم عد للحجاز.',
 path:'حجاز من القرار، ثم نهاوند أو راست من الرابعة.',task:'التقط المسافة الواسعة بين الثانية والثالثة، ثم انتبه إلى الخطوة الصغيرة التي تليها.',pattern:'123432321'},
 {title:'الراست',ref:'rast',maz:'maqam_alrist',pair:6,focus:2,
 intro:'استمع إلى الثالثة. لو قارنتها من القرار نفسه لوجدتها بين ثالثة النهاوند وثالثة العجم.',
 cue:'اصعد حتى الخامسة وتمهّل، ثم عُد عبر الثالثة. لا ترفعها إلى ارتفاع ثالثة العجم.',
 path:'راست من القرار، ثم راست أعلى أو نهاوند من الخامسة.',task:'ركّز على الثالثة في الصعود ثم في العودة. هل تتذكّرها عند الوقف؟',pattern:'123454321'},
 {title:'الصبا',ref:'saba',maz:'maqam-alsaba',pair:0,focus:3,
 intro:'ابدأ بأول ثلاث درجات من البياتي. اقترب بالرابعة من الثالثة، ثم ارجع إليها قبل النزول إلى القرار.',
 cue:'ردّد الثالثة والرابعة بالتناوب. المسافة في هذا المثال نصف طن تقريبًا، وتكبر في البياتي.',
 path:'صبا من القرار يتداخل مع حجاز من الثالثة. من السادسة قد تسمع عجمًا أو نكريزًا.',task:'انتبه إلى اقتراب الرابعة من الثالثة، وجرّب تمييز موضع العودة إلى القرار.',pattern:'123434321'},
 {title:'النهاوند',ref:'nahawand',maz:'maqam_alnahawnd',pair:6,focus:2,
 intro:'خذ خطوة واسعة من القرار إلى الثانية، ثم خطوة أصغر إلى الثالثة. استقرّ قليلًا على الخامسة وعُد.',
 cue:'تخيّل جملة العجم ثم اخفض الثالثة وحدها بنصف طن تقريبًا. قارن النتيجة بالراست أيضًا.',
 path:'نهاوند من القرار، ثم حجاز أو كرد من الخامسة.',task:'اتبع الصعود إلى الخامسة ثم حاول التقاط الثالثة في طريق النزول.',pattern:'123534321'},
 {title:'الكرد',ref:'kurd',maz:'maqam_alkard',pair:0,focus:1,
 intro:'اقترب من القرار بنصف طن تقريبًا، ثم وسّع الخطوتين التاليتين بالتساوي حتى الرابعة.',
 cue:'قارن الثانية بالبياتي. ابدأ من الصوت نفسه في المرتين واسمع كيف تنخفض الثانية هنا.',
 path:'كرد من القرار، ثم نهاوند من الرابعة.',task:'ركّز على الثانية القريبة من القرار عندما تنتهي الجملة.',pattern:'121234321'},
 {title:'العجم',ref:'ajam',maz:'maqam_aleujam',pair:4,focus:2,
 intro:'اصعد خطوتين واسعتين متساويتين تقريبًا. من الثالثة إلى الرابعة تصبح المسافة أقصر.',
 cue:'جرّب الثانية والثالثة ببطء، ثم بدّل إلى النهاوند. في العجم تبقى الثالثة أعلى.',
 path:'عجم من القرار، ثم عجم أعلى أو نهاوند من الخامسة.',task:'عند الصعود، لاحظ متى تضيق المسافة بين نغمتين متتاليتين.',pattern:'123453421'},
 {title:'السيكاه',ref:'sikah',maz:'maqam_alsayka',pair:0,focus:2,
 intro:'استمع إلى ثلاث نغمات فقط بدايةً. بعد خطوة تقارب ثلاثة أرباع الطن، تأتي خطوة أوسع إلى الثالثة.',
 cue:'ابدأ من الثالثة وانزل إلى الثانية ثم استقرّ على الأولى. كرّر حتى تشعر بوضوح بالدرجة التي ترجع إليها.',
 path:'سيكاه من القرار، ثم راست أعلى من الثالثة. وقد يلي ذلك راست من السادسة.',task:'تتبّع أول ثلاث درجات وابحث عن موضع الاستقرار بعد الصعود.',pattern:'1232321'},
 {title:'النكريز',ref:'nikriz',pair:4,focus:3,
 intro:'ابدأ كالنهاوند في الدرجات الثلاث الأولى. وسّع المسافة بين الثالثة والرابعة، ثم اقترب من الخامسة.',
 cue:'استمع إلى الثالثة فالرابعة فالخامسة. الرابعة أعلى من نظيرتها في النهاوند بنصف طن تقريبًا.',
 path:'نكريز من القرار، ثم نهاوند من الخامسة.',task:'ابحث عن اتّساع الخطوة بعد الثالثة ثم ضيق الخطوة قبل الخامسة.',pattern:'123454321'}
].map((m,i)=>({...m,id:i,notes:i===8?[0,200,300,600,700]:modes[i].degrees[0].slice(0,5)}));
const route=[0,3,5,1,4,6,2,7,8];
const ordinal=['الأولى','الثانية','الثالثة','الرابعة','الخامسة'];
const degreeName=['القرار','الثانية','الثالثة','الرابعة','الخامسة'];
const intervalName={50:'ربع طن',100:'نصف طن',150:'٣⁄٤ طن',200:'طن',250:'طن وربع',300:'طن ونصف'};
const families=['البياتي','الحجاز','الراست','مقامات مستقلّة','النهاوند','الكرد','العجم','السيكاه','النكريز'];
// Listening prompts are original exercises. Each reference opens the corresponding MaqamWorld page.
const extraModes=[
 [0,'بياتي شوري','bayati_shuri','اسمع البياتي أولًا، ثم تتبّع حجازًا من الرابعة. قارن الخامسة المنخفضة بخامسة البياتي.','أيّ جنس يأتي من الرابعة في البياتي شوري؟','الحجاز','الكرد','العجم'],
 [0,'الحسيني','husayni','راقب طول الوقفة على الخامسة وكيف يزول التوتّر بالرجوع إلى الرابعة. أعد هذه الحركة وحدها.','بعد التركيز على الخامسة في الحسيني، أين تستقرّ الحركة المميّزة؟','الرابعة','الثانية','السابعة'],
 [0,'المحيّر','bayati','استمع إلى البداية من الجواب المرتفع ثم تتبّع طريق العودة إلى قرار البياتي.','من أين يبدأ السير المميّز للمحيّر؟','الجواب','القرار المنخفض','الدرجة الثانية'],
 [1,'حجازكار','hijazkar','بعد الحجاز في البداية، تتبّع نكريز الرابعة ثم الحجازكار عند الجواب.','أيّ جنس يبدأ من الرابعة في حجازكار؟','النكريز','البياتي','الصبا'],
 [1,'شدّ عربان','hijazkar','اسم تاريخي لتصوير حجازكار على صول. انتبه إلى انتقال القرار مع بقاء العلاقات بين الدرجات.','أيّ قرار يقترن باسم شدّ عربان في هذا التصنيف؟','صول','لا','ري'],
 [1,'شاهناز','hijazkar','من تسميات حجازكار حين يُنقل إلى ري. قارن موضع القرار بتصويره على صول.','إلى أيّ درجة يُنقل حجازكار في تسمية شاهناز؟','ري','صول','لا'],
 [1,'سوزدل','hijazkar','تسمية تاريخية لحجازكار على لا. قارنها بشاهناز، وركّز على تغيّر طبقة البداية.','إلى أيّ درجة يُنقل حجازكار في تسمية سوزدل؟','لا','ري','صول'],
 [1,'زنجران','zanjaran','استمع إلى انعطاف الجملة نحو العجم من الرابعة بعد بداية الحجاز.','ما الجنس الذي يأتي من الرابعة في زنجران؟','العجم','الصبا','البياتي'],
 [2,'كردان','kirdan','تتبّع النزول من الجواب حتى قرار الراست. قارنه بالمحيّر الذي يعود إلى البياتي.','إلى قرار أيّ مقام تقودك جملة كردان النازلة؟','الراست','الكرد','البياتي'],
 [2,'سازكار','kirdan','قارن سيره بكردان. أنصت إلى ارتفاع الثانية في بعض الجمل بينما تبقى نقطة العودة هي نفسها.','أيّ درجة ترتفع أحيانًا في سازكار مقارنة بكردان؟','الثانية','الخامسة','السابعة'],
 [2,'سوزناك','suznak','ثبّت الراست في ذاكرتك، ثم انتبه إلى طابع الحجاز عند الانطلاق من الخامسة.','أيّ جنس تسمعه على الخامسة في سوزناك؟','الحجاز','البياتي','العجم'],
 [2,'نيروز','nairuz','تتبّع البياتي على خامسة الراست. قارنه بسوزناك الذي يبرز فيه الحجاز في الموضع ذاته.','ما الجنس الذي يميّز النيروز على الخامسة؟','البياتي','الحجاز','الصبا'],
 [2,'يكاه','nairuz','اسم قديم للنيروز على صول. جرّب تمييز ما يتغيّر عند نقل اللحن إلى طبقة أخرى.','يكاه هنا تسمية تاريخية لتصوير أي مقام؟','النيروز','الهزام','الحسيني'],
 [2,'دلنشين','dalanshin','ابدأ بالسماع من المنطقة العالية حيث صبا دلنشين، ثم تتبّع العودة نزولًا إلى الراست.','أيّ جنس يظهر في بداية دلنشين عند الجواب؟','صبا دلنشين','بياتي','كرد'],
 [2,'سوزدلارا','suzdalara','تتبّع النهاوند عند الخامسة. لاحظ كيف يهيّئ الجملة للعودة إلى الراست في المنطقة المنخفضة.','أيّ جنس على الخامسة يمهّد هنا للعودة إلى الراست؟','النهاوند','الحجاز','الصبا'],
 [2,'ماهور','mahur','استمع إلى العجم الأعلى بين الخامسة والجواب ثم عُد بأذنك إلى راست البداية.','ما الذي يعلو جنس الراست في ماهور؟','العجم الأعلى','الكرد','الصبا'],
 [7,'الهزام','huzam','توقّف عند ثالثة السيكاه في ذهنك. من هنا يبدأ الحجاز، ثم قد يظهر راست من السادسة.','من أيّ درجة يبدأ حجاز الهزام؟','الثالثة','الخامسة','السابعة'],
 [7,'راحة الأرواح','huzam','قارن سيره بالهزام. هذا اسم يُستعمل عند نقل الهزام إلى قرار آخر في المنطقة المنخفضة.','أيّ مقام يُشارك راحة الأرواح سيره؟','الهزام','المحيّر','اللامي'],
 [7,'عراق','iraq','بعد بداية السيكاه يظهر بياتي من الثالثة مكان الحجاز الذي تسمعه في الهزام.','أيّ جنس يبدأ على الدرجة الثالثة في مقام عراق؟','البياتي','الحجاز','الكرد'],
 [7,'أوج عراق','awj_iraq','ابدأ من الجواب، وتتبع النزول عبر الحجاز وصولًا إلى السيكاه عند القرار.','كيف يبدأ السير في أوج عراق؟','من الجواب نزولًا','من القرار صعودًا','بتكرار الثانية وحدها'],
 [7,'بسته نكار','bastanikar','اسمع السيكاه أولًا، ثم لاحظ بداية الصبا على الثالثة وتداخله مع الحجاز على الخامسة.','أيّ جنس يتلو السيكاه من الثالثة في بسته نكار؟','الصبا','الراست','البياتي'],
 [7,'المستعار','mustaar','ميّز جنس المستعار عند القرار ثم تتبّع النهاوند من الثالثة، والراست من السادسة.','أيّ جنس يلي المستعار من الثالثة؟','النهاوند','العجم','الصبا'],
 [6,'عجم عشيران','ajam_ushayran','استمع إلى موضعي الانتقال عند الثالثة والسادسة. ابحث عن الكرد أولًا ثم النهاوند.','ما درجتا الانتقال البارزتان في عجم عشيران؟','الثالثة والسادسة','الثانية والرابعة','الأولى والثانية'],
 [6,'شوق أفزا','shawq_afza','لاحظ ظهور الحجاز من خامسة العجم. انتبه أيضًا إلى انتقال صبا دلنشين حول الخامسة.','ماذا يعلو العجم على الخامسة في شوق أفزا؟','الحجاز','الكرد','السيكاه'],
 [5,'حجازكار كرد','hijazkar_kurd','تتبّع الحجازكار في المنطقة العالية أولًا ثم انزل إلى الكرد عند القرار.','ما جنس الأصل عند قرار حجازكار كرد؟','الكرد','الحجاز','العجم'],
 [8,'نو أثر','nawa_athar','بعد النكريز، أنصت إلى الحجازكار المرتكز حول الخامسة، وقارنه بنهاوند الخامسة في النكريز.','ما جنس البداية في نو أثر؟','النكريز','الراست','السيكاه'],
 [8,'أثر كرد','athar_kurd','قارنه بنو أثر والكرد معًا. انتبه إلى جنس أثر كرد عند القرار والحجازكار حول الخامسة.','أيّ مقامين يجتمع أثرهما في هذا السلم؟','نو أثر والكرد','الهزام والعجم','الراست والسيكاه'],
 [4,'فرحفزا','nahawand','تسمية قديمة للنهاوند على صول. تتبّع شكل الصعود والهبوط رغم تغيّر القرار.','أيّ مقام يُسمّى فرحفزا عند تصويره على صول؟','النهاوند','الراست','الحجاز'],
 [4,'نهاوند مرصّع','nahawand_murassaa','قارن الخامسة بالنهاوند المعتاد. ستجدها أخفض، ويتداخل هنا حجاز من الرابعة.','ما الدرجة التي تنخفض في نهاوند مرصّع؟','الخامسة','الثانية','الثالثة'],
 [4,'عشّاق مصري','ushaq_masri','ابدأ بدرجات النهاوند ثم أنصت إلى البياتي من الخامسة. قارنه بالكرد في الموضع نفسه.','أيّ جنس يلي النهاوند على الخامسة في عشّاق مصري؟','البياتي','الحجاز','النكريز'],
 [3,'جهاركاه','jiharkah','استمع إلى قرب بدايته من العجم، ثم تتبّع الراست الأعلى من الخامسة حتى الجواب.','أيّ جنس يأتي من الخامسة في جهاركاه؟','الراست الأعلى','الصبا','الحجاز'],
 [3,'سيكاه بلدي','sikah_baladi','قارن طابعه بالهزام والحجازكار. أبعاده دقيقة، لذلك اعتمد على المثال المسموع في المرجع.','أيّ مقامين يقاربهما طابع السيكاه البلدي؟','الهزام والحجازكار','الكرد والبياتي','الصبا والراست'],
 [3,'صبا زمزم','saba_zamzam','استمع إلى جنس صبا زمزم في البداية. انتبه إلى الحجاز المتداخل معه من الثالثة.','أين يبدأ الحجاز المتداخل مع صبا زمزم؟','الثالثة','الخامسة','السابعة'],
 [3,'اللامي','lami','أنصت إلى جنس اللامي حتى الرابعة. من هناك يظهر الكرد، فتتبّع عودته إلى القرار.','ما الجنس الذي يبدأ من الرابعة في اللامي؟','الكرد','الراست','العجم']
];
const mainQuestions=[
 ['ما أحد الأجناس التي يمكن أن تتبع البياتي من الرابعة؟','النهاوند','الصبا','الجهاركاه'],
 ['أين تقع القفزة الأوسع في أول أربع درجات من مثال الحجاز؟','بين الثانية والثالثة','بين الأولى والثانية','بين الثالثة والرابعة'],
 ['أين تقع ثالثة الراست في أمثلة التطبيق؟','بين ثالثة النهاوند وثالثة العجم','فوق ثالثة العجم','تحت ثالثة النهاوند'],
 ['أيّ درجة في بداية الصبا أخفض من نظيرتها في البياتي؟','الرابعة','الثانية','الأولى'],
 ['ما أحد خيارات الجنس من خامسة النهاوند؟','الكرد','الصبا','المستعار'],
 ['ما المسافة الأولى في تمرين الكرد؟','نصف طن','طن','طن ونصف'],
 ['كيف تبدو أول خطوتين في تمرين العجم؟','طن ثم طن','طن ثم نصف طن','نصف طن ثم طن'],
 ['على أيّ درجة يبدأ الجنس التالي بعد جنس السيكاه؟','الثالثة','الرابعة','الخامسة'],
 ['ما الدرجة الأعلى في النكريز مقارنة ببداية النهاوند؟','الرابعة','الثانية','الثالثة']
];
const atlas=lessons.map(l=>[l.id,l.title,l.ref,l.path+' '+l.task,...mainQuestions[l.id]]).concat(extraModes);


let schoolTrack=null;
function stopSchool(){
 const s=schoolTrack;schoolTrack=null;
 if(!s)return;
 cancelAnimationFrame(s.tick);
 if(s.source){s.source.onended=null;try{s.source.stop();s.source.disconnect()}catch{}}
 if(s.btn){s.btn.classList.remove('sounding');s.btn.removeAttribute('aria-pressed');if(s.btn.querySelector('use'))icon(s.btn,'play')}
 all('.isNote').forEach(b=>b.classList.remove('isNote'));
 if(s.cancel)s.cancel();
}
function cutAudio(){stopSchool();stopPlayback(true)}
const MW='https://www.maqamworld.com/ar/maqam/';
const refLink=ref=>MW+ref+'.php';
const storeKey='maqam.learn.4';
const label=i=>lessons[i].title;
const doneSymbol='<span class="okDot" aria-label="اكتمل">تم</span>';
const inRange=i=>Number.isInteger(i)&&i>=0&&i<lessons.length;
function blankProgress(){return {v:4,id:0,steps:Array(9).fill(0),cards:[],logs:[]}}
function validProgress(o){
 if(!o||o.v!==4||!inRange(o.id)||!Array.isArray(o.steps)||o.steps.length!==9||!o.steps.every(n=>Number.isInteger(n)&&n>=0&&n<=7)||!Array.isArray(o.cards)||!o.cards.every(n=>Number.isInteger(n)&&n>=0&&n<atlas.length)||!Array.isArray(o.logs)||!o.logs.every(r=>Array.isArray(r)&&r.length===2&&r.every(inRange)))throw Error('progress');
 return {v:4,id:o.id,steps:o.steps.slice(),cards:[...new Set(o.cards)],logs:o.logs.slice(-200)};
}
let record=blankProgress(),persist=true;
try{const t=localStorage.getItem(storeKey);if(t)record=validProgress(JSON.parse(t))}catch{persist=false}
function save(){try{localStorage.setItem(storeKey,JSON.stringify(record));persist=true}catch{persist=false}}
const sumStages=()=>record.steps.reduce((v,s)=>v+(s&1)+((s>>1)&1)+(s>>2),0);
const optionsFor=(except=-1)=>route.filter(i=>i!==except).map(i=>'<option value="'+i+'">'+label(i)+'</option>').join('');
let chosen=record.id,stage=0,other=lessons[chosen].pair;
function finishBit(bit){
 record.steps[chosen]|=bit;save();drawPath(false);
}
function drawPath(center=true){
 $('pathSummary').textContent=sumStages()+' من 27 خطوة تدريبية';
 $('journey').firstElementChild.style.width=(100*sumStages()/27)+'%';
 $('lessonList').innerHTML=route.map((i,k)=>'<button data-lesson="'+i+'" '+(i===chosen?'aria-current="step"':'')+'><i>'+String(k+1).padStart(2,'0')+'</i><b>'+label(i)+'</b><span>'+(record.steps[i]===7?doneSymbol:[1,2,4].map(b=>'<em class="'+((record.steps[i]&b)?'checked':'')+'"></em>').join(''))+'</span></button>').join('');
 all('[data-lesson]').forEach(b=>b.onclick=()=>loadLesson(+b.dataset.lesson));
 all('[data-stage]').forEach(b=>{const n=+b.dataset.stage;b.setAttribute('aria-pressed',String(stage===n));b.classList.toggle('passed',!!(record.steps[chosen]&(1<<n)))});
 if(center&&tab==='learn'&&matchMedia('(max-width:820px)').matches)$('lessonList').querySelector('[aria-current]')?.scrollIntoView({block:'nearest',inline:'center'});
}
function synth(notes,base=175,beat=.415){
 const rate=24000,frames=Math.round(rate*beat),data=new Float32Array(frames*notes.length);
 for(let j=0;j<notes.length;j++){
  if(notes[j]===null)continue;
  const f=base*2**(notes[j]/1200);
  for(let k=0;k<frames;k++){
   const t=k/rate,phase=2*Math.PI*f*t;
   const env=Math.min(1,k/(rate*.03),(frames-k-1)/(rate*.08))*.23*(1-.26*k/frames);
   data[frames*j+k]=env*(Math.sin(phase)+.29*Math.sin(2*phase)+.09*Math.sin(3*phase)+.06*Math.sin(4*phase));
  }
 }
 return {data,rate,beat:frames/rate};
}
async function sound(btn,notes,{base=+$('pitchSelect').value,beat=+$('pace').value,mark,finish,cancel,frame}={}){
 const same=schoolTrack?.btn===btn;
 cutAudio();
 if(same){if(cancel)cancel();return}
 const s={btn,cancel};schoolTrack=s;
 try{
  const ac=audioContext();await ac.resume();if(s!==schoolTrack)return;
  const clipData=synth(notes,base,beat),buf=ac.createBuffer(1,clipData.data.length,clipData.rate);buf.copyToChannel(clipData.data,0);
  const node=ac.createBufferSource();node.buffer=buf;node.connect(ac.destination);
  s.source=node;
  btn.classList.add('sounding');btn.setAttribute('aria-pressed','true');if(btn.querySelector('use'))icon(btn,'stop');
  node.onended=()=>{if(s!==schoolTrack)return;s.cancel=null;stopSchool();if(finish)finish()};
  const from=ac.currentTime;
  node.start();let was=-1;
  const paintNote=()=>{
   if(s!==schoolTrack)return;
   const n=Math.floor((ac.currentTime-from)/clipData.beat);if(n>=0&&n<notes.length)frame?.((ac.currentTime-from)/clipData.beat);
   if(n!==was&&n<notes.length){was=n;mark?.(n)}
   s.tick=requestAnimationFrame(paintNote);
  };
  if(mark||frame)paintNote();
 }catch{if(schoolTrack===s){stopSchool();audioError()}}
}
const degrees=digits=>Array.from(digits,n=>+n-1);
const asNotes=(id,seq)=>seq.map(k=>lessons[id].notes[k]);
function playSteps(btn,seq){
 const pitches=asNotes(chosen,seq);
 sound(btn,pitches,{mark:n=>all('[data-note]').forEach(b=>b.classList.toggle('isNote',+b.dataset.note===seq[n])),finish:()=>{if(seq.length>=5)finishBit(1)}});
}
function compareText(i,j){
 const a=lessons[i].notes,b=lessons[j].notes;
 const parts=[];
 for(let k=1;k<5;k++){
  const diff=a[k]-b[k];
  if(diff)parts.push('الدرجة '+ordinal[k]+' في '+label(i)+(diff>0?' أعلى':' أخفض')+' من نظيرتها في '+label(j)+' بمقدار '+(intervalName[Math.abs(diff)]||Math.abs(diff)+' سنت')+' تقريبًا');
 }
 return parts.join('. ')+'.';
}
function curve(notes,color,labels=false){
 const coords=notes.map((v,k)=>[27+k*99,126-v*.136]);
 return '<polyline points="'+coords.map(c=>c.join(',')).join(' ')+'" stroke="'+color+'" fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'+coords.map(([x,y],k)=>'<circle cx="'+x+'" cy="'+y+'" r="5.5" fill="white" stroke="'+color+'" stroke-width="3"/>'+(labels?'<text x="'+x+'" y="155" fill="#425463" text-anchor="middle" font-size="15">'+(k+1)+'</text>':'')).join('');
}
function drawCompare(){
 $('rival').innerHTML=optionsFor(chosen);$('rival').value=other;
 $('contrastPlot').innerHTML='<svg aria-label="درجات '+label(chosen)+' ودرجات '+label(other)+' في مسارين منفصلين" viewBox="0 0 450 165">'+curve(lessons[chosen].notes,'#56728a',true)+curve(lessons[other].notes,'#65849f')+'</svg>';
 $('exampleA').querySelector('span').textContent=label(chosen);$('exampleB').querySelector('span').textContent=label(other);
 $('difference').textContent=compareText(chosen,other);
}
let heardPair=new Set();
function playContrast(ids,btn){
 const seq=degrees('123454321'),notes=[];
 ids.forEach((id,i)=>{if(i)notes.push(null);notes.push(...asNotes(id,seq))});
 sound(btn,notes,{finish:()=>{ids.forEach(id=>heardPair.add(id));if(heardPair.size===2)finishBit(2)}});
}
function loadLesson(id,part=0){
 cutAudio();cancelVoice();
 chosen=id;record.id=id;save();other=lessons[id].pair;heardPair.clear();
 const l=lessons[id];
 $('lessonTag').textContent='الدرس '+(route.indexOf(id)+1)+' من 9'+(id===8?' · للتدريب فقط':'');
 $('lessonTitle').textContent='مقام '+l.title;
 $('lessonIntro').textContent=l.intro;
 $('steps').innerHTML=l.notes.map((v,k)=>'<button data-note="'+k+'" aria-label="سماع '+degreeName[k]+'" class="'+(k===l.focus?'focusNote':'')+'" style="--rise:'+(v/10)+'px"><span>'+(k+1)+'</span><i></i><b>'+degreeName[k]+'</b></button>').join('');
 $('intervals').innerHTML=l.notes.slice(1).map((v,k)=>'<span dir="rtl">'+intervalName[v-l.notes[k]]+'</span>').join('');
 all('[data-note]').forEach(b=>b.onclick=()=>playSteps(b,[+b.dataset.note]));
 $('listenTip').textContent=l.cue;$('lessonPath').textContent=l.path;$('studyLink').href=refLink(l.ref);
 $('quranExample').hidden=!l.maz;
 $('recitersLink').href=l.maz?'https://mazameer.com/sound/'+l.maz+'/':refLink(l.ref);
 $('listeningTask').textContent=l.task;
 window.examples27?.lesson?.(id);window.referenceGuide?.lesson?.(id);
 $('practiceTask').textContent=l.task+' جرّب بعدها جملة قصيرة بصوتك من دون المثال.';
 $('listenBox').querySelector('details').open=false;
 drawCompare();showStage(part);drawPath();
}
function showStage(n){
 cutAudio();cancelVoice();stage=n;
 ['listenBox','compareBox','repeatBox'].forEach((id,k)=>$(id).hidden=k!==n);
 $('previous').disabled=n===0&&route.indexOf(chosen)===0;
 $('forward').textContent=n===0?'قارن المقامين':n===1?'جرّب بصوتك':chosen===8?'راجع تقدّمك':'الدرس التالي · '+label(route[route.indexOf(chosen)+1]);
 if(n===2)resetCoach();
 drawPath(false);
}
function rise(){if(window.scrollTo)window.scrollTo({top:0,behavior:'instant'})}
function primaryPage19(page){return ({ladder:'learn',training:'learn',guide:'learn',listen8:'studio',coach8:'studio'})[page]||page}
function switchTo(page){bottom9(page);window.referenceGuide?.stop?.();
 if(tab==='textPractice25'&&page!=='textPractice25')window.textReciter25?.stop();
 if(tab==='examples27'&&page!=='examples27')window.examples27?.stop?.();
 if(tab==='listen8')studio5.radio8.stop();if(tab==='detect')judge8.stop();
 if(document.body.classList.contains('stage7'))stage7(false);if(page==='hub7')dashboard7();
 if(tab==='training')studio5.stopBank6();
 if(tab==='ladder')ladder6.stop();if(tab==='studio')studio5.exitFull10();
 if(tab==='studio')studio5.halt();
 cutAudio();cancelVoice();if(isActive())endLive();notify('');
 $(tab).hidden=true;tab=page;$(page).hidden=false;
 all('header nav [data-page]').forEach(b=>{if(b.dataset.page===primaryPage19(page))b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
 if(page==='texts23')window.texts23?.browse?.();
 if(page==='examples27')window.examples27?.enter?.();
 if(page==='studio')studio5.enter();
 if(page==='listen8')studio5.radio8.enter();if(page==='coach8')coach8();
 if(page==='ladder')ladder6.draw();
 if(page==='guide')drawAtlas();
 if(page==='learn'){drawPath();if(stage===2)resetCoach()}
 if(page==='training'&&!quiz)startRound();
 if(page==='detect'){drawTrack(held);drawDial();drawPitch(lastFrames);updateLink()}
 rise();
}
function updateLink(){
 const known=analysis?.out?.[0]?.id;
 $('toLesson').hidden=isActive()||known==null;
 $('toLesson').querySelector('span').textContent=known!=null?'تعلّم مقام '+label(known):'تدرّب على '+label(chosen);
}
$('toLesson').onclick=()=>{const k=analysis?.out?.[0]?.id??chosen;switchTo('learn');loadLesson(k)};
$('hearPhrase').onclick=()=>playSteps($('hearPhrase'),degrees(lessons[chosen].pattern));
$('hearScale').onclick=()=>playSteps($('hearScale'),degrees('123454321'));
$('pitchSelect').onchange=$('pace').onchange=stopSchool;
$('rival').onchange=()=>{cutAudio();heardPair.clear();other=+$('rival').value;drawCompare()};
$('exampleA').onclick=()=>playContrast([chosen],$('exampleA'));
$('exampleB').onclick=()=>playContrast([other],$('exampleB'));
$('both').onclick=()=>playContrast([chosen,other],$('both'));
$('pairTest').onclick=()=>{setPair(chosen,other);switchTo('training')};
$('basicsBtn').onclick=()=>{cutAudio();cancelVoice();$('quickStart').showModal()};
$('previous').onclick=()=>{if(stage>0)showStage(stage-1);else loadLesson(route[route.indexOf(chosen)-1]);rise()};
$('forward').onclick=()=>{if(stage<2)showStage(stage+1);else if(chosen!==8)loadLesson(route[route.indexOf(chosen)+1]);else{openStats();return}rise()};
$('freePractice').onclick=()=>switchTo('detect');
all('[data-stage]').forEach(b=>b.onclick=()=>showStage(+b.dataset.stage));
all('[data-page]').forEach(b=>b.onclick=()=>{if(b.dataset.page!==tab)switchTo(b.dataset.page);else bottom9(tab)});

// A guided exercise in relative pitch. No classification or stored audio.
let coach=null;
const voiceSeq=()=>degrees(chosen===7?'12321':chosen===8?'123454321':'1234321');
function stillWindow(list){
 if(list.length<11)return null;
 const a=list.slice(-11).sort((a,b)=>a-b);
 return a[9]-a[1]<42?a[5]:null;
}
function trackStep(v,cents){
 if(!Number.isFinite(cents)){v.recent.length=0;return {quiet:true}}
 v.recent.push(cents);
 if(v.recent.length>11)v.recent.shift();
 const med=stillWindow(v.recent);
 const target=v.base===null?null:v.base+v.wanted[v.pos];
 const error=target===null?null:(med??cents)-target;
 if(med===null||Math.abs(error)>34)return {error,stable:med!==null};
 if(v.base===null)v.base=med;
 v.pos++;v.recent.length=0;
 return {move:true,done:v.pos===v.wanted.length};
}
function changeCoachButton(busy=false,label='ابدأ التمرين'){
 icon($('coachMic'),busy?'stop':'mic');
 $('coachMic').querySelector('span').textContent=busy?'إيقاف التمرين':label;
 $('demoVoice').querySelector('span').textContent=busy?'اسمع الهدف':'اسمع التمرين';
 $('demoVoice').disabled=!!busy&&coach?.base==null;
}
function coachPos(n){ladder6.lessonTick9(n);
 const seq=voiceSeq();
 $('goalStep').textContent=n===seq.length?'اكتمل التمرين':n===0?'ثبّت نغمة البداية':'انتقل إلى '+degreeName[seq[n]];
 $('goalNo').textContent=Math.min(n+1,seq.length)+' / '+seq.length;
 $('vSteps').innerHTML=seq.map((v,i)=>'<span class="'+(i<n?'hit':i===n?'aim':'')+'">'+(v+1)+'</span>').join('');
 $('needle').hidden=true;
 $('holdBar').firstElementChild.style.width=(100*n/seq.length)+'%';
}
function coachMessage(title,info){
 if($('coachCue').textContent!==title)$('coachCue').textContent=title;
 if($('coachInfo').textContent!==info)$('coachInfo').textContent=info;
}
function resetCoach(){
 changeCoachButton();coachPos(0);coachMessage('جاهز للتمرين','ستُقاس المسافات من نغمة بدايتك. اقرأ الأرقام من اليسار إلى اليمين.');
}
function cancelVoice(message='',detail=''){
 if(!coach)return;
 const v=coach;coach=null;
 if(v.timer!=null)clearInterval(v.timer);
 v.stream?.getTracks().forEach(t=>{t.onended=null;t.stop()});
 try{v.src?.disconnect();v.analyser?.disconnect()}catch{}
 stopSchool();changeCoachButton(false,'أعد التمرين');
 $('needle').hidden=true;
 if(message)coachMessage(message,detail);
 else if(stage===2)resetCoach();
}
function playVocal(){
 const btn=$('demoVoice'),v=coach;
 if(!v){sound(btn,asNotes(chosen,voiceSeq()),{beat:.68,frame:t=>ladder6.lessonTick9(Math.floor(t),null,t%1),finish:()=>ladder6.lessonTick9(0),cancel:()=>ladder6.lessonTick9(0)});return}
 if(v.base===null)return;
 const release=()=>{if(coach===v){v.mutedUntil=performance.now()+470;v.recent.length=0}};
 if(schoolTrack){stopSchool();return}
 v.mutedUntil=Infinity;v.recent.length=0;
 coachMessage('استمع الآن','تتوقف المقارنة مؤقتًا حتى تنتهي النغمة.');
 sound(btn,[v.wanted[v.pos]],{base:asHz(v.base),beat:.95,finish:release,cancel:release});
}
function voiceTick(v){
 if(coach!==v)return;
 const now=performance.now();
 if(now-v.last>45000||now-v.start>180000){cancelVoice('توقّف التمرين','جرّب نغمة بداية مريحة في مكان هادئ.');return}
 if(now<v.mutedUntil)return;
 v.analyser.getFloatTimeDomainData(v.pcm);
 const p=v.pitch.read(v.pcm,v.pcm.length-v.pitch.size);
 const result=trackStep(v,p?.cents);ladder6.lessonTick9(v.pos,result.error,v.recent.length/11);
 if(result.quiet){
  if(now-v.signal>390){
   $('needle').hidden=true;
   coachMessage(v.pos?'بانتظار نغمتك':'ابدأ بهمهمة ثابتة',v.pos?'يمكنك سماع الهدف ثم ترديده بهدوء.':'اختر نغمة مريحة وأبقِها ثابتة قليلًا.');
  }return;
 }
 v.signal=now;
 if(result.move){
  v.last=now;v.mutedUntil=now+175;
  coachPos(v.pos);
  if(result.done){
   finishBit(4);cancelVoice('أتممت الدرجات بالترتيب','حافظت على كل نغمة ضمن هامش التمرين. جرّب ترديدها من الذاكرة.');return;
  }
  changeCoachButton(true);
  const diff=v.wanted[v.pos]-v.wanted[v.pos-1];
  coachMessage(diff>0?'اصعد إلى النغمة التالية':'انزل إلى النغمة التالية','المسافة المطلوبة '+intervalName[Math.abs(diff)]+' تقريبًا. اضغط «اسمع الهدف» للمساعدة.');
  return;
 }
 if(result.error==null){
  coachMessage('ثبّت نغمة البداية','قِس المسافة من صوتك الطبيعي، بأيّ طبقة مريحة.');return;
 }
 const err=result.error,off=Math.abs(err);
 $('needle').hidden=false;$('needle').style.left=clip(50+err/4,2,98)+'%';
 const msg=off<=34?'ثبّت النغمة هنا':err>0?'اخفض النغمة'+(off<88?' قليلًا':''):'ارفع النغمة'+(off<88?' قليلًا':'');
 if(++v.step%3===0)coachMessage(msg,'الهدف '+Math.round(asHz(v.base+v.wanted[v.pos]))+' هرتز · صوتك '+Math.round(p.hz)+' هرتز');
}
async function startVoice(){
 if(coach){cancelVoice('توقّف التمرين','ابدأ من جديد متى شئت.');return}
 cutAudio();resetCoach();
 const v={wanted:asNotes(chosen,voiceSeq()),pos:0,recent:[],base:null,mutedUntil:0,step:0};
 coach=v;changeCoachButton(true);coachMessage('بانتظار الميكروفون','اسمح للمتصفّح باستخدامه لبدء تمرين الترديد.');
 if(!navigator.mediaDevices?.getUserMedia||!window.isSecureContext){
  cancelVoice('الميكروفون غير متاح','افتح الملف في متصفّح مستقل، أو تابع التدريب بالسماع.');return
 }
 try{
  const ac=audioContext(),playingNow=ac.resume().catch(()=>{});
  const stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:{ideal:1},noiseSuppression:false,echoCancellation:false,autoGainControl:false},video:false});
  if(coach!==v){stream.getTracks().forEach(t=>t.stop());return}
  v.stream=stream;await Promise.race([playingNow,new Promise(resolve=>setTimeout(resolve,1800))]);
  if(coach!==v)return;
  if(ac.state!=='running')throw Error('suspended');
  v.pitch=makePitch(ac.sampleRate,+$('sensitivity').value);
  v.src=ac.createMediaStreamSource(stream);
  v.analyser=ac.createAnalyser();v.analyser.fftSize=Math.max(2048,2**Math.ceil(Math.log2(v.pitch.size)));
  v.src.connect(v.analyser);v.pcm=new Float32Array(v.analyser.fftSize);
  v.start=v.last=v.signal=performance.now();
  stream.getAudioTracks()[0].onended=()=>{if(v===coach)cancelVoice('انقطع الميكروفون','يمكنك إعادة التمرين.')};
  coachMessage('ابدأ بهمهمة ثابتة','اختر طبقة مريحة وابدأ منها.');
  v.timer=setInterval(()=>voiceTick(v),32);
 }catch(e){
  if(coach!==v)return;
  cancelVoice(e.name==='NotAllowedError'?'إذن الميكروفون مطلوب':'تعذّر بدء الميكروفون','تحقّق من الإذن في متصفّح مستقل. يمكنك التدرّب بالسماع أيضًا.');
 }
}
$('coachMic').onclick=startVoice;$('demoVoice').onclick=playVocal;

function mistakes(){
 const scores=new Map();
 for(const [answer,guess] of record.logs){
  if(answer===guess){for(const [k,n] of scores)if(k.split(',').includes(''+answer))scores.set(k,Math.max(0,n-1))}
  else{
   const key=[answer,guess].sort().join(',');
   scores.set(key,(scores.get(key)||0)+2);
  }
 }
 return Array.from(scores).filter(([,score])=>score>0).sort((a,b)=>b[1]-a[1]).map(([key])=>key.split(',').map(Number));
}
function setPair(a,b){
 $('earKind').value='duo';$('earA').value=a;$('earB').value=b;startRound();
}
function startRound(){
 cutAudio();
 const type=$('earKind').value;
 $('earPair').hidden=type!=='duo';
 const pairs=mistakes();
 $('earGame').hidden=false;$('recap').hidden=true;
 quiz={type,pairs,history:[],good:0,total:0};
 if(type==='weak'&&!pairs.length){
  $('earGame').hidden=true;$('recap').hidden=false;
  $('recap').innerHTML='<h2>ما عندك أخطاء بانتظار المراجعة</h2><p>جرّب جولة بأربعة خيارات. سنجمع المقامات التي تخلط بينها لنتدرّب عليها معًا.</p><button class="solid" id="tryFour">ابدأ جولة</button>';
  $('tryFour').onclick=()=>{$('earKind').value='all';startRound()};return;
 }
 askEar();
}
function earStatus(){
 $('points').textContent='إجابات صحيحة '+quiz.good+' من '+quiz.total;
 $('earMarks').innerHTML=Array.from({length:5},(_,i)=>'<i class="'+(i<quiz.total?(quiz.history[i][0]===quiz.history[i][1]?'good':'miss'):i===quiz.total?'here':'')+'"></i>').join('');
}
function askEar(){
 cutAudio();earStatus();
 let opt;
 if(quiz.type==='duo')opt=[+$('earA').value,+$('earB').value];
 else if(quiz.type==='weak')opt=quiz.pairs[quiz.total%quiz.pairs.length].slice();
 else opt=randomOrder(route.slice()).slice(0,4);
 opt=randomOrder(opt);const pool=randomOrder(opt.slice());
 let truth=pool[0];
 if(quiz.total>=2&&quiz.history.slice(-2).every(r=>r[0]===truth))truth=pool[1];
 const seq=degrees(['123454321','1234323454321','12354321','12345432321'][Math.floor(Math.random()*4)]);
 const base=[132,147,165,185,196][Math.floor(Math.random()*5)];
 Object.assign(quiz,{answer:truth,seq,base,heard:false,finished:false});
 $('question').querySelector('span').textContent='استمع إلى الجملة';
 $('challengeNote').textContent='السؤال '+(quiz.total+1)+' من 5 · اختر بعد سماع الجملة كاملة.';
 $('answers').replaceChildren();$('listenAgain').hidden=true;$('feedback').textContent='';$('next').hidden=true;
 for(const id of opt){
  const b=document.createElement('button');b.disabled=true;b.dataset.id=id;b.textContent=label(id);b.onclick=()=>answerEar(id);$('answers').append(b);
 }
}
function listenEar(){
 const turn=quiz;
 sound($('question'),asNotes(turn.answer,turn.seq),{base:turn.base,beat:.355,finish:()=>{
  if(quiz!==turn)return;
  turn.heard=true;$('question').querySelector('span').textContent='استمع من جديد';
  if(!turn.finished){
   for(const b of $('answers').children)b.disabled=false;
   $('challengeNote').textContent='اختر المقام، أو اسمع المثال مرة ثانية.';
  }
 }});
}
function answerEar(id){
 if(!quiz.heard||quiz.finished)return;
 cutAudio();quiz.finished=true;const answer=quiz.answer;
 const ok=id===answer;if(ok)quiz.good++;quiz.total++;
 quiz.history.push([answer,id]);log6.log('ear',ok?1:0);record.logs.push([answer,id]);record.logs=record.logs.slice(-200);save();earStatus();
 const opts=[...$('answers').children];
 for(const opt of opts){
  opt.disabled=true;const i=+opt.dataset.id;
  if(i===answer){opt.classList.add('correct');opt.textContent='تم '+label(i)}
  else if(i===id){opt.classList.add('wrong');opt.textContent='× '+label(i)}
 }
 const alt=ok?+opts.find(b=>+b.dataset.id!==answer).dataset.id:id;
 $('feedback').textContent=(ok?'صحيح، هذا مثال '+label(answer)+'. ':'سمعتَ مثال '+label(answer)+'. ')+compareText(answer,alt);
 $('listenAgain').hidden=false;$('challengeNote').textContent='قارن الدرجات من طبقة البداية نفسها.';
 for(const [btn,k] of [[$('correctTone'),answer],[$('wrongTone'),alt]]){
  btn.querySelector('span').textContent=label(k);
  btn.onclick=()=>sound(btn,asNotes(k,quiz.seq),{base:quiz.base,beat:.46});
 }
 $('goLesson').textContent='راجع درس '+label(answer);$('goLesson').onclick=()=>{switchTo('learn');loadLesson(answer,1);other=alt;drawCompare()};
 $('next').hidden=false;$('next').textContent=quiz.total===5?'نتيجة الجولة':'السؤال التالي';
}
function recap(){
 cutAudio();$('earGame').hidden=true;$('recap').hidden=false;
 const errors=quiz.history.filter(r=>r[0]!==r[1]);
 $('recap').innerHTML='<h2>أصبت في '+quiz.good+' من 5</h2><p>'+(errors.length?'أعد سماع الفرق في كل سؤال أخطأت فيه.':'أجبت عن الجولة كاملة بشكل صحيح. جرّب مقامات أخرى الآن.')+'</p>'+
 errors.map(([a,b],i)=>'<button class="errorLink" data-review="'+i+'"><span>سمعت '+label(a)+' واخترت '+label(b)+'</span><b>قارن</b></button>').join('')+
 '<button id="replaySet" class="solid">'+(errors.length?'تدرّب على الأخطاء':'جولة جديدة')+'</button>';
 all('[data-review]').forEach(b=>b.onclick=()=>{const [a,c]=errors[+b.dataset.review];switchTo('learn');loadLesson(a,1);other=c;drawCompare()});
 $('replaySet').onclick=()=>{if(errors.length){$('earKind').value='weak';quiz.pairs=errors;quiz.type='weak';quiz.total=0;quiz.good=0;quiz.history=[];$('earGame').hidden=false;$('earPair').hidden=true;$('recap').hidden=true;askEar()}else startRound()};
}
$('earA').innerHTML=$('earB').innerHTML=optionsFor();$('earA').value=0;$('earB').value=3;
for(const key of ['earA','earB'])$(key).onchange=()=>{
 const a=+$(key).value,other=$(key==='earA'?'earB':'earA');
 if(+other.value===a)other.value=lessons[a].pair;
 startRound();
};
$('earKind').onchange=$('restart').onclick=startRound;$('question').onclick=listenEar;
$('next').onclick=()=>quiz.total===5?recap():askEar();

// Small, explicitly scoped listening exercises. They are not recordings or detector labels.
const motifs=[
 ['بياتي شوري','ركّز على الخامسة بعد الرابعة، ثم اسمع اتّساع القفزة إلى السادسة.',[0,150,300,500,600,900,1000,900,600,500,300,150,0]],
 ['الحسيني','كرّرنا الخامسة في مثال بياتي ثم عدنا إلى الرابعة.',[0,150,300,500,700,700,700,500,500,300,150,0]],
 ['المحيّر','مثال للنزول من جواب البياتي إلى القرار.',[1200,1050,850,700,500,700,500,300,150,0]],
 ['حجازكار','تدرّج يربط الحجاز في الأسفل بالنكريز من الرابعة.',[0,100,400,500,700,800,1100,1200,1100,800,700,500,400,100,0],130.81],
 ['شدّ عربان','استمع إلى تمرين حجازكار من صول. هذا تمرين على نقل الطبقة.',[0,100,400,500,700,800,1100,1200,1100,800,700,500,400,100,0],196],
 ['شاهناز','استمع إلى تمرين حجازكار من ري. قارنه بمثال شدّ عربان.',[0,100,400,500,700,800,1100,1200,1100,800,700,500,400,100,0],146.83],
 ['سوزدل','استمع إلى تمرين حجازكار من لا. تغيّرت طبقة البداية وبقيت الفواصل.',[0,100,400,500,700,800,1100,1200,1100,800,700,500,400,100,0],220],
 ['زنجران','من الرابعة تبدأ خطوتان واسعتان متتاليتان من العجم.',[0,100,400,500,700,900,1000,900,700,500,400,100,0]],
 ['كردان','ابدأ بالجواب وتابع نزول الراست حتى القرار.',[1200,1050,900,700,500,350,200,0]],
 ['سازكار','للمقارنة، اسمع نزول كردان أولًا. تتبّع ارتفاع الثانية في أمثلة سازكار بالمرجع.',[1200,1050,900,700,500,350,200,0]],
 ['سوزناك','استمع إلى قفزة الحجاز بعد الوصول إلى الخامسة.',[0,200,350,500,700,800,1100,1200,1100,800,700,500,350,200,0]],
 ['نيروز','اسمع البياتي من الخامسة بعد درجات الراست الأولى.',[0,200,350,500,700,850,1000,1200,1000,850,700,500,350,200,0],130.81],
 ['يكاه','جرّب جملة النيروز نفسها من صول.',[0,200,350,500,700,850,1000,1200,1000,850,700,500,350,200,0],196],
 ['دلنشين','تدرّب على جزء العودة فقط، من جواب الراست حتى القرار. اسمع الافتتاح من المرجع.',[1200,1050,900,700,900,700,500,350,200,0]],
 ['سوزدلارا','تدرّب على العودة من نهاوند الخامسة إلى قرار الراست.',[700,900,1000,1200,1000,900,700,500,350,200,0]],
 ['ماهور','اسمع شكل العجم الأعلى من الخامسة إلى الجواب ثم عودة الراست.',[0,200,350,500,700,900,1100,1200,1100,900,700,500,350,200,0]],
 ['الهزام','بعد ثلاث درجات سيكاه، اسمع الحجاز من الثالثة.',[0,150,350,450,750,850,750,450,350,150,0],161.74],
 ['راحة الأرواح','استمع إلى تمرين الهزام من طبقة أخفض.',[0,150,350,450,750,850,750,450,350,150,0],119.96],
 ['عراق','هذه المرة اسمع البياتي فوق الثالثة بعد بداية السيكاه.',[0,150,350,500,650,850,650,500,350,150,0]],
 ['أوج عراق','ركّز على اتجاه النزول من الجواب عبر الحجاز إلى قرار السيكاه.',[1200,1050,850,750,450,350,150,0]],
 ['بسته نكار','إليك موضع اتصال بداية السيكاه بالصبا على الثالثة.',[0,150,350,500,650,750,650,500,350,150,0]],
 ['المستعار','اعزل جنس النهاوند وحده لتتذكّر الجزء الذي يبدأ من الثالثة. اسمع جنس المستعار في المرجع.',[0,200,300,500,700,500,300,200,0]],
 ['عجم عشيران','توقّف مع التكرار عند الثالثة ثم السادسة.',[0,200,400,400,500,700,900,900,700,500,400,200,0]],
 ['شوق أفزا','جرّب الانتقال من العجم إلى الحجاز على الخامسة.',[0,200,400,500,700,800,1100,1200,1100,800,700,500,400,200,0]],
 ['حجازكار كرد','تدرّب على عودة الكرد وحدها، ثم اسمع مطلع الحجازكار في المرجع.',[700,500,300,100,300,100,0]],
 ['نو أثر','ميّز جنس النكريز في بداية السلم. اسمع الجزء الأعلى في المرجع.',[0,200,300,600,700,600,300,200,0]],
 ['أثر كرد','للمقارنة، استمع إلى بداية الكرد ثم بداية النكريز. راجع تركيب أثر كرد في المرجع.',[0,100,300,500,700,null,0,200,300,600,700]],
 ['فرحفزا','تدرّب على درجات النهاوند الأولى ابتداءً من صول.',[0,200,300,500,700,500,300,200,0],196],
 ['نهاوند مرصّع','انتبه إلى الخامسة المخفّضة في الصعود، ثم اسمع الحجاز من الرابعة.',[0,200,300,500,600,900,1000,900,600,500,300,200,0]],
 ['عشّاق مصري','اسمع بياتي الخامسة بعد الدرجات الأولى للنهاوند.',[0,200,300,500,700,850,1000,1200,1000,850,700,500,300,200,0]],
 ['جهاركاه','تدرّب هنا على الجزء الأعلى فقط، من الخامسة إلى الجواب فالخامسة.',[0,200,350,500,350,200,0]],
 ['سيكاه بلدي','للمقارنة فقط، اسمع بداية الهزام ثم الحجازكار. استخدم المرجع لضبط السيكاه البلدي نفسه.',[0,150,350,450,750,850,null,0,100,400,500,700,800,1100,1200]],
 ['صبا زمزم','استمع إلى جنس الحجاز منفردًا، ثم ابحث عنه من الثالثة في المثال الأصلي.',[0,100,400,500,400,100,0]],
 ['اللامي','استمع إلى جنس الكرد منفردًا. حاول سماعه من الرابعة في مقام اللامي بالمرجع.',[0,100,300,500,300,100,0]]
];
function miniLesson(i){
 if(i<9)return [label(i),'اسمع جملة الدرس ثم انتبه إلى عودتها إلى القرار.',asNotes(i,degrees(lessons[i].pattern)),175];
 const m=motifs[i-9];if(m[0]!==atlas[i][1])throw Error('اسم التمرين');
 return m;
}
function addMini(i){
 const [,description,notes,base=155]=miniLesson(i);
 const player=document.createElement('div');player.className='miniLesson';
 player.innerHTML='<b>تمرين سمعي قصير</b><p>'+description+'</p><div class="duet"><button class="solid">'+svg('play')+'<span>استمع</span></button><button class="outline">'+svg('play')+'<span>ببطء</span></button></div><small>نغمات توضيحية لفهم الفكرة المذكورة فقط.</small>';
 const buttons=player.querySelectorAll('button');
 buttons.forEach((b,k)=>b.onclick=()=>sound(b,notes,{base,beat:k?.6:.35}));
 const body=$('cardBody');body.insertBefore(player,body.querySelector('a'));
}
$('modeCard').addEventListener('close',stopSchool);

function cleanName(s){return s.normalize('NFKD').replace(/[\u064B-\u065F\u0670\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/[ى]/g,'ي').replace(/ة/g,'ه').replace(/\s+/g,'').replace(/^ال/,'').replace(/راست/g,'رست').replace(/سيكاه/g,'سيكا').replace(/بياتي/g,'بيات')}
$('family').innerHTML='<option value="">كل العائلات</option>'+[0,1,2,7,6,5,8,4,3].map(id=>'<option value="'+id+'">'+families[id]+'</option>').join('');
function drawAtlas(){
 const fam=$('family').value,q=cleanName($('findMode').value),remain=$('unanswered').checked;
 const ids=atlas.map((r,i)=>i).filter(i=>{
  const [f,n]=atlas[i];
  return (fam===''||+fam===f)&&cleanName(n).includes(q)&&(!remain||!record.cards.includes(i))
 });
 $('countModes').textContent=ids.length+' من '+atlas.length+' اسمًا';
 const place=$('directory');place.replaceChildren();
 for(const i of ids){
  const [f,n]=atlas[i];
  const btn=document.createElement('button');
  btn.innerHTML='<span><small>'+(f===3?families[f]:'عائلة '+families[f])+'</small><b>'+n+'</b></span>'+(record.cards.includes(i)?doneSymbol:i<9?svg('sound'):'<span class="openArrow">‹</span>');
  btn.onclick=()=>showCard(i);place.append(btn);
 }
 if(!ids.length){
  place.innerHTML='<div class="noMatch"><p>لا توجد نتائج ضمن هذه الخيارات.</p><button class="textbtn" id="allCards">أظهر الدليل كاملًا</button></div>';
  $('allCards').onclick=()=>{$('findMode').value='';$('family').value='';$('unanswered').checked=false;drawAtlas()};
 }
}
$('findMode').oninput=$('family').onchange=$('unanswered').onchange=drawAtlas;
function showCard(i){
 cutAudio();
 const [f,n,ref,msg,q,truth,b,c]=atlas[i];
 $('cardName').textContent=n;
 const related=i<9?i:f===3?-1:f;
 const choices=randomOrder([truth,b,c]);
 $('cardBody').innerHTML='<div class="greenText">'+(f===3?'مقام مستقل وفق هذا الدليل':'عائلة '+families[f])+'</div><p>'+msg+'</p><a href="'+refLink(ref)+'" target="_blank" rel="noopener noreferrer">افتح مرجع المقام </a>'+
 (related<0?'':'<button class="textbtn" id="relatedLesson">'+svg('sound')+(i<9?'درس '+n:'تدرّب على أصل العائلة · '+label(f))+'</button>')+
 '<div class="cardCheck"><b>'+q+'</b><div>'+choices.map((x,k)=>'<button class="outline" data-option="'+k+'">'+x+'</button>').join('')+'</div><p id="cardReply" role="status"></p></div><button class="textbtn" id="nextCard">البطاقة التالية ‹</button>';
 addMini(i);
 if(related>=0)$('relatedLesson').onclick=()=>{$('modeCard').close();switchTo('learn');loadLesson(related)};
 const opts=all('[data-option]');
 opts.forEach(btn=>btn.onclick=()=>{
  const ok=choices[+btn.dataset.option]===truth;btn.disabled=true;
  btn.classList.add(ok?'correct':'wrong');
  if(!ok){$('cardReply').textContent='راجع الشرح في الأعلى وجرّب خيارًا آخر.';return}
  opts.forEach(b=>b.disabled=true);
  $('cardReply').textContent='صحيح، '+truth+'. أضفنا هذه البطاقة إلى مراجعاتك المكتملة.';
  if(!record.cards.includes(i))record.cards.push(i);
  save();drawAtlas();
 });
 const fval=$('family').value,query=cleanName($('findMode').value);
 const order=atlas.map((_,k)=>(k+i+1)%atlas.length).filter(k=>k!==i&&(!fval||+fval===atlas[k][0])&&cleanName(atlas[k][1]).includes(query)&&(!$('unanswered').checked||!record.cards.includes(k)));
 $('nextCard').textContent=order.length?'البطاقة التالية ‹':'العودة إلى الدليل';
 $('nextCard').onclick=()=>order.length?showCard(order[0]):$('modeCard').close();
 if(!$('modeCard').open)$('modeCard').showModal();
 $('modeCard').scrollTop=0;
}
function openStats(){
 cutAudio();cancelVoice();
 const logs=record.logs,errors=mistakes(),correct=logs.filter(r=>r[0]===r[1]).length;
 $('statsBody').innerHTML='<div class="metrics"><div><b>'+sumStages()+' / 27</b>خطوة</div><div><b>'+record.cards.length+' / '+atlas.length+'</b>بطاقة</div><div><b>'+(logs.length?correct+' / '+logs.length:'—')+'</b>إجابة صحيحة</div></div><p class="muted">تُحسب خطوة السماع بعد اكتمال الجملة، والمقارنة بعد سماع المثالين، والترديد بعد مطابقة الدرجات بالميكروفون. إحصاءات السمع تشمل آخر 200 إجابة.</p>'+
 '<table><thead><tr><th>الدرس</th><th>سمعت</th><th>قارنت</th><th>ردّدت</th><th>السمع</th></tr></thead><tbody>'+route.map(i=>{
  const attempts=logs.filter(([a])=>a===i);
  return '<tr><td>'+label(i)+'</td>'+[1,2,4].map(b=>'<td>'+(record.steps[i]&b?'تم':'—')+'</td>').join('')+'<td dir="ltr">'+(attempts.length?attempts.filter(([a,b])=>a===b).length+' / '+attempts.length:'—')+'</td></tr>'
 }).join('')+'</tbody></table>';
 const todo=route.find(i=>record.steps[i]!==7),btn=$('suggest');
 if(errors.length){
  const [a,b]=errors[0];btn.textContent='راجع الفرق بين '+label(a)+' و'+label(b);
  btn.onclick=()=>{$('myProgress').close();switchTo('learn');loadLesson(a,1);other=b;drawCompare()};
 }else if(todo!==undefined){
  btn.textContent='تابع درس '+label(todo);
  btn.onclick=()=>{$('myProgress').close();switchTo('learn');loadLesson(todo,[1,2,4].findIndex(bit=>!(record.steps[todo]&bit)))};
 }else{btn.textContent='اختبر سمعك';btn.onclick=()=>{$('myProgress').close();$('earKind').value='all';startRound();switchTo('training')}}
 $('backupMsg').textContent='';
 $('saveNote').textContent=persist?'يُحفظ تقدّمك في هذا المتصفّح. احفظ نسخة قبل تغيير الجهاز أو نقل الملف. لا تتضمّن النسخة صوتك.':'التخزين المحلي غير متاح. احفظ نسخة قبل إغلاق الصفحة.';
 if(!$('myProgress').open)$('myProgress').showModal();
}
$('progressBtn').onclick=$('earStats').onclick=$('catalogStats').onclick=openStats;
$('exportLearning').onclick=()=>{
 const uri=URL.createObjectURL(new Blob([JSON.stringify(record)],{type:'application/json'}));
 const a=document.createElement('a');a.href=uri;a.download='Maqam-progress.json';a.click();setTimeout(()=>URL.revokeObjectURL(uri),5000);
};
$('importLearning').onclick=()=>$('learningFile').click();
$('learningFile').onchange=async e=>{
 const file=e.target.files[0];e.target.value='';if(!file)return;
 try{
  if(file.size>40000)throw Error();
  const incoming=validProgress(JSON.parse(await file.text()));
  if(!confirm('استبدال سجلّ التقدّم الحالي بالنسخة التي اخترتها؟'))return;
  record=incoming;save();loadLesson(record.id);drawAtlas();updateLink();if(quiz)startRound();openStats();$('backupMsg').textContent='تمّت استعادة التقدّم.';
 }catch{$('backupMsg').textContent='اختر نسخة تقدّم سليمة من هذا الإصدار.'}
};
all('[data-dialog]').forEach(btn=>btn.onclick=()=>{if(tab==='studio')studio5.halt();cutAudio();if(tab==='ladder')ladder6.stop(true);cancelVoice();$(btn.dataset.dialog).showModal()});
loadLesson(chosen);drawAtlas();updateLink();

all('.dismiss').forEach(btn=>btn.onclick=()=>btn.closest('dialog').close());
all('dialog').forEach(d=>d.onclick=e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}});
function halt(){ladder6.stop();studio5.halt();stopSchool();cancelVoice();stopPlayback();if(mode==='listening')endLive();else if(mode==='asking')home()}
window.addEventListener('pagehide',halt);
document.addEventListener('visibilitychange',()=>{if(document.hidden)halt()});
// Single-voice melody comparison. Alignment is independent of the maqam classifier.
// Pitch samples retain their actual timestamps, including the spacing of breaths.
