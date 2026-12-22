'use strict';
if('serviceWorker' in navigator && window.isSecureContext && location.protocol!=='file:'){
 navigator.serviceWorker.register('./service-worker.js').then(reg=>reg.update()).catch(()=>console.warn('تعذّر تجهيز وضع عدم الاتصال'));
}