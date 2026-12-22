'use strict';
const judge8=(()=>{
 let vec=null,round=0;
 const button=(name,fn)=>{const b=document.createElement('button');b.className='mini5';b.textContent=name;b.onclick=fn;return b};
 $('label8').innerHTML='<option value="">اختر مقامًا تعرفه</option>'+s6List.map((s,i)=>s.id==='panjgah'?'':'<option value="'+i+'">'+s.name+'</option>').join('');
 function paint(){
  const items=log6.data.examples8,list=$('examples8'),out=$('nearest8');
  list.replaceChildren();out.replaceChildren();
  $('examplesCount8').textContent='أمثلتي المدرَّبة · '+items.length+' / 120';
  for(const x of items.slice().reverse()){
   const row=document.createElement('div'),label=document.createElement('span');
   label.textContent=s6List[x.m].name+' · '+new Date(x.at).toLocaleDateString('ar');
   row.append(label,button('حذف',()=>{log6.data.examples8=items.filter(y=>y!==x);log6.saveIt();paint()}));list.append(row);
  }
  const ranks=nearest8(vec,items);
  const note=document.createElement('p');out.append(note);
  if(!vec){note.textContent='نحتاج إلى جملة أطول بنغمات مستقرة لاستخدام أمثلتك.';return}
  if(ranks.length<2){note.textContent='احفظ أمثلة معلومة لمقامين مختلفين على الأقل لتفعيل المقارنة الشخصية.';return}
  const [best,next]=ranks,near=best.score-next.score<.045;
  if(best.score<.63){note.textContent='لا يوجد تشابه كافٍ مع أمثلتك المحفوظة.';return}
  note.textContent=(near?'تقاربت الأمثلة في '+s6List[best.m].name+' و'+s6List[next.m].name+'.':'الأقرب بين أمثلتك هو '+s6List[best.m].name+'.')+(best.n<2?' لديك مثال واحد فقط لهذا المقام.':'')+' هذا تشابه مع تصنيفاتك الشخصية، ولا يثبت اسم المقام.';
  for(const x of ranks.slice(0,2))out.append(button('تدرّب على '+s6List[x.m].name,()=>ladder6.open(x.m)));
 }
 function add(m,d){
  if(!d)return false;
  const item={m,vec:Array.from(d),at:Date.now()};
  if(!validExample8(item))return false;
  const items=log6.data.examples8,existing=items.find(x=>x.vec.every((n,i)=>n===item.vec[i]));
  if(existing){existing.m=m;return false}
  items.push(item);if(items.length>120)items.shift();return true;
 }
 function ready(f){return !measures(f).why?descriptor(f):null}
 $('save8').onclick=()=>{
  if(!vec||$('label8').value===''){$('savedNote8').textContent='اختر المقام المعلوم بعد تحليل جملة واضحة.';return}
  const fresh=add(+$('label8').value,vec);log6.saveIt();paint();
  $('savedNote8').textContent=fresh?'حُفظت خصائص النغمة على جهازك دون ملف الصوت.':'المثال موجود. حدّثنا تصنيفه دون تكراره.';
 };
 $('learn8').onclick=async()=>{
  const id=++round;let n=0;$('learn8').disabled=true;
  try{
   const refs=(await vault5.items()).filter(x=>x.type==='ref'&&x.tag&&x.length<=300&&s6List.some(s=>s.name===x.tag)).slice(0,40);
   for(const [i,x] of refs.entries()){
    if(id!==round||tab!=='detect')break;
    $('savedNote8').textContent='تحليل المثال '+(i+1)+' من '+refs.length;
    try{
     const pcm=await studio5.storedPart6(x);if(id!==round||tab!=='detect')break;
     const d=ready(fileFrames(pcm,16000));if(add(s6List.findIndex(s=>s.name===x.tag),d))n++;
     await new Promise(r=>setTimeout(r,0));
    }catch{}
   }
   log6.saveIt();paint();$('savedNote8').textContent='أُضيف '+n+' من أمثلتك. نعتمد الجملة المحدّدة في التلاوات المصنّفة التي لا تتجاوز خمس دقائق، ونتجاوز المكرّر وغير الواضح.';
  }finally{$('learn8').disabled=false}
 };
 function show(r,frames){
  $('judge8').hidden=false;$('label8').value='';$('savedNote8').textContent='';
  $('consensus8').textContent=r.votes?'عدد الأجزاء المتداخلة الموافقة لترجيح المقطع الكامل هو '+r.support+' من '+r.votes.length+'. '+(r.conflict?'تباينت النتائج، استمع لجملة أقصر.':'هذا اختبار ثبات، ولا يمثّل نسبة دقّة.'):(r.ml?'يقارن النموذج ثماني عائلات مقامية. استخدم جملة أطول لمراجعة ثبات الترجيح.':'راجع النغمات والقرار قبل اختيار اسم المقام.');
  vec=ready(frames);$('save8').disabled=!vec;paint();
 }
 return {show,stop(){round++}};
})();


