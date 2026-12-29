'use strict';
window.textReciter25=(()=>{
 const $id=id=>document.getElementById(id);
 let text=null,goal=true,session=null,generation=0,points=[],frames=[],lastPitch=null,recent=[],elapsed=0,lastDraw=0;
 let raw=null,clip=null,mp3=null,audioUrl=null,saved=false,busy=false,liveResultAt=0;
 const AC=window.AudioContext||window.webkitAudioContext;
 const label=id=>s6List.find(x=>x.id===id)?.name||'غير محدد';
 const clock=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0');
 const set=(id,value)=>{$id(id).textContent=value};
 function release(s,closeContext=true){
  if(!s)return;
  clearInterval(s.timer);
  for(const track of s.stream?.getTracks()||[]){track.onended=null;track.stop()}
  try{s.src?.disconnect();s.analyser?.disconnect()}catch{}
  if(closeContext)s.ac?.close().catch(()=>{});
 }
 function stop(){
  generation++;
  if(session){
   const s=session;session=null;s.rec.onstop=null;s.rec.onerror=null;
   if(s.rec.state!=='inactive')try{s.rec.stop()}catch{}
   release(s);
  }
  $id('practiceRecord25').disabled=false;
  set('practiceRecord25','ابدأ القراءة والتسجيل');
 }
 function resetAudio(){
  $id('practiceAudio25').pause();$id('practiceAudio25').removeAttribute('src');$id('practiceAudio25').load();
  if(audioUrl){URL.revokeObjectURL(audioUrl);audioUrl=null}
  raw=null;clip=null;mp3=null;saved=false;
  $id('practiceResult25').hidden=true;$id('practiceSave25').disabled=false;$id('practiceDownload25').disabled=false;
  set('practiceSaveStatus25','');$id('practiceTopFive25').replaceChildren();
 }
 function open(item){
  stop();resetAudio();text=item;points=[];frames=[];recent=[];lastPitch=null;elapsed=0;lastDraw=0;
  set('practiceTitle25',item.name);
  set('practiceMaqam25','مقام الأداء الذي اخترته: '+label(item.maqamId)+' · هذا هدف التدريب وليس حكمًا على صوتك.');
  const root=$id('practiceLines25');root.replaceChildren();
  for(const line of item.lines){const p=document.createElement('p');p.textContent=line;root.append(p)}
  const index=s6List.findIndex(x=>x.id===item.maqamId);
  $id('practiceModeSelect25').value=String(Math.max(0,index));
  $id('practiceBase25').value='146.8';setGoal(index>=0);
  set('practiceClock25','00:00');set('practiceStatus25','جاهز للتسجيل');
  $id('textPractice25').scrollIntoView({block:'start'});
 }
 function setGoal(on){
  goal=on;$id('practiceDiscover25').setAttribute('aria-pressed',String(!on));$id('practiceGoal25').setAttribute('aria-pressed',String(on));
  $id('practiceGoalTools25').hidden=!on;draw(true);
 }
 function scale(){
  const base=Number($id('practiceBase25').value),index=Number($id('practiceModeSelect25').value);
  if(!Number.isFinite(base)||base<70||base>450)return [];
  return scaleRows10(index,base,{lo:-200,hi:1500});
 }
 function drawFree(){
  const canvas=$id('practicePlot25'),w=canvas.clientWidth||600,h=canvas.clientHeight||300,dpr=Math.min(2,window.devicePixelRatio||1);
  if(canvas.width!==w*dpr||canvas.height!==h*dpr){canvas.width=w*dpr;canvas.height=h*dpr}
  const g=canvas.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);
  const dark=document.body.classList.contains('night7');
  g.fillStyle=dark?'#1a1c17':'#fff';g.fillRect(0,0,w,h);
  const vals=points.filter(x=>x&&x.t>=elapsed-45).map(x=>x.c).sort((a,b)=>a-b);
  const mid=vals.length?vals[Math.floor(vals.length/2)]:5200,span=Math.max(430,vals.length?Math.min(1300,vals.at(-1)-vals[0]+170):430);
  const lo=mid-span/2,hi=mid+span/2,start=Math.max(0,elapsed-45),end=Math.max(10,elapsed+.5),left=70;
  const x=t=>left+(w-left-12)*(t-start)/(end-start),y=c=>10+(hi-c)/(hi-lo)*(h-32);
  g.font='11px Arial';g.textAlign='left';g.direction='ltr';
  for(let k=0;k<5;k++){const c=lo+k*span/4,Y=y(c);g.strokeStyle=dark?'#454d54':'#dce3e9';g.beginPath();g.moveTo(left,Y);g.lineTo(w-8,Y);g.stroke();g.fillStyle=dark?'#c5d0d9':'#52616e';g.fillText(Math.round(440*2**((c-6900)/1200))+' Hz',4,Y+4)}
  g.strokeStyle='#bb6936';g.lineWidth=2.4;g.beginPath();let prev=null;
  for(const p of points){if(!p||p.t<start){prev=null;continue}if(prev&&p.t-prev.t<.25&&Math.abs(p.c-prev.c)<550){g.moveTo(x(prev.t),y(prev.c));g.lineTo(x(p.t),y(p.c))}prev=p}g.stroke();
  if(lastPitch&&elapsed-lastPitch.t<1.2){g.fillStyle='#bb6936';g.beginPath();g.arc(x(lastPitch.t),y(lastPitch.c),4,0,Math.PI*2);g.fill()}
  set('practiceCue25',lastPitch&&elapsed-lastPitch.t<1.2?'صوتك الآن نحو '+Math.round(lastPitch.hz)+' Hz. تابع الصعود والهبوط على الرسم.':'اقرأ بصوت واضح لترى مسارك.');
 }
 function draw(force=false){
  if(!text)return;
  const now=performance.now();if(!force&&now-lastDraw<120)return;lastDraw=now;
  if(!goal){drawFree();return}
  const table=scale();if(!table.length){set('practiceCue25','اختر درجة بداية بين 70 و450 هرتز.');return}
  const fresh=lastPitch&&elapsed-lastPitch.t<1.2?lastPitch:null;
  const nearest=fresh?table.reduce((a,b)=>Math.abs(b.c-fresh.c)<Math.abs(a.c-fresh.c)?b:a,table[0]):null;
  const grid=grid10($id('practicePlot25'),table,{active:nearest});
  const start=Math.max(0,elapsed-45),end=Math.max(10,elapsed+.5);
  trace10(grid,points,{a:start,b:end,color:'#bb6936',at:fresh?.t??null});
  if(!fresh){set('practiceCue25','اقرأ بصوت واضح لترى درجتك على السلم.');return}
  const diff=Math.round(fresh.c-nearest.c);
  if(Math.abs(diff)<=45)set('practiceCue25','قريب من '+nearest.name+' · '+nearest.hz.toFixed(1)+' Hz');
  else if(Math.abs(diff)>240)set('practiceCue25','صوتك بعيد عن درجات هذه الطبقة. اضبط درجة البداية على مدى مريح لك.');
  else set('practiceCue25','قرب '+nearest.name+' · '+nearest.hz.toFixed(1)+' Hz: '+(diff>0?'انزل':'اصعد')+' قليلًا، نحو '+Math.abs(diff)+' سنت.');
 }
 function pitchFrame(p,t){
  elapsed=t;
  if(p&&Number.isFinite(p.cents)){
   recent.push(p.cents);if(recent.length>7)recent.shift();
   const sorted=[...recent].sort((a,b)=>a-b),c=sorted[Math.floor(sorted.length/2)];
   lastPitch={c,t,hz:440*2**((c-6900)/1200)};
   if(!points.length||!points.at(-1)||t-points.at(-1).t>=.085)points.push({c:p.cents,t});
  }else if(points.length&&points.at(-1)&&t-points.at(-1).t>.22){points.push(null);recent=[]}
  if(points.length>1300)points.splice(0,points.length-1300);
  draw();
 }
 function showRanking(r,final){
  const root=$id('practiceTopFive25');root.replaceChildren();
  if(!r?.ranking?.length){if(final)set('practiceVerdict25','النتيجة غير محسومة. اقرأ جملة أطول بصوت منفرد مع صعود وهبوط وقفلة واضحة.');return}
  const list=r.ranking.slice(0,5),top=list[0].s,weights=r.ranking.map(x=>Math.exp(Math.max(-18,Math.min(0,(x.s-top)*4)))),sum=weights.reduce((a,b)=>a+b,0)||1;
  list.forEach((x,i)=>{
   const row=document.createElement('div');row.className='practiceRank25';
   const name=document.createElement('b');name.textContent=modes[x.id].name;
   const percent=document.createElement('span');percent.textContent=Math.round(weights[i]*100/sum)+'٪';
   const bar=document.createElement('i');bar.style.width=Math.round(weights[i]*100/sum)+'%';
   row.append(name,percent,bar);root.append(row);
  });
  const name=r.out?.length?modes[r.out[0].id].name:null;
  set('practiceVerdict25',!name?'النتيجة غير محسومة؛ البدائل المعروضة للمقارنة فقط.':r.weak||r.mixed||r.conflict?'الأقرب '+name+'، لكن الترجيح غير محسوم. قارن السماع وأعد جملة أوضح.':'الأقرب من صوتك '+name+'. هذا ترجيح صوتي ولا يثبت إتقان مقام الأداء المختار.');
 }
 function tick(s){
  if(session!==s||s.finishing)return;
  const t=(performance.now()-s.began)/1000;
  s.analyser.getFloatTimeDomainData(s.pcm);
  const p=s.pitch.read(s.pcm,s.pcm.length-s.pitch.size);
  frames.push(p);pitchFrame(p,t);set('practiceClock25',clock(t));
  if(t-liveResultAt>.85){liveResultAt=t;if(frames.length>100)showRanking(detectPitch(frames.slice(-Math.round(30/hop))),false)}
  if(t>=300)finish();
 }
 async function start(){
  if(session||busy||!text)return;
  if(!navigator.mediaDevices?.getUserMedia||!window.isSecureContext||!window.MediaRecorder||!AC){
   set('practiceStatus25','الميكروفون أو التسجيل غير متاح هنا. افتح الموقع في متصفح حديث عبر HTTPS.');return;
  }
  stop();resetAudio();points=[];frames=[];recent=[];lastPitch=null;elapsed=0;liveResultAt=0;draw(true);
  const id=++generation,button=$id('practiceRecord25');button.disabled=true;set('practiceStatus25','أطلب إذن الميكروفون…');
  let stream,ac;
  try{
   stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:{ideal:1},echoCancellation:false,noiseSuppression:false,autoGainControl:false},video:false});
   if(id!==generation){stream.getTracks().forEach(t=>t.stop());return}
   ac=new AC();await ac.resume();if(id!==generation){stream.getTracks().forEach(t=>t.stop());ac.close();return}
   const src=ac.createMediaStreamSource(stream),analyser=ac.createAnalyser(),pitch=makePitch(ac.sampleRate,.0025);
   analyser.fftSize=Math.min(32768,Math.max(2048,2**Math.ceil(Math.log2(pitch.size))));
   src.connect(analyser);
   const type=['audio/webm;codecs=opus','audio/mp4','audio/webm'].find(x=>MediaRecorder.isTypeSupported(x));
   const rec=new MediaRecorder(stream,type?{mimeType:type}:undefined);
   const s={stream,ac,src,analyser,pitch,rec,pcm:new Float32Array(analyser.fftSize),chunks:[],began:performance.now(),finishing:false};
   rec.ondataavailable=e=>{if(e.data?.size)s.chunks.push(e.data)};
   rec.onerror=()=>{if(session===s){stop();set('practiceStatus25','انقطع التسجيل. حاول مجددًا.')}};
   rec.onstop=()=>finalize(s,id);
   session=s;rec.start(1000);s.timer=setInterval(()=>tick(s),Math.round(hop*1000));
   stream.getAudioTracks()[0].onended=()=>{if(session===s)finish()};
   button.disabled=false;set('practiceRecord25','أنهِ القراءة والتحليل');set('practiceStatus25','أسجّل صوتك باستمرار على جهازك.');
  }catch(e){
   stream?.getTracks().forEach(t=>t.stop());ac?.close().catch(()=>{});
   if(id===generation){button.disabled=false;set('practiceRecord25','ابدأ القراءة والتسجيل');set('practiceStatus25',e.name==='NotAllowedError'?'اسمح للميكروفون من إعدادات المتصفح.':'تعذّر تشغيل التسجيل. حاول في متصفح حديث أو أغلق تطبيقًا يستخدم الميكروفون.')}
  }
 }
 function finish(){
  const s=session;if(!s||s.finishing)return;
  s.finishing=true;clearInterval(s.timer);$id('practiceRecord25').disabled=true;set('practiceStatus25','أحلّل التسجيل…');
  for(const track of s.stream.getTracks())track.onended=null;
  try{s.rec.stop()}catch{stop();set('practiceStatus25','تعذّر إنهاء التسجيل.')}
 }
 async function finalize(s,id){
  if(id!==generation||session!==s)return;
  session=null;release(s,false);
  const recording=new Blob(s.chunks,{type:s.rec.mimeType||'audio/webm'});
  if(!recording.size){s.ac.close().catch(()=>{});set('practiceStatus25','لم يُحفظ صوت واضح. حاول مجددًا.');$id('practiceRecord25').disabled=false;return}
  raw=recording;audioUrl=URL.createObjectURL(recording);
  $id('practiceAudio25').src=audioUrl;$id('practiceResult25').hidden=false;
  try{
   const buf=await s.ac.decodeAudioData(await recording.arrayBuffer());
   if(id!==generation)return;
   clip={data:Float32Array.from(buf.getChannelData(0)),rate:buf.sampleRate};
   await new Promise(resolve=>setTimeout(resolve,0));
   const r=detectPitch(frames,true);showRanking(r,true);
   set('practiceStatus25','انتهت القراءة. اسمع تسجيلك وراجع النتيجة أدناه.');
  }catch{set('practiceVerdict25','اكتمل التسجيل، لكن تعذّر تحليل هذا التنسيق في المتصفح. يمكنك سماعه، ولا يتوفر تحويل MP3 لهذه المحاولة.');$id('practiceSave25').disabled=$id('practiceDownload25').disabled=true;set('practiceStatus25','تعذّر تحليل التسجيل.')}
  finally{s.ac.close().catch(()=>{});if(id===generation){$id('practiceRecord25').disabled=false;set('practiceRecord25','سجّل قراءة جديدة');draw(true);$id('practiceResult25').scrollIntoView({block:'nearest'})}}
 }
 async function readyMp3(){
  if(mp3)return mp3;if(!raw||!clip)throw Error('missing');
  const title=(text.name+' · قراءتي').slice(0,100);
  const prepared=await mp3Save18.prepareExternal(clip,raw,title,n=>set('practiceSaveStatus25','تحويل MP3: '+n+'٪'));
  mp3=prepared.blob;return mp3;
 }
 async function action(saveLocal){
  if(busy)return;busy=true;
  const button=$id(saveLocal?'practiceSave25':'practiceDownload25');button.disabled=true;
  set('practiceSaveStatus25','أجهّز MP3 على جهازك…');
  try{
   const blob=await readyMp3();
   if(saveLocal){
    if(blob.size>100*1048576)throw Error('size');
    try{await navigator.storage?.persist?.()}catch{}
    const item={id:uid5(),type:'recording',name:(text.name+' · قراءتي').slice(0,120),at:Date.now(),size:blob.size,length:clip.data.length/clip.rate,textId:text.id,maqamId:text.maqamId};
    const permanent=await vault5.put(item,blob);saved=true;
    set('practiceSaveStatus25',permanent?'حُفظ التسجيل في مكتبتي على هذا الجهاز.':'الحفظ الدائم غير متاح. نزّل MP3 أو أنشئ نسخة احتياطية الآن.');
    button.disabled=true;
  }else{
    saveAs5(blob,(text.name+'-قراءتي').replace(/[\\/:*?"<>|]/g,'_').slice(0,90)+'.mp3');
    set('practiceSaveStatus25','تم تجهيز ملف MP3.');
  }
  }catch(e){set('practiceSaveStatus25',e.message==='size'?'المقطع أكبر من حد الحفظ المحلي (100 م.ب). نزّل MP3 مباشرة.':'تعذّر تحويل الصوت إلى MP3. جرّب مقطعًا أقصر أو متصفحًا حديثًا.')}
  finally{busy=false;if(!saveLocal||!saved)button.disabled=false}
 }
 $id('practiceBack25').onclick=()=>switchTo('texts23');
 $id('practiceDiscover25').onclick=()=>setGoal(false);
 $id('practiceGoal25').onclick=()=>setGoal(true);
 $id('practiceModeSelect25').onchange=$id('practiceBase25').onchange=()=>draw(true);
 $id('practiceBaseFromVoice25').onclick=()=>{
  if(!lastPitch){set('practiceCue25','اقرأ نغمة واضحة أولًا ثم اضغط الزر.');return}
  let hz=lastPitch.hz;while(hz>450)hz/=2;while(hz<70)hz*=2;
  $id('practiceBase25').value=hz.toFixed(1);draw(true);
 };
 $id('practiceRecord25').onclick=()=>session?finish():start();
 $id('practiceSave25').onclick=()=>action(true);
 $id('practiceDownload25').onclick=()=>action(false);
 $id('practiceAgain25').onclick=start;
 for(const [i,m] of s6List.entries()){
  const opt=document.createElement('option');opt.value=i;opt.textContent=m.name;$id('practiceModeSelect25').append(opt);
 }
 window.addEventListener('pagehide',stop);
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&session)finish()});
 window.addEventListener('resize',()=>draw(true));
 return {open,stop};
})();
