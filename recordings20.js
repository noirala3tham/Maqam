'use strict';
const recordingLibrary20=(()=>{
 const $id=id=>document.getElementById(id),archive=$id('archive5'),dialog=$id('saveRecordingDialog20');
 let active=null,url=null,busy=false,renderToken=0,playToken=0;
 const fmtDate=at=>new Date(at).toLocaleString('ar',{year:'numeric',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'});
 const cleanName=s=>String(s||'تلاوتي').replace(/\.[^.]+$/,'').replace(/[\\/:*?"<>|]/g,'_').trim().slice(0,120)||'تلاوتي';
 function status(s){$id('recordingLibraryStatus20').textContent=s}
 function closeAudio(){
  playToken++;
  if(active){active.pause();active.removeAttribute('src');active.load();active=null}
  if(url){URL.revokeObjectURL(url);url=null}
 }
 function show(which){
  const own=which==='recordings';
  $id('studioArchive20').hidden=own;$id('recordingsArchive20').hidden=!own;
  $id('libraryStudio20').setAttribute('aria-pressed',String(!own));
  $id('libraryRecordings20').setAttribute('aria-pressed',String(own));
  if(own)render();else closeAudio();
 }
 async function render(){
  closeAudio();
  const task=++renderToken,list=$id('recordingRows20');
  list.replaceChildren();status('أفتح تسجيلاتك…');
  try{
   const rows=(await vault5.items()).filter(x=>x.type==='recording');
   if(task!==renderToken)return;
   status(rows.length?(vault5.stable()?'لديك '+rows.length+' تسجيل محفوظ على هذا الجهاز.':'التخزين الدائم غير متاح الآن. نزّل تسجيلاتك أو أنشئ نسخة احتياطية قبل إغلاق الصفحة.'):'');
   if(!rows.length){const p=document.createElement('p');p.className='hint5';p.textContent='لم تحفظ تسجيلًا بعد. سجّل صوتك في كاشف المقام، ثم اضغط «أضف إلى مكتبتي». ستبقى تلاوات المحاكاة في التبويب الآخر.';list.append(p);return}
   for(const item of rows){
    const card=document.createElement('article');card.className='recordingRow20';
    const heading=document.createElement('div');heading.className='recordingHeading20';
    const title=document.createElement('strong');title.textContent=item.name;
    const details=document.createElement('small');details.textContent=clock(item.length)+' · '+fmtDate(item.at)+' · '+(item.size/1048576).toFixed(1)+' م.ب';
    heading.append(title,details);
    const controls=document.createElement('div');controls.className='recordingControls20';
    const action=(label,fn)=>{const b=document.createElement('button');b.type='button';b.className='textbtn';b.textContent=label;b.onclick=fn;controls.append(b);return b};
    const slot=document.createElement('div');slot.className='recordingPlayer20';
    action('استمع',async()=>{
     if(active&&slot.contains(active)){closeAudio();slot.replaceChildren();return}
     closeAudio();const ticket=playToken;document.querySelectorAll('.recordingPlayer20').forEach(x=>x.replaceChildren());
     try{
      const blob=await vault5.audio(item.id);if(ticket!==playToken)return;if(!blob)throw Error('missing');
      url=URL.createObjectURL(blob);active=document.createElement('audio');
      active.controls=true;active.preload='metadata';active.src=url;slot.append(active);
      await active.play().catch(()=>{});
     }catch{status('تعذّر فتح التسجيل. جرّب النسخة الاحتياطية إن كانت متوفرة.')}
    });
    action('تنزيل MP3',async()=>{
     try{const blob=await vault5.audio(item.id);if(!blob)throw Error('missing');saveAs5(blob,cleanName(item.name)+'.mp3')}
     catch{status('تعذّر قراءة الملف المحفوظ.')}
    });
    action('تغيير الاسم',()=>{
     if(card.querySelector('.rename20'))return;
     const line=document.createElement('div');line.className='rename20';
     const input=document.createElement('input');input.type='text';input.value=item.name;input.maxLength=120;input.setAttribute('aria-label','الاسم الجديد');
     const save=document.createElement('button');save.type='button';save.textContent='حفظ الاسم';
     const cancel=document.createElement('button');cancel.type='button';cancel.textContent='إلغاء';
     save.onclick=async()=>{
      const name=input.value.trim();if(!name){status('اكتب اسمًا للتسجيل.');return}
      save.disabled=true;
      try{await vault5.put({...item,name},null);await render()}
      catch{status('تعذّر تغيير الاسم.');save.disabled=false}
     };
     cancel.onclick=()=>line.remove();line.append(input,save,cancel);card.append(line);input.focus();input.select();
    });
    action('حذف',async()=>{
     if(!confirm('حذف «'+item.name+'» من هذا الجهاز نهائيًا؟'))return;
     closeAudio();
     try{await vault5.remove([item.id]);await render()}
     catch{status('تعذّر حذف التسجيل.')}
    });
    card.append(heading,controls,slot);list.append(card);
   }
  }catch{status('تعذّر فتح المكتبة المحلية في هذا المتصفح.')}
 }
 async function save(event){
  event.preventDefault();if(busy)return;
  const name=$id('recordingName20').value.trim();
  if(!name){$id('saveRecordingStatus20').textContent='اكتب اسمًا للتسجيل.';return}
  busy=true;$id('confirmSaveRecording20').disabled=true;$id('closeSaveRecording20').disabled=true;
  $id('saveRecordingStatus20').textContent='أجهّز MP3 ثم أحفظه على جهازك…';
  try{
   const prepared=await mp3Save18.prepare();
   if(!prepared.blob?.size||prepared.blob.size>100*1048576)throw Error('size');
   try{await navigator.storage?.persist?.()}catch{}
   const item={id:uid5(),type:'recording',name:name.slice(0,120),at:Date.now(),size:prepared.blob.size,length:prepared.length};
   const permanent=await vault5.put(item,prepared.blob);
   $id('saveRecordingStatus20').textContent=permanent?'حُفظ التسجيل على هذا الجهاز.':'التخزين الدائم غير متاح؛ التسجيل متاح في هذه الجلسة فقط. نزّل MP3 أو أنشئ نسخة احتياطية الآن.';
   $id('mp3Status18').textContent=$id('saveRecordingStatus20').textContent;
   $id('saveRecording20').disabled=true;$id('saveRecording20').textContent=permanent?'محفوظ في مكتبتي':'محفوظ مؤقتًا';
   dialog.close();show('recordings');if(!archive.open)archive.showModal();
  }catch(e){$id('saveRecordingStatus20').textContent=e.message==='size'?'هذا التسجيل أكبر من حد الحفظ المحلي (100 م.ب). نزّل MP3 مباشرة.':'تعذّر حفظ التسجيل. جرّب تسجيلًا أقصر أو نزّل MP3 مباشرة.'}
  finally{busy=false;$id('confirmSaveRecording20').disabled=false;$id('closeSaveRecording20').disabled=false}
 }
 $id('saveRecording20').onclick=()=>{
  $id('recordingName20').value=cleanName($id('audioName').textContent||'تلاوتي')+' · '+new Date().toLocaleDateString('ar');
  $id('saveRecordingStatus20').textContent='';dialog.showModal();$id('recordingName20').focus();
 };
 $id('saveRecordingForm20').onsubmit=save;
 $id('closeSaveRecording20').onclick=()=>{if(!busy)dialog.close()};
 dialog.addEventListener('cancel',e=>{if(busy)e.preventDefault()});
 $id('libraryStudio20').onclick=()=>show('studio');
 $id('libraryRecordings20').onclick=()=>show('recordings');
 $id('recordingBackup20').onclick=()=>{archive.close();$id('sBackup').click()};
 archive.addEventListener('close',closeAudio);
 return {show,render};
})();