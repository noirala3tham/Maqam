'use strict';
const readCoach10=(()=>{
 const $id=id=>document.getElementById(id);
 let session=null,ticket=0,frames=[],candidate=-1,streak=0,detected=-1,started=0,lastFrame=0,lastAnalysis=0;
 const degreeNames=['القرار','الثانية','الثالثة','الرابعة'];
 const name=i=>modes[i]?.name||'غير محدد';
 function guidance(from,to){
  if(from<0||to<0)return 'أكمل القراءة أولًا حتى تتضح نقطة الانطلاق.';
  const a=modes[from].degrees[0],b=modes[to].degrees[0],changes=[];
  for(let i=1;i<4;i++){const d=b[i]-a[i];if(Math.abs(d)>=45)changes.push((d>0?'ارفع':'اخفض')+' '+degreeNames[i]+(Math.abs(d)<80?' قليلًا':Math.abs(d)<135?' نحو نصف درجة':' بوضوح'))}
  const hint=changes.length?changes.slice(0,2).join('، ثم '):'مطلع المقامين متقارب؛ انتبه لشكل الجملة وطريقة الوقفة';
  return 'من '+name(from)+' إلى '+name(to)+': '+hint+'. جرّب جملة تنتهي على القرار، وقارنها بمرجع بشري. هذه إشارة تدريبية من درجات المطلع وليست تأكيدًا بدخول المقام.';
 }
 function choices(){
  const select=$id('targetRead13'),prior=select.value;select.replaceChildren();
  if(detected<0){select.add(new Option('انتظر حتى تتضح التلاوة',''));select.disabled=true;return}
  select.add(new Option('اختر مقامًا',''));
  modes.forEach((m,i)=>{if(i!==detected)select.add(new Option(m.name,String(i)))});
  select.disabled=false;select.value=prior&&+prior!==detected?prior:'';
  $id('transition12').textContent=select.value?guidance(detected,+select.value):'اختر مقامًا لتظهر لك إشارة مختصرة لما يتغير في مطلعه.';
 }
 function stop(note=''){
  ticket++;const old=session;session=null;
  if(old){cancelAnimationFrame(old.frame);old.stream?.getTracks().forEach(t=>{t.onended=null;t.stop()});try{old.source?.disconnect();old.analyser?.disconnect()}catch{}}
  $id('setup10').hidden=false;$id('reading10').hidden=true;$id('startRead10').disabled=false;
  if(note)$id('readMessage10').textContent=note;
 }
 function classify(now){
  if(now-lastAnalysis<1200)return;lastAnalysis=now;
  const result=detectPitch(frames),list=$id('liveFive12');list.replaceChildren();
  const shares=shares12(result);
  if(shares.length)for(const item of shares){
   const row=document.createElement('div'),label=document.createElement('span'),score=document.createElement('b');
   label.textContent=name(item.id);score.textContent=item.percent+'٪';row.append(label,score);list.append(row);
  }else list.textContent='أكمل القراءة حتى تظهر الترجيحات.';
  const credible=result?.out?.[0]?.id!=null&&!result.weak&&!result.mixed&&!result.conflict&&result.voiced>=7.5&&result.distinct>=4;
  if(credible){
   const id=result.out[0].id;
   if(id===candidate)streak++;else{candidate=id;streak=1}
   if(streak>=2&&detected!==id){detected=id;choices()}
  }else{candidate=-1;streak=0}
  $id('currentMaqam12').textContent=detected<0?'لم يتضح بعد':(credible?'الأقرب الآن: ':'آخر ترجيح: ')+name(detected);
  $id('currentHelp12').textContent=detected<0?'أكمل جملة أطول بصوت منفرد مع وقفة واضحة.':credible?'هذا ترجيح يتغير مع استمرار التلاوة، ولا يكفي صوت واحد للحكم على المقام.':'الترجيح الحالي غير محسوم؛ أكمل القراءة لتحديثه.';
 }
 async function start(){
  stop();cutAudio();const job=++ticket;
  frames=[];candidate=-1;streak=0;detected=-1;started=performance.now();lastFrame=0;lastAnalysis=0;
  choices();$id('setup10').hidden=true;$id('reading10').hidden=false;
  $id('currentMaqam12').textContent='أستمع إلى جملتك…';
  $id('currentHelp12').textContent='اقرأ جملة فيها صعود وهبوط ووقفة واضحة.';
  $id('liveFive12').textContent='ستظهر الترجيحات بعد جملة كافية.';
  $id('transition12').textContent='بعد أن تتضح جملتك، اختر مقامًا لتظهر لك إشارة مختصرة لما يتغير في مطلعه.';
  $id('readMessage10').textContent='';$id('micState10').textContent='بانتظار إذن الميكروفون';$id('readTime13').textContent='00:00';
  if(!navigator.mediaDevices?.getUserMedia||!window.isSecureContext){stop('الميكروفون يحتاج اتصال HTTPS ومتصفحًا يدعم التسجيل.');return}
  let stream;
  try{
   const ac=audioContext();await ac.resume();
   stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
   if(job!==ticket){stream.getTracks().forEach(t=>t.stop());return}
   const detector=makePitch(ac.sampleRate,.002),analyser=ac.createAnalyser(),source=ac.createMediaStreamSource(stream);
   analyser.fftSize=Math.max(2048,2**Math.ceil(Math.log2(detector.size)));source.connect(analyser);
   const state=session={stream,source,analyser,frame:0},samples=new Float32Array(analyser.fftSize);
   stream.getTracks()[0].onended=()=>{if(session===state)stop('انقطع الميكروفون. يمكنك البدء مجددًا.')};
   $id('micState10').textContent='الميكروفون يعمل';
   function frame(){
    if(session!==state)return;
    state.frame=requestAnimationFrame(frame);const now=performance.now();
    if(now-lastFrame<38)return;lastFrame=now;
    analyser.getFloatTimeDomainData(samples);
    const pitch=detector.read(samples,samples.length-detector.size);
    frames.push(pitch);if(frames.length>780)frames.shift();
    const seconds=Math.floor((now-started)/1000);
    $id('readTime13').textContent=String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
    if(frames.length>70)classify(now);
   }
   state.frame=requestAnimationFrame(frame);
  }catch(e){stream?.getTracks().forEach(t=>t.stop());if(job===ticket)stop(e.name==='NotAllowedError'?'اسمح باستخدام الميكروفون ثم حاول مجددًا.':'تعذّر تشغيل الميكروفون. تحقق من جهاز الإدخال.')}
 }
 $id('startRead10').onclick=start;
 $id('stopRead10').onclick=()=>stop('انتهى الاستماع. لم يُحفظ صوت الميكروفون.');
 $id('targetRead13').onchange=e=>$id('transition12').textContent=e.target.value?guidance(detected,+e.target.value):'اختر مقامًا آخر لعرض إشارة الانتقال.';
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&session)stop('توقف الميكروفون عند مغادرة الصفحة.')});
 return {stop,active:()=>!!session};
})();