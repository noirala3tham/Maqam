'use strict';
function route7(id,fn){$(id).onclick=()=>{switchTo('studio');fn?.()}}
route7('demo7',()=>studio5.demo7());route7('start7',()=>studio5.free9());route7('backup7',()=>$('sBackup').click());route7('library7',()=>$('sLibrary').click());
route7('quick7',()=>$('sLibrary').click());
$('today7').onclick=log6.show;
$('lad7').onclick=()=>switchTo('ladder');$('ear7').onclick=()=>switchTo('training');
async function dashboard7(){remember9();
 const d=log6.data,day=d.events.filter(x=>new Date(x.at).toDateString()===new Date().toDateString());
 for(const [id,kind,total] of [['a7','scale',1],['b7','ear',3],['c7','voice',2]]){
  const count=day.filter(x=>x.type===kind&&(kind!=='scale'||x.n===x.total)).length;
  $(id).textContent=(count>=total?'✓ اكتمل':'المنجز')+'  '+Math.min(total,count)+' من '+total;
  $(id).style.setProperty('--pct7',Math.min(100,count/total*100)+'%');
 }
 $('ladText7').textContent=s6List[d.mode].name+' · ابدأ من '+d.base+' هرتز';
 const list=await vault5.items(),row=list[0];
 $('size7').textContent='('+list.length+')';
 $('continue7').textContent=row?'أكمل المحاكاة':'ترديد جملة';
 $('recent7').textContent=row?row.name:'اختر مقطعًا وكرّره مرتين';
 route7('resume7',()=>{if(row)studio5.resume7(row)});
}
function night7(on){
 document.body.classList.toggle('night7',on);$('theme7').setAttribute('aria-pressed',String(on));
 try{localStorage.setItem('mq.night',on?'1':'0')}catch{}
}
$('theme7').onclick=()=>night7(!document.body.classList.contains('night7'));
try{night7(localStorage.getItem('mq.night')==='1')}catch{}
function stage7(on){
 document.body.classList.toggle('stage7',on);
 $('wide7').textContent=on?'تصغير':'توسيع';
 if(!on&&document.fullscreenElement)document.exitFullscreen?.().catch(()=>{});
 if(on&&document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>{});
 requestAnimationFrame(()=>{window.dispatchEvent(new Event('resize'));if(on)$($('sRecord').hidden?'targetBox6':'sRecord').scrollIntoView({block:'center'})});
}
$('wide7').onclick=()=>stage7(!document.body.classList.contains('stage7'));
$('back7').onclick=()=>stage7(false);
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&document.body.classList.contains('stage7'))stage7(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('stage7'))stage7(false)});