function plan8(events,items,now=Date.now()){
 const days=Array.from({length:7},(_,j)=>{const d=new Date(now);d.setDate(d.getDate()-6+j);return {d,n:events.filter(x=>new Date(x.at).toDateString()===d.toDateString()).length}});
 let streak=0;const date=new Date(now);if(!days[6].n)date.setDate(date.getDate()-1);
 const active=new Set(events.map(x=>new Date(x.at).toDateString()));
 while(active.has(date.toDateString())){streak++;date.setDate(date.getDate()-1)}
 const scales=events.filter(x=>x.type==='scale').slice(-10),ear=events.filter(x=>x.type==='ear').slice(-10);
 const misses=scales.filter(x=>x.hadMiss&&x.weak>=0&&x.weak<8&&x.drill!=='cross'&&x.drill!=='quarter');
 const weak=misses.reverse().map(e=>({...e,times:misses.filter(t=>t.m===e.m&&t.weak===e.weak).length})).sort((a,b)=>b.times-a.times)[0];
 const takes=items.filter(r=>r.type==='take'&&Number.isFinite(r.err)&&items.some(p=>p.id===r.parent&&p.type==='ref')).sort((a,b)=>b.at-a.at);
 const latest=takes[0],group=latest?takes.filter(x=>x.parent===latest.parent&&Math.abs(x.a-latest.a)<.025&&Math.abs(x.b-latest.b)<.025):[];
 return {days,streak,weak,scales,ear,group,latest};
}
async function coach8(){routine9();
 const rows=await vault5.items(),e=log6.data.events;suggest9(rows);
 const {days,streak,weak,scales,ear,group,latest}=plan8(e,rows);
 $('streak8').textContent=streak;$('week8').replaceChildren();$('work8').replaceChildren();$('trend8').replaceChildren();
 const max=Math.max(1,...days.map(d=>d.n));
 for(const p of days){
  const x=document.createElement('div'),b=document.createElement('b'),bar=document.createElement('i'),s=document.createElement('small');
  b.textContent=p.n;bar.style.height=3+Math.round(p.n*79/max)+'px';s.textContent=p.d.toLocaleDateString('ar',{weekday:'short'});x.append(b,bar,s);$('week8').append(x);
 }
 $('weekNote8').textContent=days.reduce((n,x)=>n+x.n,0)+' نشاطًا خلال آخر سبعة أيام. يُحسب كل سؤال سمعي أو تمرين سلّم أو محاولة محاكاة قابلة للمقارنة.';
 const tasks=[];
 function add(head,note,action,run){tasks.push({head,note,action,run})}
 function drill(id,k,x=0){ladder6.open(id);$('drill6').value=k;$('fromD6').value=x;ladder6.reset()}
 const resume=()=>{switchTo('studio');studio5.resume7(latest)};
 if(!log6.data.range)add('حدّد طبقتك المريحة','ابدأ بقياس قصير حتى نضع السلّم ضمن المدى الذي جرّبته. اضغط «قياس طبقتي ومدى صوتي» عند الاستعداد.','افتح قياس الطبقة',()=>{switchTo('ladder');$('cal6').scrollIntoView({block:'center'});$('cal6').focus()});
 if(weak){
  const degree=scaleName6[weak.weak];
  add('ثبّت '+degree+' في '+s6List[weak.m].name,'ظهر أكبر انحراف عند هذه الدرجة في '+weak.times+' من آخر '+scales.length+' تمارين. اسمعها ثم حافظ عليها ثانيتين.','تدرّب على الدرجة',()=>drill(weak.m,'hold',weak.weak));
 }
 if(latest&&latest.err>55)add('ارجع إلى موضع الاختلاف','بلغ فرق النغمة المعتاد في آخر محاولة '+latest.err+' سنت. استمع إلى الجزء المظلّل ثم أعد تسجيله بسرعة مريحة.','راجع آخر محاولة',resume);
 if(ear.length>=3&&ear.filter(x=>x.n===1).length/ear.length<.7)add('درّب أذنك على التمييز','أجبت بشكل صحيح عن '+ear.filter(x=>x.n===1).length+' من آخر '+ear.length+' أسئلة. استمع إلى القفلة قبل اختيار المقام.','اختبار السمع',()=>switchTo('training'));
 const k=log6.data.mode,complete=scales.filter(x=>x.m===k&&x.total>=8&&x.n===x.total).length;
 add(complete>=2?'ردّد جملة جديدة':'ابدأ بسلّم '+s6List[k].name,complete>=2?'أكملت تمرينين أو أكثر من ثماني درجات على الأقل في هذا المقام. جرّب ترتيبًا جديدًا للدرجات.':'اسمع السلّم كاملًا ثم ردّد من القرار إلى الجواب.','افتح السلّم',()=>drill(k,complete>=2?'random':'up'));
 add(latest?'كرّر جملتك الأخيرة':'اختر تلاوة قصيرة',latest?'قارن محاولتين لنفس الجملة مع الحفاظ على طبقة مريحة.':'اختر القارئ والسورة، ثم ابدأ بمحاكاة جملة قصيرة.','ابدأ المحاكاة',latest?resume:()=>switchTo('listen8'));
 add('ثلاثة أسئلة سمعية','ميّز مسار كل مقام بالسماع.','ابدأ الاختبار',()=>switchTo('training'));
 const first=tasks[0];$('why8').textContent=e.length?'التدريب المقترح الآن':'أول خطوة في تدريبك';$('advice8').textContent=first.head;$('coachNote8').textContent=first.note;$('go8').textContent=first.action;$('go8').onclick=first.run;
 for(const t of tasks.slice(1,4)){const b=document.createElement('button');b.textContent=t.head+' ←';b.onclick=t.run;$('work8').append(b)}
 if(!latest){$('trend8').textContent='سجّل محاولة في المحاكاة. بعد المقارنة ستظهر هنا نتائج الجملة وتاريخها.';return}
 const info=document.createElement('p'),d=group.length>1?group[1].err-latest.err:null;
 info.textContent=latest.name+' · '+clock(latest.a)+' – '+clock(latest.b)+' · '+(d===null?'كرّر هذا الجزء لقياس التغيّر.':!d?'الفرق مماثل للمحاولة السابقة.':(d>0?'انخفض الفرق بمقدار ':'زاد الفرق بمقدار ')+Math.abs(d)+' سنت عن المحاولة السابقة.');
 $('trend8').append(info);
 for(const row of group.slice(0,6)){
  const b=document.createElement('button'),text=document.createElement('span'),result=document.createElement('b');text.textContent=new Date(row.at).toLocaleString('ar',{dateStyle:'short',timeStyle:'short'});result.textContent=row.err+' سنت ←';b.append(text,result);b.onclick=()=>{switchTo('studio');studio5.resume7(row)};$('trend8').append(b);
 }
}
$('history8').onclick=log6.show;
$('compare8').onclick=()=>{switchTo('studio');$('sLibrary').click()};
function focus8(match){
 const el=$('focus8');el.replaceChildren();el.hidden=true;
 if(!match?.line)return;
 const chunks=[];
 for(let t=.38;t<match.spanA;t+=.28){
  const pts=match.line.filter(p=>Math.abs(p.t-t)<.33);
  if(pts.length<7||pts.at(-1).t-pts[0].t<.3)continue;
  const delta=middleNumber(pts.map(p=>p.delta)),spread=middleNumber(pts.map(p=>Math.abs(p.delta-delta)));
  if(Math.abs(delta)<55||Math.abs(delta)>450||spread>65)continue;
  chunks.push({delta,t,loss:Math.abs(delta)-spread});
 }
 const selected=[];
 for(const c of chunks.sort((a,b)=>b.loss-a.loss)){
  if(selected.every(p=>Math.abs(p.t-c.t)>1.25))selected.push(c);
  if(selected.length===3)break;
 }
 return selected.sort((a,b)=>a.t-b.t);
}

