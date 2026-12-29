'use strict';
window.texts23=(()=>{
 const $id=id=>document.getElementById(id),kinds={poem:'قصيدة',prayer:'ابتهال',nasheed:'نشيد',muwashah:'موشح'};
 let current=null,lines=[],selected=new Set(),editId=null,openToken=0,renderToken=0;
 const clean=s=>String(s||'').trim().replace(/\s+/g,' ');
 const maqam=id=>s6List.find(x=>x.id===id)?.name||'لم يحدَّد المقام بعد';
 const parse=s=>String(s).replace(/\r/g,'').split(/\n+/).map(x=>x.trim()).filter(Boolean);
 function status(id,msg){$id(id).textContent=msg}
 async function items(){return (await vault5.items()).filter(x=>x.type==='text')}
 function browse(){
  current=null;$id('textBrowse23').hidden=false;$id('textChoose23').hidden=true;render();
 }
 async function render(){
  const ticket=++renderToken,root=$id('textList23'),kind=$id('kindFilter23').value,query=clean($id('searchText23').value).toLocaleLowerCase('ar');
  root.replaceChildren();status('textListStatus23','');
  try{
   const list=(await items()).filter(x=>(kind==='all'||x.kind===kind)&&(!query||(x.name+' '+maqam(x.maqamId)).toLocaleLowerCase('ar').includes(query)));
   if(ticket!==renderToken)return;
   if(!list.length){status('textListStatus23',query||kind!=='all'?'لا توجد نصوص مطابقة.':'مكتبتك النصية فارغة. اضغط «أضف نصًا» لتضع قصيدة أو ابتهالًا أو نشيدًا.');return}
   status('textListStatus23',list.length+' نصًا محفوظًا على هذا الجهاز.');
   for(const item of list){
    const card=document.createElement('article');card.className='textCard23';
    const openButton=document.createElement('button');openButton.type='button';openButton.className='textCardOpen23';
    const title=document.createElement('b');title.textContent=item.name;
    const kindLine=document.createElement('small');kindLine.textContent=(kinds[item.kind]||'نص')+' · مقام الأداء: '+maqam(item.maqamId);
    const info=document.createElement('span');info.textContent=item.length+' أسطر · '+new Date(item.at).toLocaleDateString('ar');
    openButton.append(title,kindLine,info);openButton.onclick=()=>open(item);
    const actions=document.createElement('div');actions.className='textCardActions23';
    const editButton=document.createElement('button');editButton.type='button';editButton.textContent='تعديل';editButton.setAttribute('aria-label','تعديل '+item.name);editButton.onclick=()=>edit(item);
    const deleteButton=document.createElement('button');deleteButton.type='button';deleteButton.className='remove5';deleteButton.textContent='حذف';deleteButton.setAttribute('aria-label','حذف '+item.name);deleteButton.onclick=()=>removeText(item);
    actions.append(editButton,deleteButton);card.append(openButton,actions);root.append(card);
   }
  }catch{if(ticket===renderToken)status('textListStatus23','تعذّر فتح النصوص المحفوظة في هذا المتصفح.')}
 }
 async function open(item){
  const ticket=++openToken;status('textChooseStatus23','');
  try{
   const blob=await vault5.audio(item.id);if(!blob)throw Error('missing');
   const content=parse(await blob.text());if(!content.length)throw Error('empty');
   if(ticket!==openToken)return;
   current=item;lines=content;selected=new Set(content.map((_,i)=>i));
   $id('textBrowse23').hidden=true;$id('textChoose23').hidden=false;
   $id('textTitle23').textContent=item.name;
   $id('textInfo23').textContent=(kinds[item.kind]||'نص')+' · مقام الأداء: '+maqam(item.maqamId);
   drawLines();$id('textChoose23').scrollIntoView({block:'start'});
  }catch{status('textListStatus23','تعذّر قراءة النص. استخدم نسخة احتياطية إن كانت متوفرة.')}
 }
 function drawLines(){
  const root=$id('textLines23');root.replaceChildren();
  lines.forEach((line,i)=>{
   const label=document.createElement('label');label.className='textLine23';
   const input=document.createElement('input');input.type='checkbox';input.checked=selected.has(i);
   input.setAttribute('aria-label','اختر السطر '+(i+1));
   input.onchange=()=>{if(input.checked)selected.add(i);else selected.delete(i);updateCount()};
   const span=document.createElement('span');span.textContent=line;label.append(input,span);root.append(label);
  });updateCount();
 }
 function updateCount(){
  $id('beginText23').disabled=!selected.size;
  $id('beginText23').textContent=selected.size?'افتح تدريب '+selected.size+' '+(selected.size===1?'سطر':'أسطر'):'اختر أبياتًا للتدريب';
 }
 function editor(item=null,content=[]){
  editId=item?.id||null;
  $id('textEditorTitle23').textContent=editId?'تعديل النص والمقام':'أضف نصًا';
  $id('titleInput23').value=item?.name||'';$id('kindInput23').value=item?.kind||'poem';
  $id('maqamInput25').value=item?.maqamId||'';
  $id('linesInput23').value=item?content.join('\n'):'';
  status('textEditorStatus23','');$id('textEditor23').showModal();$id('titleInput23').focus();
 }
 async function edit(item){
  try{
   const blob=await vault5.audio(item.id);if(!blob)throw Error('missing');
   const content=parse(await blob.text());if(!content.length)throw Error('empty');
   editor(item,content);
  }catch{
   status(current?.id===item.id?'textChooseStatus23':'textListStatus23','تعذّر قراءة النص لتعديله. استخدم نسخة احتياطية إن كانت متوفرة.');
  }
 }
 async function removeText(item){
  if(!confirm('حذف «'+item.name+'» نهائيًا من هذا الجهاز؟'))return;
  try{
   await vault5.remove([item.id]);
   if(current?.id===item.id)browse();
   else await render();
  }catch{status(current?.id===item.id?'textChooseStatus23':'textListStatus23','تعذّر حذف النص.')}
 }
 async function save(e){
  e.preventDefault();
  const name=clean($id('titleInput23').value).slice(0,120),kind=$id('kindInput23').value,maqamId=$id('maqamInput25').value,content=parse($id('linesInput23').value);
  if(!name||!kinds[kind]||!s6List.some(x=>x.id===maqamId)||!content.length||content.length>80||content.some(x=>x.length>500)){
   status('textEditorStatus23','اختر المقام، واكتب عنوانًا وما بين سطر واحد و80 سطرًا، بحد 500 حرف للسطر.');return;
  }
  const button=$id('saveText23');button.disabled=true;status('textEditorStatus23','أحفظ النص على جهازك…');
  try{
   const blob=new Blob([content.join('\n')],{type:'text/plain;charset=utf-8'});
   const item={id:editId||uid5(),type:'text',name,kind,maqamId,at:Date.now(),length:content.length,size:blob.size};
   try{await navigator.storage?.persist?.()}catch{}
   const permanent=await vault5.put(item,blob);
   $id('textEditor23').close();await open(item);
   status('textChooseStatus23',permanent?'حُفظ النص ومقامه على هذا الجهاز.':'التخزين الدائم غير متاح؛ احتفظ بنسخة من النص قبل إغلاق الصفحة.');
  }catch{status('textEditorStatus23','تعذّر حفظ النص. تحقّق من مساحة الجهاز وحاول مرة أخرى.')}
  finally{button.disabled=false}
 }
 function launch(){
  if(!current||!selected.size)return;
  const chosen=[...selected].sort((a,b)=>a-b).map(i=>lines[i]);
  switchTo('textPractice25');
  window.textReciter25.open({id:current.id,name:current.name,kind:current.kind,maqamId:current.maqamId,lines:chosen});
 }
 $id('addText23').onclick=()=>editor();
 $id('editText23').onclick=()=>edit(current);
 $id('deleteText23').onclick=()=>current&&removeText(current);
 $id('backTexts23').onclick=browse;
 $id('allLines23').onclick=()=>{selected=new Set(lines.map((_,i)=>i));drawLines()};
 $id('clearLines23').onclick=()=>{selected.clear();drawLines()};
 $id('beginText23').onclick=launch;
 $id('kindFilter23').onchange=$id('searchText23').oninput=render;
 $id('textForm23').onsubmit=save;
 $id('closeEditor23').onclick=()=>$id('textEditor23').close();
 for(const mode of s6List){
  const opt=document.createElement('option');opt.value=mode.id;opt.textContent=mode.name;$id('maqamInput25').append(opt);
 }
 return {render,browse};
})();