function remember9(){
 const d=Object.values(log6.data.master9);
 $('masterResume9').hidden=!d.length;
 $('earned9').textContent=d.length?d.filter(x=>x.done).length+' من '+d.length+' جملة مجتازة':'ثماني خطوات من الاستماع إلى اختبار الذاكرة';
}
function routine9(){
 const events=log6.data.events,stamp=new Date().toDateString(),today=events.filter(e=>new Date(e.at).toDateString()===stamp);
 const s=summary9(events),range=log6.data.range,m=log6.data.mode;
 const profile=$('profile9');
 profile.textContent=(range?'مدى العيّنة '+range[0]+' – '+range[1]+' هرتز. نقطة البدء '+log6.data.base+' هرتز. ':'قِس طبقتك من السلّم لمعرفة مداك المريح. ')+(s.steady==null?'نحتاج إلى جمل ذات نغمات مستقرة لتقييم الثبات.':'وسيط الثبات في المحاولات القابلة للقياس '+s.steady+'٪.')+(s.marks[0]?.n?' أكثر سلّم أكملته مؤخرًا هو '+s6List[s.marks[0].i].name+'، بعدد '+s.marks[0].n+' من '+s.marks[0].all+' تمارين.':'');
 const tasks=[['٣ د · تمييز سمعي','ear',3,()=>switchTo('training')],['٤ د · سلّم '+s6List[m].name,'scale',1,()=>ladder6.open(m)],['٨ د · أتقن تلاوة','voice',2,()=>studio5.start9(true)]];
 $('daily9').replaceChildren();
 for(const [label,type,goal,action] of tasks){
  const n=today.filter(x=>x.type===type&&(type!=='scale'||x.n===x.total)).length;
  const b=document.createElement('button');b.className='mini5';b.textContent=label+' · '+(n>=goal?'✓':n+' / '+goal);b.onclick=action;$('daily9').append(b);
 }
 const since=new Date();since.setHours(0,0,0,0);since.setDate(since.getDate()-6);
 const week=events.filter(x=>x.at>=+since),count=new Set(week.filter(x=>x.type==='scale'&&x.n===x.total&&x.total>=8).map(x=>x.m)).size;
 $('weekGoal9').textContent='تحدّي آخر ٧ أيام · أكمل سلّمًا من ثماني درجات على الأقل في ثلاثة مقامات مختلفة. تقدّمك '+Math.min(3,count)+' من ٣.';
 const earlier=events.filter(x=>x.type==='voice'&&x.info9&&x.at<=Date.now()-28*864e5&&x.at>Date.now()-56*864e5);
 const last=events.filter(x=>x.type==='voice'&&x.info9&&x.at>Date.now()-28*864e5);
 $('month9').textContent=earlier.length&&last.length?'وسيط القرب من النغمة في آخر ٢٨ يومًا '+Math.round(middleNumber(last.map(x=>x.info9.ratio)))+'٪، وفي الـ٢٨ يومًا السابقة '+Math.round(middleNumber(earlier.map(x=>x.info9.ratio)))+'٪. تختلف صعوبة الجمل، لذا راجع الجملة نفسها أدناه.':'تظهر مقارنة الشهر عند توافر محاولات في آخر ٢٨ يومًا والفترة السابقة لها.';
}
function suggest9(rows){
 const range=log6.data.range,el=$('suits9');el.replaceChildren();
 const title=document.createElement('b');el.append(title);
 if(!range){title.textContent='بعد قياس طبقتك، نقترح جملًا من محاولاتك حسب مداها.';return}
 const seen=new Set(),options=[];
 for(const x of rows.filter(x=>x.type==='take'&&x.err!=null&&Array.isArray(x.register9)).sort((a,b)=>b.at-a.at)){
  const parent=rows.find(y=>y.type==='ref'&&y.id===x.parent);if(!parent)continue;
  const key=[x.parent,x.a,x.b].join(':');if(seen.has(key))continue;seen.add(key);
  const [lo,hi]=x.register9;
  if(![lo,hi].every(n=>Number.isFinite(n)&&n>0)||hi<=lo||hi/lo>range[1]/range[0])continue;
  const shift=lo<range[0]?Math.ceil(1200*Math.log2(range[0]/lo)):hi>range[1]?Math.floor(1200*Math.log2(range[1]/hi)):0;
  options.push({parent,x,shift});
 }
 title.textContent=options.length?'جمل من مكتبتك يناسب مداها الأوسط عيّنة صوتك':'لا توجد بعد جمل مقاسة تناسب مدى هذه العيّنة. جرّب محاكاة جملة قصيرة.';
 for(const {parent,x,shift} of options.sort((a,b)=>Math.abs(a.shift)-Math.abs(b.shift)).slice(0,3)){
  const b=document.createElement('button');b.className='mini5';b.textContent=parent.name+' · '+clock(x.a)+(shift?' · نقل النغمة '+(shift>0?'+':'')+shift+' سنت':' · بالطبقة نفسها');
  b.onclick=async()=>{switchTo('studio');studio5.free9();await studio5.resume7({...parent,a:x.a,b:x.b});if(tab!=='studio')return;$('offset6').value=shift?'personal':'same';$('offset6').onchange();$('modeToggle9').click()};el.append(b);
 }
}

function bottom9(page){for(const [key,p] of [['teacher9','studio'],['jumpScale9','ladder'],['jumpDetect12','detect']])$(key).setAttribute('aria-pressed',String(p===page));
 for(const b of all('#dock9 [data-page]'))b.setAttribute('aria-pressed',String(b.dataset.page===page));
 document.body.classList.remove('showMenu9','wideLine9');$('wideLine9').textContent='توسيع';$('more9').setAttribute('aria-expanded','false');
}
$('more9').onclick=()=>{
 const open=document.body.classList.toggle('showMenu9');$('more9').setAttribute('aria-expanded',String(open));
};
$('homeMaster9').onclick=()=>studio5.start9(false);
$('academies9').onclick=()=>ladder6.open(chosen);
$('jumpScale9').onclick=()=>switchTo('ladder');
$('jumpDetect12').onclick=()=>switchTo('detect');
$('showProfile9').onclick=()=>switchTo('coach8');
$('teacher9').onclick=()=>studio5.start9(true);
$('map9').onclick=()=>{ladder6.open(chosen);$('linksMap9').open=true;$('linksMap9').scrollIntoView({block:'center'})};
$('theme7').addEventListener('click',()=>{if(tab==='ladder')ladder6.paintLine9()});
window.addEventListener('pagehide',()=>{if(tab==='studio')studio5.halt();if(tab==='ladder')ladder6.stop(true)});


settings();home();
switchTo('hub7');
