'use strict';
function route7(id,fn){$(id).onclick=()=>{switchTo('studio');fn?.()}}
route7('demo7',()=>studio5.demo7());route7('start7');route7('backup7',()=>$('sBackup').click());route7('library7',()=>$('sLibrary').click());
route7('quick7',()=>$('sLibrary').click());
$('today7').onclick=log6.show;
$('lad7').onclick=()=>switchTo('ladder');$('ear7').onclick=()=>switchTo('training');
async function dashboard7(){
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


settings();home();
switchTo('hub7');
