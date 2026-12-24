(()=>{'use strict';
const $=id=>document.getElementById(id), data=window.MAQAM_EXAMPLES27||[];
const names={saba:'صبا',ajam:'عجم',kurd:'كرد',bayati:'بياتي',hijaz:'حجاز',rast:'راست',sikah:'سيكاه',nahawand:'نهاوند'};
const sel=$('exampleMaqam27'),search=$('exampleSearch27'),list=$('exampleList27'),more=$('exampleMore27'),audio=$('exampleAudio27'),count=$('exampleCount27'),now=$('exampleNow27'),status=$('exampleStatus27');
const published=new Set(['saba','ajam','kurd','bayati','hijaz','rast','sikah','nahawand']);
let limit=24,filtered=[],current=null,lessonKey='';
sel.innerHTML='<option value="">كل المقامات</option>'+Object.entries(names).map(([k,n])=>'<option value="'+k+'">'+n+'</option>').join('');
const fmt=n=>n>=1048576?(n/1048576).toFixed(1)+' MB':Math.round(n/1024)+' KB';
function render(){filtered=data.filter(x=>(!sel.value||x.maqam===sel.value)&&(!search.value||x.title.includes(search.value.trim())));count.textContent=filtered.length+' تلاوة مصنّفة';list.replaceChildren();filtered.slice(0,limit).forEach((x,i)=>{const row=document.createElement('button');row.type='button';const ready=published.has(x.maqam);row.className='exampleRow27'+(current?.id===x.id?' selected':'');row.innerHTML='<span class="exampleIndex27">'+String(i+1).padStart(2,'0')+'</span><span class="exampleTitle27"></span><small>'+names[x.maqam]+' · '+(ready?fmt(x.bytes):'قيد الرفع')+'</small><span aria-hidden="true">'+(ready?'▶':'')+'</span>';row.querySelector('.exampleTitle27').textContent=x.title;row.disabled=!ready;row.onclick=()=>play(x);list.append(row)});more.hidden=filtered.length<=limit}
function play(x){current=x;audio.src=x.url;now.textContent=x.title+' · '+names[x.maqam];status.textContent='جارِ تحميل التلاوة…';audio.play().then(()=>status.textContent='').catch(()=>status.textContent='اضغط تشغيل من المشغّل. إذا لم يفتح الملف، تحقق من اتصالك.');render()}
function open(key){sel.value=names[key]?key:'';search.value='';limit=24;render();document.querySelector('header nav [data-page="examples27"]')?.click()}
sel.onchange=()=>{limit=24;render()};search.oninput=()=>{limit=24;render()};more.onclick=()=>{limit+=24;render()};audio.onplaying=()=>status.textContent='';audio.onerror=()=>status.textContent='تعذّر تحميل هذه التلاوة من رابط الاستضافة.';
const lessonButton=$('lessonExamples27');if(lessonButton)lessonButton.onclick=()=>{open(lessonKey)};
window.examples27={enter:render,stop:()=>audio.pause(),lesson:id=>{if(lessonButton){lessonKey=['bayati','hijaz','rast','saba','nahawand','kurd','ajam','sikah','nikriz'][id]||'';lessonButton.hidden=!names[lessonKey]}} ,open};
render();
})();

