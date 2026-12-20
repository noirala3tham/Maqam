'use strict';
const readCoach10=(()=>{
 let session=null,ticket=0,guided=false,points=[],position=0,hold=null,last=0,canvas=$('voiceChart10'),lastPitch=null,paused=false,started=0,cal=false,calValues=[];
 const config=()=>({mode:+$('mode10').value,base:+$('base10').value});
 const phrase=()=>[0,1,2,3,2,1,0];
 function cue(main,info=''){$('cueRead10').textContent=main;$('pitchRead10').textContent=info}
 function choose(on){guided=on;$('free10').setAttribute('aria-pressed',!on);$('guided10').setAttribute('aria-pressed',on);$('startRead10').querySelector('span').textContent=on?'ابدأ تدريب الدخول':'ابدأ التلاوة'}
 function update(){
  const {mode,base}=config();$('baseText10').textContent=base.toFixed(1)+' Hz';$('modeTip10').textContent=s6List[mode].tip;
  try{localStorage.setItem('maqam10.read',JSON.stringify(config()))}catch{}
 }
 function draw(){
  const {mode,base}=config(),rows=scaleRows10(mode,base),pitch=lastPitch;
  const close=pitch?rows.reduce((a,b)=>Math.abs(a.c-pitch)<Math.abs(b.c-pitch)?a:b):null;
  const ctx=grid10(canvas,rows,{active:close}),{g,x,y,left,w,h}=ctx,time=(performance.now()-started)/1000;
  if(guided){
   const steps=phrase(),root=6900+1200*Math.log2(base/440),notes=s6List[mode].notes;
   const dx=(w-left-12)/steps.length;
   for(let j=0;j<steps.length;j++){
    const Y=y(root+notes[steps[j]]),X=left+j*dx;
    g.strokeStyle=j===position?'#c99a2e':'#7a63a8';g.lineWidth=j===position?5:3;g.beginPath();g.moveTo(X+2,Y);g.lineTo(X+dx-3,Y);g.stroke();
   }
   if(pitch!=null){const X=left+Math.min(position,steps.length-1)*dx+dx*.5;g.fillStyle=close&&Math.abs(pitch-close.c)<=42?'#0e6b52':'#d97724';g.beginPath();g.arc(X,y(pitch),6,0,Math.PI*2);g.fill()}
  }else{
   const a=Math.max(0,time-10),b=a+10;trace10(ctx,points,{a,b,color:'#0e6b52'});
   if(pitch!=null){g.fillStyle='#0e6b52';g.beginPath();g.arc(x(time,a,b),y(pitch),6,0,Math.PI*2);g.fill()}
  }
 }
 function stop(message=''){
  ticket++;const old=session;session=null;cal=false;paused=false;lastPitch=null;
  if(old){cancelAnimationFrame(old.frame);old.stream?.getTracks().forEach(t=>{t.onended=null;t.stop()});try{old.source?.disconnect();old.analyser?.disconnect()}catch{}}
  $('reading10').hidden=true;$('setup10').hidden=false;
  $('startRead10').disabled=false;$('calibrate10').disabled=false;
  document.body.classList.remove('expanded10');
  if(message)$('readMessage10').textContent=message;
 }
 async function start(measure=false){
  stop();cutAudio();const job=++ticket;cal=measure;const {mode,base}=config();
  $('setup10').hidden=true;$('reading10').hidden=false;$('startRead10').disabled=true;
  $('readingTitle10').textContent=measure?'قياس نغمة البداية':s6List[mode].name;
  $('hearPhrase10').hidden=measure;$('againRead10').hidden=measure||!guided;
  $('readMessage10').textContent='';$('micState10').textContent='بانتظار إذن الميكروفون';
  cue(measure?'همهم بنغمة مريحة':'اسمح باستخدام الميكروفون');started=performance.now();points=[];position=0;hold=null;calValues=[];last=0;draw();
  if(!navigator.mediaDevices?.getUserMedia||!window.isSecureContext){stop('الميكروفون يحتاج إلى متصفّح يدعم التسجيل واتصال HTTPS.');return}
  try{
   const ac=audioContext();await ac.resume();
   const stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:false,autoGainControl:false}});
   if(job!==ticket){stream.getTracks().forEach(t=>t.stop());return}
   const pitch=makePitch(ac.sampleRate,.002),analyser=ac.createAnalyser(),source=ac.createMediaStreamSource(stream);
   analyser.fftSize=Math.max(2048,2**Math.ceil(Math.log2(pitch.size)));source.connect(analyser);
   const state=session={stream,source,analyser,frame:null},samples=new Float32Array(analyser.fftSize),root=6900+1200*Math.log2(base/440),seq=phrase(),notes=s6List[mode].notes;
   stream.getTracks()[0].onended=()=>{if(session===state)stop('انقطع الميكروفون. يمكنك المحاولة مجددًا.')};
   $('micState10').textContent='● الميكروفون يعمل · التحليل على جهازك';cue('بانتظار نغمة واضحة');
   function frame(){
    if(session!==state)return;
    const now=performance.now();state.frame=requestAnimationFrame(frame);if(now-last<38)return;last=now;
    if(paused){lastPitch=null;draw();return}
    analyser.getFloatTimeDomainData(samples);const p=pitch.read(samples,samples.length-pitch.size),t=(now-started)/1000;
    lastPitch=p?.cents??null;points.push(p?{t,c:p.cents}:null);if(points.length>300)points.shift();
    if(cal){
     if(p)calValues.push(p.hz);
     cue('همهم بنغمة مريحة',p?p.hz.toFixed(1)+' Hz':'بانتظار صوت واضح');
     if(t>=5){
      const sorted=calValues.sort((a,b)=>a-b);if(sorted.length<25){stop('لم تتضح النغمة. حاول مجددًا في مكان هادئ.');return}
      let measured=middleNumber(sorted);while(measured>320)measured/=2;while(measured<78)measured*=2;
      $('base10').value=measured.toFixed(1);update();stop('ضُبطت البداية على '+measured.toFixed(1)+' هرتز. عدّلها إذا لم تكن مريحة.');return;
     }
    }else if(!p){hold=null;cue('بانتظار نغمة واضحة','اقرأ بصوت منفرد أو همهم بهدوء.')}
    else if(guided){
     const target=root+notes[seq[position]],diff=p.cents-target,good=Math.abs(diff)<=42;
     if(!good)hold=null;else if(hold==null)hold=now;
     cue(direction6(diff,42),nameNote10(notes[seq[position]]+(tonicNames10[mode]||0))+' · '+(base*2**(notes[seq[position]]/1200)).toFixed(1)+' Hz');
     if(hold!=null&&now-hold>520){position++;hold=null;if(position===seq.length){log6.log('scale',seq.length,seq.length,mode,0,{drill:'entry10'});stop('أكملت الجملة التعليمية. جرّب تطبيق حركتها في تلاوتك.');return}}
    }else{
     const rows=scaleRows10(mode,base,{lo:-1200,hi:2400}),near=rows.reduce((a,b)=>Math.abs(a.c-p.cents)<Math.abs(b.c-p.cents)?a:b);
     cue(Math.abs(p.cents-near.c)<=42?'قريب من '+near.name:'بين درجات السلّم',p.hz.toFixed(1)+' Hz · '+(Math.round(p.cents-near.c)>0?'+':'')+Math.round(p.cents-near.c)+' سنت عن '+near.name);
    }
    draw();
   }
   state.frame=requestAnimationFrame(frame);
  }catch(e){if(job===ticket)stop(e.name==='NotAllowedError'?'إذن الميكروفون مطلوب. اسمح به من إعدادات المتصفّح ثم حاول مجددًا.':'تعذّر تشغيل الميكروفون. تأكد من جهاز الإدخال.')}
 }
 $('mode10').innerHTML=s6List.map((m,i)=>'<option value="'+i+'">'+m.name+'</option>').join('');
 try{const s=JSON.parse(localStorage.getItem('maqam10.read'));if(s6List[s?.mode])$('mode10').value=s.mode;if(s?.base>=78&&s.base<=320)$('base10').value=s.base}catch{}
 $('base10').oninput=update;$('mode10').onchange=update;
 $('free10').onclick=()=>choose(false);$('guided10').onclick=()=>choose(true);
 $('startRead10').onclick=()=>start();$('calibrate10').onclick=()=>start(true);$('stopRead10').onclick=()=>{cutAudio();stop('انتهت الجلسة. لم يُحفَظ تسجيل صوتي.')};
 $('hearBase10').onclick=()=>sound($('hearBase10'),[0],{base:config().base,beat:1.2});
 $('hearPhrase10').onclick=()=>{
  const {mode,base}=config();paused=true;cue('استمع ثم ردّد');const release=()=>{paused=false;hold=null;points=[];setTimeout(()=>{lastPitch=null},150)};
  sound($('hearPhrase10'),phrase().map(i=>s6List[mode].notes[i]),{base,beat:.65,finish:release,cancel:release});
 };
 $('againRead10').onclick=()=>{position=0;hold=null;points=[];draw()};
 $('expandRead10').onclick=()=>{const x=document.body.classList.toggle('expanded10');$('expandRead10').textContent=x?'تصغير':'توسيع';draw()};
 window.addEventListener('resize',()=>{if(session)draw()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&session)stop('توقّف الميكروفون عند مغادرة الشاشة.')});
 update();return {stop,active:()=>!!session};
})();

