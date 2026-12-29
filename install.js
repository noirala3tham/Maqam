'use strict';
if('serviceWorker' in navigator && window.isSecureContext && location.protocol!=='file:'){
 navigator.serviceWorker.addEventListener('message',event=>{
  if(event.data?.type!=='MAQAM_UPDATE_READY'||document.getElementById('maqamUpdateNotice'))return;
  const notice=document.createElement('aside');notice.id='maqamUpdateNotice';notice.setAttribute('role','status');
  const text=document.createElement('span');text.textContent='نسخة جديدة جاهزة. حدّث عندما تنتهي من جلستك.';
  const refresh=document.createElement('button');refresh.type='button';refresh.textContent='تحديث الآن';refresh.onclick=()=>location.reload();
  const later=document.createElement('button');later.type='button';later.textContent='لاحقًا';later.setAttribute('aria-label','إخفاء إشعار التحديث');later.onclick=()=>notice.remove();
  notice.append(text,refresh,later);document.body.append(notice);
 });
 navigator.serviceWorker.register('./service-worker.js').then(reg=>reg.update()).catch(()=>console.warn('تعذّر تجهيز وضع عدم الاتصال'));
}