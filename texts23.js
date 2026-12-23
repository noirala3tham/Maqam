'use strict';
window.texts23=(()=>{
 const $id=id=>document.getElementById(id);
 const kindName={poem:'قصيدة',prayer:'ابتهال',nasheed:'نشيد',muwashah:'موشح'};
 // Original short practice texts. They are examples, not attributed classical works.
 const examples=window.textCatalog24||[
  {id:'sample-poem',kind:'poem',name:'على مهل',lines:['على مهلٍ نمضي إذا طال الطريق','وفي سكون القلب ينمو كل ضوء','نرفع الصوت الذي يرجو الصواب','ثم نعود إلى الهدوء بلا عناء']},
  {id:'sample-prayer',kind:'prayer',name:'دعاء السكينة',lines:['يا ربّ، اجعل في فؤادي سكينة','وارزق لساني صدق الدعاء','إن ضاق صدري فبابك واسع','وبذكرك يحلو الرجاء']},
  {id:'sample-nasheed',kind:'nasheed',name:'إلى الخير',lines:['نمضي إلى الخير بخطوٍ ثابت','ونصون عهدًا في القلوب نراه','إن لاح فجرٌ في البعيد تبسّمنا','فالخير يبدأ حين نرعاه']},
  {id:'sample-muwashah',kind:'muwashah',name:'يا نسيم الروض',lines:['يا نسيم الروض تمهّل','واحمل الشوق إلى الأفق الجميل','يا نسيم الروض تمهّل','فالليالي تستعيد ضياءها بعد الأصيل']}
 ];
 let selectedItem=null,selectedLines=[],selected=new Set(),editId=null,active=false,goal=false;
 let points=[],lastPitch=null,lastTime=0,lastDraw=0,openToken=0,recent=[];
 const clean=s=>String(s||'').trim().replace(/\s+/g,' ');
 const status=(id,msg)=>{$id(id).textContent=msg};
 function readLines(raw){return String(raw).replace(/\r/g,'').split(/\n+/).map(x=>x.trim()).filter(Boolean)}
 async function personal(){
  return (await vault5.items()).filter(x=>x.type==='text');
 }
 function showBrowse(){
  $id('textBrowse23').hidden=false;$id('textChoose23').hidden=true;
  selectedItem=null;renderList();
 }
 async function renderList(){
  const list=$id('textList23'),query=clean($id('searchText23').value).toLocaleLowerCase('ar'),kind=$id('kindFilter23').value;
  list.replaceChildren();status('textListStatus23','');
  try{
   const items=[...examples,...await personal()].filter(x=>(kind==='all'||x.kind===kind)&&(!query||x.name.toLocaleLowerCase('ar').includes(query)));
   if(!items.length){status('textListStatus23','لا توجد نصوص مطابقة. يمكنك إضافة نصّك من الزر أعلاه.');return}
   status('textListStatus23',items.length+' نصًا متاحًا للقراءة والتدريب.');
   for(const item of items){
    const card=document.createElement('button');card.type='button';card.className='textCard23';
    const title=document.createElement('b');title.textContent=item.name;
    const info=document.createElement('small');info.textContent=kindName[item.kind]+' · '+(item.type==='text'?'أضفته أنت':'نص تدريبي أصلي')+' · '+(item.length||item.lines?.length||0)+' أسطر';
    const peek=document.createElement('span');peek.textContent=item.type==='text'?'افتح النص واختر الأبيات':item.lines[0];
    card.append(title,info,peek);card.onclick=()=>openText(item);list.append(card);
   }
  }catch{status('textListStatus23','تعذّر فتح نصوصك المحلية. تحقّق من مساحة المتصفح.')}
 }
 async function openText(item){
  const ticket=++openToken;status('textChooseStatus23','');
  try{
   const lines=item.type==='text'?readLines(await (await vault5.audio(item.id)).text()):item.lines;
   if(ticket!==openToken)return;
   if(!lines.length)throw Error('empty');
   selectedItem=item;selectedLines=lines;selected=new Set(lines.map((_,i)=>i));
   $id('textBrowse23').hidden=true;$id('textChoose23').hidden=false;
   $id('textTitle23').textContent=item.name;
   $id('textInfo23').textContent=kindName[item.kind]+' · '+(item.type==='text'?'نصّك المحفوظ على هذا الجهاز':'نص تدريبي أصلي للموقع');
   $id('editText23').hidden=$id('deleteText23').hidden=item.type!=='text';
   drawLines();
   $id('textChoose23').scrollIntoView({block:'start'});
  }catch{status('textListStatus23','تعذّر قراءة هذا النص المحلي. جرّب استعادة نسخة احتياطية إن كانت لديك.')}
 }
 function drawLines(){
  const root=$id('textLines23');root.replaceChildren();
  selectedLines.forEach((line,i)=>{
   const label=document.createElement('label');label.className='textLine23';
   const check=document.createElement('input');check.type='checkbox';check.checked=selected.has(i);check.setAttribute('aria-label','اختر السطر '+(i+1));
   check.onchange=()=>{if(check.checked)selected.add(i);else selected.delete(i);updateCount()};
   const text=document.createElement('span');text.textContent=line;
   label.append(check,text);root.append(label);
  });updateCount();
 }
 function updateCount(){
  const n=selected.size;$id('beginText23').disabled=!n;
  $id('beginText23').textContent=n?'اقرأ '+n+' '+(n===1?'سطرًا مختارًا':'أسطر مختارة'):'اختر سطرًا للقراءة';
 }
 function editor(item=null){
  editId=item?.type==='text'?item.id:null;
  $id('textEditorTitle23').textContent=editId?'تعديل نصّي':'أضف نصّي';
  $id('titleInput23').value=editId?item.name:'';
  $id('kindInput23').value=editId?item.kind:'poem';
  $id('linesInput23').value=editId?selectedLines.join('\n'):'';
  status('textEditorStatus23','');$id('textEditor23').showModal();$id('titleInput23').focus();
 }
 async function saveText(e){
  e.preventDefault();
  const title=clean($id('titleInput23').value).slice(0,120),kind=$id('kindInput23').value,lines=readLines($id('linesInput23').value);
  if(!title||!kindName[kind]||!lines.length||lines.length>80||lines.some(x=>x.length>500)){
   status('textEditorStatus23','اكتب عنوانًا وما بين سطر واحد و80 سطرًا؛ بحد 500 حرف لكل سطر.');return;
  }
  const btn=$id('saveText23');btn.disabled=true;status('textEditorStatus23','أحفظ النص على جهازك…');
  try{
   const blob=new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'});
   const item={id:editId||uid5(),type:'text',name:title,kind,at:Date.now(),length:lines.length,size:blob.size};
   try{await navigator.storage?.persist?.()}catch{}
   const permanent=await vault5.put(item,blob);
   $id('textEditor23').close();
   await renderList();await openText(item);
   status('textChooseStatus23',permanent?'حُفظ النص على هذا الجهاز. أدرجه في النسخة الاحتياطية عند نقل الهاتف.':'التخزين الدائم غير متاح؛ النص مؤقت في هذه الجلسة. انسخه قبل إغلاق الصفحة.');
  }catch{status('textEditorStatus23','تعذّر حفظ النص. تأكّد من توفر مساحة على جهازك.')}
  finally{btn.disabled=false}
 }
 function setGoal(on){
  goal=on;$id('discoverText23').setAttribute('aria-pressed',String(!on));$id('targetText23').setAttribute('aria-pressed',String(on));
  $id('targetTools23').hidden=!on;$id('freeTools23').hidden=on;
  $id('readingModeHint23').textContent=on?'تدريب على درجات السلم المختار · الترجيح مستقل أدناه':'اقرأ ثم راجع أقرب المقامات أدناه';
  drawPlot(true);
 }
 function launch(){
  if(!selectedItem||!selected.size)return;
  active=true;points=[];recent=[];lastPitch=null;lastTime=0;$id('playText23').hidden=true;
  const indices=[...selected].sort((a,b)=>a-b);
  $id('readingTitle23').textContent=selectedItem.name;
  const root=$id('readingLines23');root.replaceChildren();
  for(const i of indices){const p=document.createElement('p');p.textContent=selectedLines[i];root.append(p)}
  setGoal(false);
  switchTo('detect');
 }
 function onPage(page,from){
  if(page==='texts23'){
   active=false;$id('readingOverlay23').hidden=true;
   if(!selectedItem)renderList();
  }else if(page==='detect'){
   if(from!=='texts23')active=false;
   $id('readingOverlay23').hidden=!active;
   if(active){onDetectorMode(mode,$id('status').textContent);drawPlot(true)}
  }else{
   active=false;$id('readingOverlay23').hidden=true;
  }
 }
 function recordingName(fallback){
  if(!active||!selectedItem)return fallback;
  return (selectedItem.name+' · قراءتي').slice(0,110);
 }
 function rows(){
  const base=Number($id('targetBase23').value),index=Number($id('targetMaqam23').value);
  if(!Number.isFinite(base)||base<70||base>450)return [];
  return scaleRows10(index,base,{lo:-200,hi:1500});
 }
 function drawFree(force=false){
  if($id('freeTools23').hidden)return;
  const now=performance.now();if(!force&&now-lastDraw<120)return;lastDraw=now;
  const canvas=$id('freePlot23'),w=canvas.clientWidth||600,h=canvas.clientHeight||180,ratio=Math.min(2,window.devicePixelRatio||1);
  if(canvas.width!==w*ratio||canvas.height!==h*ratio){canvas.width=w*ratio;canvas.height=h*ratio}
  const g=canvas.getContext('2d');g.setTransform(ratio,0,0,ratio,0,0);
  const dark=document.body.classList.contains('night7');
  g.fillStyle=dark?'#1a1c17':'#fff';g.fillRect(0,0,w,h);
  const recentPoints=points.filter(x=>x&&x.t>=lastTime-45),values=recentPoints.map(x=>x.c).sort((a,b)=>a-b);
  const middle=values.length?values[Math.floor(values.length/2)]:5200,lo=middle-Math.max(300,values.length?Math.min(1100,(values.at(-1)-values[0]+180)/2):300),hi=middle+(middle-lo);
  const start=Math.max(0,lastTime-45),end=Math.max(10,lastTime+.5),left=66;
  const y=c=>10+(hi-c)/(hi-lo)*(h-34),x=t=>left+(w-left-12)*(t-start)/(end-start);
  g.font='11px Arial';g.textAlign='left';g.direction='ltr';
  for(let k=0;k<5;k++){const c=lo+(hi-lo)*k/4,Y=y(c);g.strokeStyle=dark?'#3e514b':'#dce9e2';g.beginPath();g.moveTo(left,Y);g.lineTo(w-8,Y);g.stroke();g.fillStyle=dark?'#c2d5cc':'#506e60';g.fillText(Math.round(440*2**((c-6900)/1200))+' Hz',4,Y+4)}
  g.strokeStyle='#ba6932';g.lineWidth=2.3;g.beginPath();let prev=null;
  for(const p of points){if(!p||p.t<start){prev=null;continue}if(prev&&p.t-prev.t<.25&&Math.abs(p.c-prev.c)<550){g.moveTo(x(prev.t),y(prev.c));g.lineTo(x(p.t),y(p.c))}prev=p}
  g.stroke();
  if(lastPitch&&lastTime-lastPitch.t<1.2){g.fillStyle='#ba6932';g.beginPath();g.arc(x(lastPitch.t),y(lastPitch.c),4,0,Math.PI*2);g.fill()}
 }
 function onAudioReady(ready){$id('playText23').hidden=!active||!ready}
 function onDetectorMode(next,label){
  if(!active)return;
  $id('toggleRead23').textContent=next==='listening'?'أنهِ القراءة والتحليل':next==='asking'||next==='loading'?'إلغاء الطلب':next==='done'||next==='file'?'سجّل قراءة جديدة':'ابدأ القراءة والتسجيل';
  $id('readingStatus23').textContent=label||'جاهز للتسجيل';
 }
 function drawPlot(force=false){
  if(!active)return;
  if(!goal){drawFree(force);return}
  if($id('targetTools23').hidden)return;
  const now=performance.now();if(!force&&now-lastDraw<120)return;lastDraw=now;
  const table=rows(),canvas=$id('targetPlot23');
  if(!table.length){status('targetCue23','اختر درجة بداية بين 70 و450 هرتز.');return}
  const fresh=lastPitch&&lastTime-(lastPitch.t||0)<1.2?lastPitch:null;
  const nearest=fresh?table.reduce((a,b)=>Math.abs(b.c-fresh.c)<Math.abs(a.c-fresh.c)?b:a,table[0]):null;
  const grid=grid10(canvas,table,{active:nearest});
  const start=Math.max(0,lastTime-45),end=Math.max(10,lastTime+.5);
  trace10(grid,points,{a:start,b:end,color:'#c47435',at:fresh?.t??null});
  if(fresh){
   const x=grid.x(fresh.t,start,end),y=grid.y(fresh.c);
   if(y>=0&&y<=grid.h-24){grid.g.beginPath();grid.g.arc(x,y,4.5,0,Math.PI*2);grid.g.fillStyle='#c47435';grid.g.fill()}
   const diff=Math.round(fresh.c-nearest.c);
   status('targetCue23',Math.abs(diff)<=45?'صوتك قريب من '+nearest.name+' · '+nearest.hz.toFixed(1)+' Hz':Math.abs(diff)>240?'صوتك بعيد عن درجات هذه الطبقة؛ اضبط درجة البداية بما يناسب صوتك.':'أنت قرب '+nearest.name+' · '+nearest.hz.toFixed(1)+' Hz · '+(diff>0?'انزل':'اصعد')+' قليلًا (نحو '+Math.abs(diff)+' سنت).');
  }else status('targetCue23','اقرأ نغمة واضحة لتظهر درجتك، ثم اتبع خطوط السلم.');
 }
 function updatePitch(p,t){
  if(!active)return;lastTime=t;
  if(p&&Number.isFinite(p.cents)){
   recent.push(p.cents);if(recent.length>7)recent.shift();
   const sorted=[...recent].sort((a,b)=>a-b),c=sorted[Math.floor(sorted.length/2)];
   lastPitch={c,t,hz:440*2**((c-6900)/1200)};
   if(!points.length||!points.at(-1)||t-points.at(-1).t>=.085)points.push({c:p.cents,t});
  }else if(points.length&&points.at(-1)&&t-points.at(-1).t>.22){points.push(null);recent=[]}
  if(points.length>1100)points.splice(0,points.length-1100);
  drawPlot();
 }
 function updateResult(r,done){
  if(!active)return;
  const name=r?.out?.length?modes[r.out[0].id].name:null;
  $id('readingBest23').textContent=name?(done?'انتهت القراءة · الأقرب ':'أقرأ صوتك · الأقرب ')+name+(r.weak||r.mixed||r.conflict?' · الترجيح غير محسوم':' · ترجيح آلي يحتاج مراجعة')+'؛ التفاصيل والبدائل أدناه.':done?'النتيجة غير محسومة؛ اقرأ جملة أوضح وراجع التفسير أدناه.':'سيظهر الترجيح هنا مع تراكم النغمات.';
  if(done&&!goal)$id('readingModeHint23').textContent=name?'انتهت المحاولة · الأقرب '+name:'انتهت المحاولة · الترجيح غير محسوم';
 }
 $id('addText23').onclick=()=>editor();
 $id('editText23').onclick=()=>editor(selectedItem);
 $id('closeEditor23').onclick=()=>$id('textEditor23').close();
 $id('textForm23').onsubmit=saveText;
 $id('kindFilter23').onchange=$id('searchText23').oninput=renderList;
 $id('backTexts23').onclick=showBrowse;
 $id('allLines23').onclick=()=>{selected=new Set(selectedLines.map((_,i)=>i));drawLines()};
 $id('clearLines23').onclick=()=>{selected.clear();drawLines()};
 $id('beginText23').onclick=launch;
 $id('backToTexts23').onclick=()=>switchTo('texts23');
 $id('toggleRead23').onclick=()=>$id('start').click();
 $id('playText23').onclick=()=>$id('playSample').click();
 $id('discoverText23').onclick=()=>setGoal(false);
 $id('targetText23').onclick=()=>setGoal(true);
 $id('targetMaqam23').onchange=()=>drawPlot(true);
 $id('targetBase23').onchange=()=>drawPlot(true);
 $id('usePitch23').onclick=()=>{
  if(!lastPitch){status('targetCue23','اقرأ نغمة واضحة أولًا ثم اضغط هذا الزر.');return}
  let hz=lastPitch.hz;while(hz>450)hz/=2;while(hz<70)hz*=2;
  $id('targetBase23').value=hz.toFixed(1);drawPlot(true);
 };
 $id('deleteText23').onclick=async()=>{
  if(!selectedItem||selectedItem.type!=='text'||!confirm('حذف «'+selectedItem.name+'» من هذا الجهاز نهائيًا؟'))return;
  try{await vault5.remove([selectedItem.id]);showBrowse()}
  catch{status('textChooseStatus23','تعذّر حذف النص. حاول مرة أخرى.')}
 };
 for(const [i,m] of s6List.entries()){
  const opt=document.createElement('option');opt.value=i;opt.textContent=m.name;$id('targetMaqam23').append(opt);
 }
 window.addEventListener('resize',()=>drawPlot(true));
 return {onPage,onDetectorMode,onAudioReady,recordingName,updatePitch,updateResult};
})();
