'use strict';
const readCoach10=(()=>{
 const $id=id=>document.getElementById(id);
 let session=null,ticket=0,points=[],frames=[],lastPitch=null,started=0,lastFrame=0,lastAnalysis=0;
 let detected=-1,candidate=-1,candidateCount=0,target=-1,step=0,heldAt=null,manualBase=false,rootMeasured=false;
 const steps=[0,1,2,3,2,1,0],labels=['الأولى','الثانية','الثالثة','الرابعة'];
 const base=()=>+$id('base10').value;
 const cents=hz=>6900+1200*Math.log2(hz/440);
 const hz=c=>440*2**((c-6900)/1200);
 const modeName=i=>modes[i]?.name||'غير محدد';
 function message(main,detail=''){$id('cueRead10').textContent=main;$id('pitchRead10').textContent=detail}
 function baseText(){const label=base().toFixed(1)+' Hz'+(rootMeasured&&!manualBase?' · تقدير الركوز':' · طبقة مريحة تختارها');$id('baseText10').textContent=label;$id('baseLiveText12').textContent=label;$id('baseLive12').value=$id('base10').value}
 function difference(from,to){
  if(from<0||to<0)return 'أكمل جملة فيها صعود وهبوط حتى أحدد نقطة انطلاق مناسبة.';
  const a=modes[from].degrees[0],b=modes[to].degrees[0],changes=[];
  for(let i=1;i<4;i++){const d=b[i]-a[i];if(Math.abs(d)>=45)changes.push('في الدرجة '+labels[i]+' '+(d>0?'ارفعها':'اخفضها')+' نحو '+Math.abs(d)+' سنت')}
  return 'من '+modeName(from)+' إلى '+modeName(to)+': ثبّت القرار على طبقة مريحة؛ '+(changes.length?changes.join('، ثم '):'البداية متقاربة، فأكمل المسار حتى الوقفة')+'. هذا مسار تدريب، وليس إثبات انتقال مقامي.';
 }
 function transitionDistance(from,to){const a=modes[from].degrees[0],b=modes[to].degrees[0];return [1,2,3].reduce((n,i)=>n+Math.abs(a[i]-b[i]),0)}
 function renderDestinations(){
  const box=$id('destinations12');box.replaceChildren();
  if(detected<0){box.textContent='ستظهر الخيارات بعد أن تتضح الجملة.';return}
  const order=modes.map((_,i)=>i).filter(i=>i!==detected).sort((a,b)=>transitionDistance(detected,a)-transitionDistance(detected,b));
  order.forEach((i,k)=>{
   const b=document.createElement('button');b.type='button';b.textContent=modes[i].name;
   if(k<3){const small=document.createElement('small');small.textContent=' · أقرب درجات';b.append(small)}
   b.setAttribute('aria-pressed',String(target===i));b.onclick=()=>selectTarget(i);box.append(b);
  });
  $id('transition12').textContent=target>=0?difference(detected,target):'اختر مقامًا لترى كيف تتغير درجات المطلع، ثم اتبع الخط البنفسجي بصوتك.';
 }
 function selectTarget(i){
  target=i;step=0;heldAt=null;$id('resetTransition12').hidden=false;
  renderDestinations();if(typeof voiceKeys12!=='undefined')voiceKeys12.render();message('ابدأ بدرجة القرار','ثم اتبع الخط البنفسجي. يمكنك تغيير طبقة الركوز لتناسب صوتك.');draw();
 }
 function draw(){
  const canvas=$id('voiceChart10'),root=cents(base()),activeMode=target>=0?target:detected;
  const rows=activeMode<0?[]:scaleRows10(activeMode,base(),{lo:-1200,hi:2400});
  const near=lastPitch==null||!rows.length?null:rows.reduce((a,b)=>Math.abs(a.c-lastPitch)<Math.abs(b.c-lastPitch)?a:b);
  const ctx=grid10(canvas,rows,{low:root-520,high:root+1690,active:near}),{g,x,y,left,w}=ctx;
  const now=(performance.now()-started)/1000,a=Math.max(0,now-10),b=a+10;
  trace10(ctx,points,{a,b,color:'#078b67'});
  if(target>=0){
   const ns=modes[target].degrees[0],dx=(w-left-14)/steps.length;
   for(let i=0;i<steps.length;i++){const Y=y(root+ns[steps[i]]),X=left+i*dx;
    g.strokeStyle=i===step?'#7455a9':'#ad9ac8';g.lineWidth=i===step?5:3;
    g.beginPath();g.moveTo(X+3,Y);g.lineTo(X+dx-4,Y);g.stroke();
   }
   if(lastPitch!=null&&step<steps.length){g.fillStyle='#bf7515';g.beginPath();g.arc(left+(step+.5)*dx,y(lastPitch),6,0,Math.PI*2);g.fill()}
  }else if(lastPitch!=null){g.fillStyle='#007960';g.beginPath();g.arc(x(now,a,b),y(lastPitch),6,0,Math.PI*2);g.fill()}
 }
 function stop(note=''){
  ticket++;const old=session;session=null;lastPitch=null;heldAt=null;if(typeof voiceKeys12!=='undefined')voiceKeys12.stop();
  if(old){cancelAnimationFrame(old.frame);old.stream?.getTracks().forEach(t=>{t.onended=null;t.stop()});try{old.source?.disconnect();old.analyser?.disconnect()}catch{}}
  $id('setup10').hidden=false;$id('reading10').hidden=true;$id('startRead10').disabled=false;
  document.body.classList.remove('expanded10');
  if(note)$id('readMessage10').textContent=note;
 }
 function classify(now){
  if(now-lastAnalysis<1200)return;lastAnalysis=now;
  const r=detectPitch(frames);
  const shares=shares12(r),list=$id('liveFive12');list.replaceChildren();
  if(shares.length)for(const one of shares){const row=document.createElement('div'),name=document.createElement('b'),percent=document.createElement('small');
   name.textContent=modeName(one.id);percent.textContent=one.percent+'٪';row.append(name,percent);list.append(row)}
  const credible=r?.out?.[0]?.id!=null&&!r.weak&&!r.mixed&&!r.conflict&&r.voiced>=7.5&&r.distinct>=4;
  if(credible){
   const id=r.out[0].id;
   if(id===candidate)candidateCount++;else{candidate=id;candidateCount=1}
   if(candidateCount>=2&&detected!==id){detected=id;step=0;heldAt=null;renderDestinations()}
   const rootCheck=Number.isFinite(r.root)?r:(!manualBase&&!rootMeasured?assess(frames.slice(-300)):null);
   if(rootCheck?.out?.[0]?.id===id&&Number.isFinite(rootCheck.root)&&!manualBase&&!rootMeasured){
    let v=hz(rootCheck.root);while(v>320)v/=2;while(v<78)v*=2;
    $id('base10').value=v.toFixed(1);rootMeasured=true;baseText();
   }
  }else{candidate=-1;candidateCount=0}
  $id('currentMaqam12').textContent=detected<0?'لم يتضح المقام بعد':credible?'الأقرب الآن: '+modeName(detected):'الأقرب سابقًا: '+modeName(detected)+' · الترجيح الآن غير محسوم';
  $id('currentHelp12').textContent=(shares.length?'النسب حصص نسبية من ثمانية ترجيحات، وليست يقينًا. يتغير الترجيح مع الجملة والوقفة.':'أكمل جملة أطول بصوت منفرد، مع صعود وهبوط ووقفة واضحة.')+(detected>=0&&!manualBase&&!rootMeasured?' لم يثبت القرار؛ اضبط طبقة الركوز لتناسب صوتك.':'');
 }
 async function start(){
  stop();cutAudio();const job=++ticket;
  points=[];frames=[];detected=-1;candidate=-1;candidateCount=0;target=-1;step=0;heldAt=null;rootMeasured=false;lastFrame=0;lastAnalysis=0;
  started=performance.now();$id('setup10').hidden=true;$id('reading10').hidden=false;$id('startRead10').disabled=true;
  $id('currentMaqam12').textContent='أستمع إلى جملتك…';$id('liveFive12').replaceChildren();$id('resetTransition12').hidden=true;
  $id('readMessage10').textContent='';$id('micState10').textContent='بانتظار إذن الميكروفون';
  renderDestinations();message('اقرأ بصوتك الطبيعي','ستظهر الترجيحات بعد جملة كافية.');draw();
  if(!navigator.mediaDevices?.getUserMedia||!window.isSecureContext){stop('الميكروفون يحتاج HTTPS ومتصفحًا يدعم التسجيل.');return}
  let stream;
  try{
   const ac=audioContext();await ac.resume();
   stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
   if(job!==ticket){stream.getTracks().forEach(t=>t.stop());return}
   const detector=makePitch(ac.sampleRate,.002),analyser=ac.createAnalyser(),source=ac.createMediaStreamSource(stream);
   analyser.fftSize=Math.max(2048,2**Math.ceil(Math.log2(detector.size)));source.connect(analyser);
   const state=session={stream,source,analyser,frame:0},samples=new Float32Array(analyser.fftSize);
   stream.getTracks()[0].onended=()=>{if(session===state)stop('انقطع الميكروفون. يمكنك البدء مجددًا.')};
   $id('micState10').textContent='● الميكروفون يعمل · الصوت لا يغادر جهازك';
   function frame(){
    if(session!==state)return;
    const now=performance.now();state.frame=requestAnimationFrame(frame);
    if(now-lastFrame<38)return;lastFrame=now;
    if(typeof voiceKeys12!=='undefined'&&voiceKeys12.playing()){lastPitch=null;heldAt=null;draw();return}
    analyser.getFloatTimeDomainData(samples);
    const p=detector.read(samples,samples.length-detector.size),t=(now-started)/1000;
    lastPitch=p?.cents??null;points.push(p?{t,c:p.cents}:null);if(points.length>380)points.shift();
    frames.push(p);if(frames.length>780)frames.shift();
    if(frames.length>70)classify(now);
    if(!p){heldAt=null;message('أنتظر نغمة واضحة','قرّب الميكروفون واقرأ بصوت منفرد.')}
    else if(target>=0&&step<steps.length){
     const expected=cents(base())+modes[target].degrees[0][steps[step]],delta=p.cents-expected;
     const correct=Math.abs(delta)<=48;
     if(!correct)heldAt=null;else if(heldAt==null)heldAt=now;
     message(direction6(delta,48)+' · الدرجة '+(step+1),p.hz.toFixed(1)+' Hz · الهدف '+hz(expected).toFixed(1)+' Hz');
     if(heldAt!=null&&now-heldAt>550){step++;heldAt=null;
      if(step===steps.length)message('أكملت مسار الدرجات','راجع الوقفة وطابع الجملة مع تلاوة بشرية. هذا لا يثبت اسم المقام.')}
    }else if(target<0){
     const currentRows=detected<0?[]:scaleRows10(detected,base(),{lo:-1200,hi:2400});
     const near=currentRows.length?currentRows.reduce((a,b)=>Math.abs(a.c-p.cents)<Math.abs(b.c-p.cents)?a:b):null;
     message(near?'صوتك قريب من '+near.name:'أقيس نغمتك الآن',p.hz.toFixed(1)+' Hz'+(near?' · فرق '+Math.round(p.cents-near.c)+' سنت':''));
    }
    draw();
   }
   state.frame=requestAnimationFrame(frame);
  }catch(e){stream?.getTracks().forEach(t=>t.stop());if(job===ticket)stop(e.name==='NotAllowedError'?'اسمح للمتصفح باستخدام الميكروفون ثم حاول مجددًا.':'تعذّر تشغيل الميكروفون. تحقق من جهاز الإدخال.')}
 }
 try{const saved=JSON.parse(localStorage.getItem('maqam12.base'));if(saved>=78&&saved<=320){$id('base10').value=saved;manualBase=true}}catch{}
 baseText();renderDestinations();
 $id('base10').oninput=()=>{manualBase=true;rootMeasured=false;baseText();step=0;heldAt=null;if(typeof voiceKeys12!=='undefined')voiceKeys12.render();try{localStorage.setItem('maqam12.base',JSON.stringify(base()))}catch{}draw()};
 $id('baseLive12').oninput=()=>{$id('base10').value=$id('baseLive12').value;$id('base10').oninput()};
 $id('startRead10').onclick=start;
 $id('stopRead10').onclick=()=>stop('انتهت التلاوة. لم يُحفظ صوت الميكروفون.');
 $id('resetTransition12').onclick=()=>{step=0;heldAt=null;message('ابدأ بدرجة القرار');draw()};
 $id('humanRef12').onclick=()=>switchTo('listen8');
 $id('helpAxis12').onclick=()=>{message('الأخضر: صوتك · البنفسجي: الدرجة المقصودة','أسماء الدرجات على المحور تتغير حسب المقام وطبقة الركوز. الترددات تقريبية.')};
 $id('expandRead10').onclick=()=>{const wide=document.body.classList.toggle('expanded10');$id('expandRead10').textContent=wide?'تصغير الرسم':'توسيع الرسم';draw()};
 window.addEventListener('resize',()=>{if(session)draw()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&session)stop('توقف الميكروفون عند مغادرة الصفحة.')});
 return {stop,active:()=>!!session,getTarget:()=>target};
})();
