'use strict';
function ui10(page){
 if(!document.body.classList.contains('ready10'))return;
 readCoach10.stop();studio5.exitFull10();document.body.classList.remove('expanded10','expandedPlayer10');
 const section=['studio','listen8'].includes(page)?'studio':['read10','detect'].includes(page)?'read10':'learn10';
 all('#nav10 button').forEach(b=>b.setAttribute('aria-current',b.dataset.go10===section?'page':'false'));
 $('pageName10').textContent=page==='prefs10'?'الإعدادات':section==='studio'?'حاكِ صوتًا':section==='learn10'?'تعلّم المقامات':'مَقام';
 if(page==='studio'){studio5.free9();studio5.library10()}
 if(page==='learn10')drawLearn10();
}
function drawLearn10(){
 const q=$('searchLearn10').value.trim();$('learnList10').replaceChildren();
 s6List.forEach((m,i)=>{
  if(q&&!m.name.includes(q))return;
  const n=new Set(log6.data.events.filter(e=>e.type==='scale'&&e.m===i&&e.n===e.total).map(e=>e.drill)).size;
  const b=document.createElement('button');b.className='learnCard10';const a=document.createElement('div'),strong=document.createElement('b'),small=document.createElement('small');strong.textContent=m.name;small.textContent=n?'أنجزت '+n+' أنواع من التمارين':'ابدأ بالسماع ثم ردّد';a.append(strong,small);b.append(a,document.createTextNode('←'));b.onclick=()=>openLesson10(i);$('learnList10').append(b);
 });
}
function openLesson10(i){
 switchTo('lesson10');const m=s6List[i];$('lessonTitle10').textContent='مقام '+m.name;$('lessonText10').textContent=m.tip;
 $('sourceLesson10').href=m.id==='panjgah'?amr6:refLink(m.id);
 $('hearLesson10').onclick=()=>sound($('hearLesson10'),m.notes.concat(m.notes.slice(0,-1).reverse()),{base:base6(),beat:.6});
 $('lessonSteps10').replaceChildren();
 for(const [j,[title,drill]] of [['اسمع المقام','up'],['تعلّم السلّم','up'],['قلّد جملة','phrase'],['تدرّب على القفلة','end'],['جرّب من الذاكرة','exam']].entries()){
  const b=document.createElement('button');b.className='learnCard10';b.textContent=(j+1)+' · '+title+' ←';
  b.onclick=()=>{ladder6.open(i);$('drill6').value=drill;ladder6.reset();if(j===0)$('listenL6').click()};$('lessonSteps10').append(b);
 }
}
function arrange10(){
 const move=(id,where)=>where.append($(id));
 const details=(target,title,ids)=>{const d=document.createElement('details');d.className='card10';const s=document.createElement('summary');s.textContent=title;d.append(s);ids.forEach(id=>move(id,d));target.append(d);return d};
 const studio=$('studio'),open=$('sOpen');
 open.querySelector('.sIntro')?.remove();
 const inputBox=open.firstElementChild;inputBox.id='readerBox10';inputBox.hidden=true;
 const panel=document.createElement('div');panel.id='libraryEntry10';panel.innerHTML='<div class="row10"><button id="upload10" class="primary10"><svg><use href="#upload"/></svg>أضف تسجيلًا</button><button id="reader10" class="soft10"><svg><use href="#headset"/></svg>اختر قارئًا</button></div><div class="head10"><h2>التسجيلات المحفوظة محليًا</h2><button id="manage10" class="link10">إدارة المكتبة</button></div><div id="libraryList10"></div>';
 open.prepend(panel);
 $('upload10').onclick=()=>$('fileRef5').click();$('reader10').onclick=()=>{inputBox.hidden=!inputBox.hidden;if(!inputBox.hidden)inputBox.scrollIntoView({block:'start'})};$('manage10').onclick=()=>$('sLibrary').click();
 const result=$('sResult');
 details(result,'تفاصيل الأداء',['sMetrics','scores9','reportHelp9','insight6','verdict9']);
 const extra=document.createElement('div');extra.id='legacyExtra10';
 const more=details(extra,'خيارات التدريب',['tagPanel6','targetBox6']);
 // Keep the working selected-phrase chart visible; only advanced controls collapse.
 more.removeChild($('targetBox6'));$('trimPanel9').after($('targetBox6'));$('sWork').append(extra);
 $('tagPanel6').open=true;
 const controls=document.createElement('details');controls.id='optionsShort10';controls.className='card10';controls.innerHTML='<summary>خيارات الجملة والطبقة</summary>';
 const target=$('targetBox6');while(target.nextElementSibling&&target.nextElementSibling!==controls)controls.append(target.nextElementSibling);
 target.after(controls);
 $('trimPanel9').hidden=true;
 studio.insertAdjacentHTML('afterbegin','<div class="head10 studioHead10"><button id="backLibrary10" class="link10">← المكتبة</button><button id="segmentShort10" class="soft10">تعديل الجزء</button><button id="backFull10" class="soft10">عودة للتسجيل الكامل</button></div>');
 $('backLibrary10').onclick=()=>{studio5.exitFull10();$('sNew').click();studio5.library10()};
 $('segmentShort10').onclick=()=>{$('trimPanel9').hidden=!$('trimPanel9').hidden};
 $('backFull10').onclick=()=>studio5.openFull10();
 $('sTitle').closest('.sTop').classList.add('oldTitle10');
 const ladder=$('ladder');ladder.insertAdjacentHTML('afterbegin','<button id="backScale10" class="link10">← خطوات المقام</button>');
 $('backScale10').onclick=()=>openLesson10(+$('modeL6').value);
 const control=$('modeL6').closest('.lcontrols6');const wrapper=document.createElement('details');wrapper.className='card10';wrapper.id='scaleOptions10';wrapper.innerHTML='<summary>المقام ودرجة البداية وصعوبة التمرين</summary>';control.before(wrapper);wrapper.append(control);
 const modes=document.createElement('div');modes.className='row10';modes.id='scaleModes10';$('pathSwitch9').before(modes);
 for(const [label,type] of [['صعود','up'],['هبوط','down'],['صعود وهبوط','both']]){
  const b=document.createElement('button');b.className='soft10';b.textContent=label;b.onclick=()=>{$('drill6').value=type;ladder6.reset()};modes.append(b);
 }
 const info=$('infoL6'),wrap=document.createElement('details');wrap.className='card10';wrap.innerHTML='<summary>شرح السلّم والفواصل</summary>';info.before(wrap);wrap.append(info);move('course9',wrap);
 $('hearBase10').title='صوت مولّد للتدريب';
}
$('settings10').onclick=()=>switchTo('prefs10');
all('#nav10 [data-go10]').forEach(b=>b.onclick=()=>switchTo(b.dataset.go10));
$('searchLearn10').oninput=drawLearn10;$('backLearn10').onclick=()=>switchTo('learn10');
$('progress10').onclick=()=>switchTo('coach8');$('theme10').onclick=()=>$('theme7').click();
$('backup10').onclick=()=>{$('sBackup').click();$('export5').click()};
$('restore10').onclick=()=>{$('sBackup').click();$('import5').click()};
$('detectLink10').onclick=()=>switchTo('detect');
arrange10();document.body.classList.add('ready10');switchTo('read10');

