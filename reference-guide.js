(()=>{'use strict';
const refs=window.MAQAM_LEARNING_REFERENCES||{},examples=window.MAQAM_EXAMPLES27||[];
const names={bayati:'بياتي',rast:'راست',hijaz:'حجاز',nahawand:'نهاوند',saba:'صبا',kurd:'كرد',ajam:'عجم',sikah:'سيكاه'};
const keys=['bayati','hijaz','rast','saba','nahawand','kurd','ajam','sikah','nikriz'];
let active=null;
function stop(){if(active){active.pause();active=null}}
function contour(ref){
 const pts=ref.points.filter(p=>p[0]>=ref.start&&p[0]<=ref.end&&Number.isFinite(p[1]));
 if(pts.length<2)return '';
 const low=Math.min(...pts.map(p=>p[1]))-80,high=Math.max(...pts.map(p=>p[1]))+80,span=high-low||1;
 const xy=p=>[12+(p[0]-ref.start)/(ref.end-ref.start)*676,150-(p[1]-low)/span*130];
 const path=pts.map((p,i)=>{let [x,y]=xy(p);return (i&&p[0]-pts[i-1][0]<.55?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)}).join(' ');
 const point=t=>xy(pts.reduce((best,p)=>Math.abs(p[0]-t)<Math.abs(best[0]-t)?p:best,pts[0]));
 const dots=ref.markers.map((t,i)=>{const [x,y]=point(t);return '<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="5" class="refMarker refMarker'+i+'"/>'}).join('');
 return '<svg viewBox="0 0 700 165" preserveAspectRatio="none" role="img" aria-label="مسار ارتفاع صوت القارئ وانخفاضه عبر المقطع"><path d="M12 82H688" class="refGrid"/><path d="'+path+'" class="refPath"/>'+dots+'<circle class="refPlayhead" cx="12" cy="82" r="6"/></svg>';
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
 const desc=[
  'اسمع طبقة البداية أولًا، ثم لاحظ أين يتحرك صوت القارئ.',
  'تابع تغير الطبقة في وسط الجملة. أعد سماع هذا الموضع وقارنه بالبداية.',
  'لاحظ كيف انتهت الجملة، ثم حاول تكرار حركتها بصوتك.'
 ];
 const labels3=['١ · البداية','٢ · وسط الجملة','٣ · النهاية'];
 const picks=ref.markers.map((t,i)=>{const b=document.createElement('button');b.type='button';b.textContent=labels3[i];b.onclick=()=>{picks.forEach(x=>x.classList.remove('selected'));b.classList.add('selected');explain.textContent=desc[i];start(Math.max(ref.start,t-(i===2?2:.25)))};buttons.append(b);return b});
 function start(t){document.getElementById('exampleAudio27')?.pause();if(active&&active!==audio)active.pause();active=audio;const seek=()=>{try{audio.currentTime=t}catch{}};if(audio.readyState>=1)seek();else audio.addEventListener('loadedmetadata',seek,{once:true});audio.play().then(()=>play.textContent='Ⅱ إيقاف مؤقت').catch(()=>{explain.textContent='تعذّر تشغيل الملف. تحقق من الاتصال ثم حاول مجددًا.'})}
 play.onclick=()=>{if(!audio.paused){audio.pause();return}start(audio.currentTime>=ref.end-.1||audio.currentTime<ref.start?ref.start:audio.currentTime)};
 audio.ontimeupdate=()=>{const ratio=Math.max(0,Math.min(1,(audio.currentTime-ref.start)/(ref.end-ref.start)));const dot=plot.querySelector('.refPlayhead');if(dot)dot.setAttribute('cx',(12+676*ratio).toFixed(1));if(audio.currentTime>=ref.end){audio.pause();audio.currentTime=ref.start}};
 audio.onpause=()=>play.textContent='▶ استمع إلى المقطع';
 audio.onerror=()=>explain.textContent='تعذّر تحميل المقطع حاليًا.';
 explain.textContent='اضغط على أي موضع لسماعه، ثم تتبّع صعود الصوت وهبوطه بعينيك.';
 const caveat=document.createElement('p');caveat.className='refCaveat';caveat.textContent='الخط تقدير لارتفاع الصوت من التسجيل؛ اسم المقام هو تصنيف الملف في المكتبة، ولا يكفي شكل الخط وحده لتحديد المقام.';
 card.append(head,plot,labels,buttons,explain,play,caveat,audio);host.append(card);
}
document.getElementById('exampleAudio27')?.addEventListener('play',stop);
window.referenceGuide={lesson:id=>build(document.getElementById('lessonReferenceGuide'),keys[id]),library:key=>build(document.getElementById('libraryReferenceGuide'),key),stop};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
window.addEventListener('pagehide',stop);
window.referenceGuide.lesson(typeof chosen==='number'?chosen:0);
})();
