(()=>{'use strict';
const refs=window.MAQAM_LEARNING_REFERENCES||{},examples=window.MAQAM_EXAMPLES27||[];
const names={bayati:'بياتي',rast:'راست',hijaz:'حجاز',nahawand:'نهاوند',saba:'صبا',kurd:'كرد',ajam:'عجم',sikah:'سيكاه'};
const keys=['bayati','hijaz','rast','saba','nahawand','kurd','ajam','sikah','nikriz'];
const cues={
 bayati:'استمع إلى طابع جنس البياتي، وخاصة المسافة بين درجة الاستقرار والدرجة الثانية. قارنها بتلاوة أخرى من المكتبة.',
 rast:'أنصت إلى درجة الثالثة المميزة في جنس الراست وإلى مواضع العودة إلى القرار.',
 hijaz:'أنصت إلى المسافة الواسعة المميزة داخل جنس الحجاز، مع الدرجة الثانية المنخفضة.',
 nahawand:'انتبه إلى الثالثة الصغيرة في الجنس وإحساس العودة إلى درجة الاستقرار.',
 saba:'انتبه إلى لون الصبا في الجنس الأول وطريقة استقرار الجملة، ثم قارنها بمثال آخر.',
 kurd:'استمع إلى الدرجة الثانية المنخفضة في جنس الكرد وكيفية استقرار الجملة.',
 ajam:'استمع إلى الثالثة الكبيرة في جنس العجم وإلى نبرة الاستقرار.',
 sikah:'أنصت إلى قرار السيكاه المميز وحركة الدرجات من حوله.'
};
const cache=new Map();
let active=null,sequence=0;
const clock=t=>{t=Math.max(0,Math.floor(t||0));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')};
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
function stop(){if(active){active.audio.pause();active.cleanup();active=null}}
async function fetchContour(id){
 if(cache.has(id))return cache.get(id);
 const response=await fetch('./audio-contours/'+encodeURIComponent(id)+'.json');
 if(!response.ok)throw Error('contour');
 const obj=await response.json();
 if(!Array.isArray(obj.points)||!Number.isFinite(obj.duration)||obj.duration<=0)throw Error('contour');
 cache.set(id,obj);return obj;
}
function scopePoints(points,a,b,max=750){
 const list=points.filter(p=>p[0]>=a&&p[0]<=b);
 if(list.length<=max)return list;
 const step=Math.ceil(list.length/max),out=[];
 for(let i=0;i<list.length;i+=step){const chunk=list.slice(i,i+step),voices=chunk.map(p=>p[1]).filter(Number.isFinite).sort((x,y)=>x-y);out.push([chunk[Math.floor(chunk.length/2)][0],voices.length?voices[Math.floor(voices.length/2)]:null,Math.max(...chunk.map(p=>p[2]||0))])}
 return out;
}
function plotMarkup(points,a,b,selected,len,detail=false){
 const list=scopePoints(points,a,b,detail?700:900);
 const voiced=list.map(p=>p[1]).filter(Number.isFinite).sort((x,y)=>x-y);
 if(!list.length||!voiced.length)return '<div class="refNoTrace">لا توجد طبقة صوتية واضحة في هذا الموضع. جرّب موضعًا آخر.</div>';
 const lo=voiced[Math.floor(voiced.length*.05)]-120,hi=voiced[Math.floor(voiced.length*.95)]+120,span=Math.max(360,hi-lo);
 const x=t=>772-clamp((t-a)/(b-a),0,1)*744;
 const y=c=>250-(clamp(c,lo,lo+span)-lo)/span*200;
 let path='',prev=null;
 for(const p of list){if(!Number.isFinite(p[1])){prev=null;continue}const join=prev&&p[0]-prev<Math.max(1.2,(b-a)/list.length*3);path+=(join?'L':'M')+x(p[0]).toFixed(1)+' '+y(p[1]).toFixed(1);prev=p[0]}
 const wave=list.filter((_,i)=>i%Math.max(1,Math.ceil(list.length/240))===0).map(p=>'<line class="refWave" x1="'+x(p[0]).toFixed(1)+'" x2="'+x(p[0]).toFixed(1)+'" y1="260" y2="'+(260-(p[2]||0)*50).toFixed(1)+'"/>').join('');
 const area=detail?'':'<rect class="refSelection" x="'+x(Math.min(b,selected+len)).toFixed(1)+'" y="30" width="'+Math.abs(x(selected)-x(Math.min(b,selected+len))).toFixed(1)+'" height="235" rx="9"/>';
 const grids=[60,125,190,255].map(v=>'<path class="refGrid" d="M28 '+v+'H772"/>').join('');
 return '<svg viewBox="0 0 800 300" preserveAspectRatio="none" role="img" aria-label="'+(detail?'تفصيل الجملة المختارة':'حركة طبقة الصوت في كامل التسجيل؛ الزمن من اليمين إلى اليسار')+'"><defs><linearGradient id="refTraceGradient" x1="0" x2="1"><stop stop-color="#d9bb92"/><stop offset="1" stop-color="#9dc6d1"/></linearGradient></defs>'+grids+area+wave+'<path class="refPathGlow" d="'+path+'"/><path class="refPath" d="'+path+'"/><line class="refCursor" x1="772" x2="772" y1="34" y2="265"/><circle class="refPlayhead" cx="772" cy="250" r="7"/></svg>';
}
function motion(points,t){
 const band=(a,b)=>points.filter(p=>p[0]>=a&&p[0]<=b&&Number.isFinite(p[1])).map(p=>p[1]).sort((x,y)=>x-y);
 const before=band(Math.max(0,t-2),t),after=band(t,Math.min(points.at(-1)?.[0]||t+2,t+2));
 if(!before.length||!after.length)return 'الموضع هادئ أو يصعب قياس طبقة الصوت فيه.';
 const delta=after[Math.floor(after.length/2)]-before[Math.floor(before.length/2)];
 return delta>95?'صعود في الطبقة بعد هذا الموضع.':delta< -95?'هبوط في الطبقة بعد هذا الموضع.':'استقرار نسبي للطبقة حول هذا الموضع.';
}
async function build(host,key,sample){
 const ticket=++sequence;stop();host.replaceChildren();
 const item=sample||examples.find(x=>x.maqam===key);
 if(!item){host.hidden=true;return}
 host.hidden=false;
 const card=document.createElement('div');card.className='refCard refFullCard';
 card.innerHTML='<div class="refHead"><h3>استمع وتتبّع التلاوة كاملة</h3><p></p></div><div class="refGuideStatus" role="status">أحمّل مسار التسجيل…</div><div class="refChartBody" hidden><div class="refChartTitle"><strong>التسجيل كاملًا</strong><span class="refDuration"></span></div><div class="refPlot refOverview"></div><div class="refPlotLabels"><span>البداية</span><span>النهاية</span></div><div class="refChartTitle"><strong>تفصيل الجملة المختارة</strong><span class="refWindowTime"></span></div><div class="refPlot refZoom"></div><div class="refSegmentControls"><label>ابدأ من <input class="refPosition" type="range" min="0" step=".5"><span class="refPositionTime"></span></label><label>طول الجملة <select class="refLength"><option value="10">10 ثوانٍ</option><option value="15" selected>15 ثانية</option><option value="25">25 ثانية</option><option value="40">40 ثانية</option></select></label></div><p class="refExplain" role="status"></p><div class="refMaqamCue"><span>دليل الاستماع</span><strong></strong><p></p></div><div class="refGuideActions"><button type="button" class="refPlay">▶ استمع من هنا</button><button type="button" class="refImitate">تدرّب على هذه الجملة ←</button></div><p class="refCaveat">هذه قياسات تقريبية لطبقة الصوت وحضور الصوت في كامل الملف. تصنيف المقام من المكتبة؛ المنحنى وحده لا يثبت المقام، وقد تتغير المقامات داخل التلاوة الطويلة.</p></div>';
 card.querySelector('.refHead p').textContent=item.title+' · '+names[key];
 host.append(card);
 let data;
 try{data=await fetchContour(item.id)}catch{if(ticket===sequence)card.querySelector('.refGuideStatus').textContent='تعذّر تحميل مسار هذا التسجيل. يمكنك تشغيل التلاوة من القائمة وتجربة تسجيل آخر.';return}
 if(ticket!==sequence)return;
 const points=data.points,duration=data.duration;
 let start=0,len=15;
 const audio=host.id==='libraryReferenceGuide'?document.getElementById('exampleAudio27'):document.createElement('audio');
 const own=host.id!=='libraryReferenceGuide';
 if(own){audio.className='refGuideAudio';audio.controls=true;audio.preload='none';card.append(audio)}
 const source='./audio/'+encodeURIComponent(item.id)+'.mp3';
 const ensureSource=()=>{if(audio.getAttribute('src')!==source)audio.src=source};
 const overview=card.querySelector('.refOverview'),zoom=card.querySelector('.refZoom'),status=card.querySelector('.refGuideStatus'),body=card.querySelector('.refChartBody');
 const position=card.querySelector('.refPosition'),durationSelect=card.querySelector('.refLength'),explain=card.querySelector('.refExplain'),play=card.querySelector('.refPlay'),imitate=card.querySelector('.refImitate');
 status.hidden=true;body.hidden=false;
 card.querySelector('.refDuration').textContent=clock(duration);
 card.querySelector('.refMaqamCue strong').textContent='ما الذي أسمعه في '+names[key]+'؟';
 card.querySelector('.refMaqamCue p').textContent=cues[key]||'قارن المسافات بين الدرجات ومواضع الاستقرار مع أمثلة أخرى.';
 function updateCursor(){
  const t=audio.currentTime||0;
  for(const [el,a,b] of [[overview,0,duration],[zoom,start,Math.min(duration,start+len)]]){
   const x=(772-744*clamp((t-a)/(b-a||1),0,1)).toFixed(1);
   el.querySelectorAll('.refCursor').forEach(node=>{node.setAttribute('x1',x);node.setAttribute('x2',x)});
   el.querySelector('.refPlayhead')?.setAttribute('cx',x);
  }
  play.textContent=audio.paused?'▶ استمع من هنا':'Ⅱ إيقاف مؤقت';
 }
 function draw(){
  start=clamp(start,0,Math.max(0,duration-2));
  const end=Math.min(duration,start+len);
  overview.innerHTML=plotMarkup(points,0,duration,start,len);
  zoom.innerHTML=plotMarkup(points,start,end,start,len,true);
  card.querySelector('.refWindowTime').textContent=clock(start)+' – '+clock(end);
  card.querySelector('.refPositionTime').textContent=clock(start);
  position.max=Math.max(0,duration-1);position.value=start;
  explain.textContent=clock(start)+' · '+motion(points,start)+' استمع إلى الجملة ثم ردّدها بصوتك.';
  updateCursor();
 }
 function onOverview(event){
  const svg=overview.querySelector('svg');if(!svg)return;
  const r=svg.getBoundingClientRect();start=clamp((r.right-event.clientX)/r.width*duration,0,Math.max(0,duration-1));if(audio.getAttribute('src')===source)audio.currentTime=start;draw();
 }
 const onTime=()=>updateCursor(),onPause=()=>updateCursor();
 audio.addEventListener('timeupdate',onTime);audio.addEventListener('play',onPause);audio.addEventListener('pause',onPause);
 overview.addEventListener('click',onOverview);
 position.oninput=()=>{start=+position.value;if(audio.getAttribute('src')===source)audio.currentTime=start;draw()};
 durationSelect.onchange=()=>{len=+durationSelect.value;draw()};
 play.onclick=async()=>{if(!audio.paused){audio.pause();return}ensureSource();if(audio.currentTime<start||audio.currentTime>start+len)audio.currentTime=start;try{await audio.play()}catch{explain.textContent='تعذّر تشغيل التسجيل. تحقق من اتصالك وحاول مرة أخرى.'}};
 imitate.onclick=async()=>{if(typeof studio5==='undefined'||!studio5.fromExampleSegment){explain.textContent='المحاكاة غير متاحة الآن.';return}audio.pause();imitate.disabled=true;try{await studio5.fromExampleSegment(item,start,Math.min(len,duration-start),duration)}catch{explain.textContent='تعذّر فتح الجملة في المحاكاة. اختر موضعًا آخر ثم حاول مجددًا.'}finally{imitate.disabled=false}};
 active={audio,cleanup:()=>{audio.removeEventListener('timeupdate',onTime);audio.removeEventListener('play',onPause);audio.removeEventListener('pause',onPause);if(own){audio.pause();audio.removeAttribute('src')}}};
 draw();
}
window.referenceGuide={lesson:id=>build(document.getElementById('lessonReferenceGuide'),keys[id]),library:(key,sample)=>build(document.getElementById('libraryReferenceGuide'),key,sample),stop};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
window.addEventListener('pagehide',stop);
window.referenceGuide.lesson(typeof chosen==='number'?chosen:0);
})();
