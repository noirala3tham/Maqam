(()=>{'use strict';
const refs=window.MAQAM_LEARNING_REFERENCES||{},examples=window.MAQAM_EXAMPLES27||[];
const names={bayati:'بياتي',rast:'راست',hijaz:'حجاز',nahawand:'نهاوند',saba:'صبا',kurd:'كرد',ajam:'عجم',sikah:'سيكاه'};
const keys=['bayati','hijaz','rast','saba','nahawand','kurd','ajam','sikah','nikriz'];
let active=null;
function stop(){if(active){active.pause();active=null}}
function contour(ref){
 const pts=ref.points.filter(p=>p[0]>=ref.start&&p[0]<=ref.end&&Number.isFinite(p[1]));
 if(pts.length<2)return '<div class="refNoTrace">لا يتوفر مسار صوتي لهذا المقطع.</div>';
 const values=pts.map(p=>p[1]).sort((a,b)=>a-b),lo=values[Math.floor(values.length*.04)]-85,hi=values[Math.floor(values.length*.96)]+85,span=Math.max(220,hi-lo);
 const xy=p=>[772-(p[0]-ref.start)/(ref.end-ref.start)*744,250-(Math.max(lo,Math.min(hi,p[1]))-lo)/span*202];
 const path=pts.map((p,i)=>{const [x,y]=xy(p);return (i&&p[0]-pts[i-1][0]<.55?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)}).join(' ');
 const nearest=t=>pts.reduce((best,p)=>Math.abs(p[0]-t)<Math.abs(best[0]-t)?p:best,pts[0]);
 const marks=ref.markers.map((t,i)=>{const [x,y]=xy(nearest(t));return '<g class="refMarkGroup refMark'+i+'" data-ref-index="'+i+'" tabindex="0" role="button" aria-label="استمع إلى الموضع '+(i+1)+'"><circle class="refMarkerHalo" cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="17"/><circle class="refMarker" cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="9"/><text x="'+x.toFixed(1)+'" y="'+(y+4).toFixed(1)+'" text-anchor="middle">'+(i+1)+'</text></g>'}).join('');
 const lines=[65,125,185,245].map(y=>'<path d="M28 '+y+'H772" class="refGrid"/>').join('');
 return '<svg viewBox="0 0 800 300" preserveAspectRatio="none" role="img" aria-label="مسار الطبقة في التلاوة؛ الزمن من اليمين إلى اليسار"><defs><linearGradient id="refTraceGradient" x1="0" x2="1"><stop stop-color="#c8a886"/><stop offset="1" stop-color="#92afc2"/></linearGradient></defs>'+lines+'<text class="refAxisText" x="760" y="27" text-anchor="end">طبقة أعلى</text><text class="refAxisText" x="760" y="277" text-anchor="end">طبقة أخفض</text><path d="'+path+'" class="refPathGlow"/><path d="'+path+'" class="refPath"/>'+marks+'<line class="refCursor" x1="772" x2="772" y1="42" y2="255"/><circle class="refPlayhead" cx="772" cy="245" r="7"/></svg>';
}
function build(host,key){
 stop();host.replaceChildren();const ref=refs[key],sample=examples.find(x=>x.id===ref?.id);
 if(!ref||!sample||!ref.points?.length){host.hidden=true;return}
 host.hidden=false;
 const card=document.createElement('div');card.className='refCard';
 const head=document.createElement('div');head.className='refHead';
 const h=document.createElement('h3');h.textContent='تعلّم من تلاوة حقيقية';
 const small=document.createElement('p');small.textContent=sample.title+' · مقتطف من تسجيلات المكتبة';
 head.append(h,small);
 const plot=document.createElement('div');plot.className='refPlot';plot.innerHTML=contour(ref);
 const labels=document.createElement('div');labels.className='refPlotLabels';labels.innerHTML='<span>بداية المقطع</span><span>نهايته</span>';
 const buttons=document.createElement('div');buttons.className='refPoints';
 const explain=document.createElement('p');explain.className='refExplain';explain.setAttribute('role','status');
 const audio=document.createElement('audio');audio.preload='metadata';audio.playsInline=true;audio.src='./audio/'+encodeURIComponent(sample.id)+'.mp3';
 const play=document.createElement('button');play.type='button';play.className='refPlay';play.textContent='▶ استمع إلى المقطع';
 const maqamCues={
  bayati:'استمع إلى لون البياتي في الجملة الأولى، وخصوصًا المسافة بين درجة الاستقرار والدرجة التالية؛ قارنها بمثال آخر من البياتي.',
  rast:'أنصت إلى جنس الراست ودرجة ثالثته المميزة، ثم لاحظ مواضع الاستقرار والعودة إليها.',
  hijaz:'أنصت إلى توتر الحجاز في بداية الجنس، ولاحظ المسافة الواسعة المميزة بين درجتيه الثانية والثالثة.',
  nahawand:'انتبه لطابع الجنس مع الثالثة الصغيرة وكيف تعود الجملة إلى درجة الاستقرار.',
  saba:'انتبه إلى طابع الصبا في الجنس الأول، ثم قارن طريقة الجملة في الاستقرار مع أمثلة الصبا الأخرى.',
  kurd:'استمع إلى الدرجة الثانية المنخفضة في جنس الكرد وطريقة العودة إلى القرار.',
  ajam:'استمع إلى الثالثة الكبيرة في جنس العجم وإحساسه المشرق عند الاستقرار.',
  sikah:'أنصت إلى درجة استقرار السيكاه المميزة ونبرة الجنس المحيطة بها.'
 };
 const nearest=t=>ref.points.reduce((best,p)=>Math.abs(p[0]-t)<Math.abs(best[0]-t)?p:best,ref.points[0]);
 const motion=t=>{const before=nearest(Math.max(ref.start,t-.42))[1],after=nearest(Math.min(ref.end,t+.42))[1],d=after-before;return d>90?'صعود واضح في طبقة الصوت':d< -90?'هبوط واضح في طبقة الصوت':'استقرار نسبي في الطبقة'};
 const desc=ref.markers.map((t,i)=>['عند البداية','في وسط الجملة','عند النهاية'][i]+' · '+motion(t)+'. استمع لهذا الموضع وقارن ما قبله بما بعده.');
 const labels3=['١ · البداية','٢ · وسط الجملة','٣ · النهاية'];
 const picks=ref.markers.map((t,i)=>{const b=document.createElement('button');b.type='button';b.innerHTML='<b>'+labels3[i]+'</b><small>'+motion(t)+'</small>';b.onclick=()=>{picks.forEach(x=>x.classList.remove('selected'));plot.querySelectorAll('.refMarkGroup').forEach(x=>x.classList.remove('active'));b.classList.add('selected');plot.querySelector('.refMark'+i)?.classList.add('active');explain.textContent=desc[i];start(Math.max(ref.start,t-.3))};buttons.append(b);return b});
 plot.querySelectorAll('.refMarkGroup').forEach((g,i)=>{g.addEventListener('click',()=>picks[i].click());g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();picks[i].click()}})});
 function start(t){document.getElementById('exampleAudio27')?.pause();if(active&&active!==audio)active.pause();active=audio;const seek=()=>{try{audio.currentTime=t}catch{}};if(audio.readyState>=1)seek();else audio.addEventListener('loadedmetadata',seek,{once:true});audio.play().then(()=>play.textContent='Ⅱ إيقاف مؤقت').catch(()=>{explain.textContent='تعذّر تشغيل الملف. تحقق من الاتصال ثم حاول مجددًا.'})}
 play.onclick=()=>{if(!audio.paused){audio.pause();return}start(audio.currentTime>=ref.end-.1||audio.currentTime<ref.start?ref.start:audio.currentTime)};
 audio.ontimeupdate=()=>{const ratio=Math.max(0,Math.min(1,(audio.currentTime-ref.start)/(ref.end-ref.start)));const dot=plot.querySelector('.refPlayhead');if(dot)dot.setAttribute('cx',(772-744*ratio).toFixed(1));const cursor=plot.querySelector('.refCursor');if(cursor){cursor.setAttribute('x1',(772-744*ratio).toFixed(1));cursor.setAttribute('x2',(772-744*ratio).toFixed(1))}if(audio.currentTime>=ref.end){audio.pause();audio.currentTime=ref.start}};
 audio.onpause=()=>play.textContent='▶ استمع إلى المقطع';
 audio.onerror=()=>explain.textContent='تعذّر تحميل المقطع حاليًا.';
 explain.textContent='اختر علامة على المسار لسماع موضعها ومعرفة حركة الطبقة فيه.';
 const cue=document.createElement('div');cue.className='refMaqamCue';cue.innerHTML='<span>دليل الاستماع</span><strong>لماذا '+names[key]+'؟</strong><p></p>';cue.querySelector('p').textContent=maqamCues[key]||'قارن طابع الجملة وأماكن استقرارها مع أمثلة المقام الأخرى.';
 const caveat=document.createElement('p');caveat.className='refCaveat';caveat.textContent='تصنيف المقام مأخوذ من المكتبة. الخط يوضح حركة الطبقة تقديريًا ولا يثبت المقام وحده؛ استمع إلى المسافات ومواضع الاستقرار.';
 card.append(head,plot,labels,buttons,explain,cue,play,caveat,audio);host.append(card);
}
document.getElementById('exampleAudio27')?.addEventListener('play',stop);
window.referenceGuide={lesson:id=>build(document.getElementById('lessonReferenceGuide'),keys[id]),library:key=>build(document.getElementById('libraryReferenceGuide'),key),stop};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
window.addEventListener('pagehide',stop);
window.referenceGuide.lesson(typeof chosen==='number'?chosen:0);
})();
