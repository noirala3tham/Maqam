(()=>{'use strict';
const $=id=>document.getElementById(id),data=window.MAQAM_EXAMPLES27||[];
const names={bayati:'بياتي',rast:'راست',hijaz:'حجاز',nahawand:'نهاوند',saba:'صبا',kurd:'كرد',ajam:'عجم',sikah:'سيكاه'};
const browse=$('exampleBrowse27'),grid=$('exampleGrid27'),detail=$('exampleDetail27'),title=$('exampleTitle27'),back=$('exampleBack27');
const sel=$('exampleMaqam27'),search=$('exampleSearch27'),list=$('exampleList27'),more=$('exampleMore27'),audio=$('exampleAudio27'),count=$('exampleCount27'),now=$('exampleNow27'),status=$('exampleStatus27');
let limit=24,filtered=[],current=null,lessonKey='';
sel.innerHTML=Object.entries(names).map(([k,n])=>'<option value="'+k+'">'+n+'</option>').join('');
const normalize=s=>String(s||'').normalize('NFKC').replace(/[\u064B-\u065F\u0670]/g,'').replace(/[إأآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').toLocaleLowerCase('ar');
const fmt=n=>n>=1048576?(n/1048576).toFixed(1)+' MB':Math.round(n/1024)+' KB';
function stopAudio(){audio.pause();audio.removeAttribute('src');current=null;now.textContent='اختر تلاوة من القائمة';status.textContent=''}
function showGrid(){stopAudio();window.referenceGuide?.stop();detail.hidden=true;browse.hidden=false;grid.replaceChildren();
 for(const [key,name] of Object.entries(names)){
  const total=data.filter(x=>x.maqam===key).length;
  if(!total)continue;
  const button=document.createElement('button');button.type='button';button.className='exampleTile27';
  const heading=document.createElement('strong');heading.textContent='مقام '+name;
  const sub=document.createElement('span');sub.textContent=total+' تلاوة';
  const arrow=document.createElement('i');arrow.setAttribute('aria-hidden','true');arrow.textContent='←';
  button.append(heading,sub,arrow);button.onclick=()=>choose(key);grid.append(button);
 }}
function choose(key){if(!names[key])return showGrid();stopAudio();browse.hidden=true;detail.hidden=false;sel.value=key;title.textContent='مقام '+names[key];search.value='';limit=24;render();window.referenceGuide?.library(key)}
function render(){filtered=data.filter(x=>x.maqam===sel.value&&(!search.value||normalize(x.title).includes(normalize(search.value.trim()))));count.textContent=filtered.length?filtered.length+' تلاوة مصنّفة':(search.value.trim()?'لا توجد تلاوات تطابق البحث. جرّب اسمًا أقصر.':'لا توجد تلاوات في هذا المقام.');list.replaceChildren();
 filtered.slice(0,limit).forEach((x,i)=>{const row=document.createElement('button');row.type='button';row.className='exampleRow27'+(current?.id===x.id?' selected':'');row.innerHTML='<span class="exampleIndex27">'+String(i+1).padStart(2,'0')+'</span><span class="exampleTitle27"></span><small>'+fmt(x.bytes)+'</small><span aria-hidden="true">▶</span>';row.querySelector('.exampleTitle27').textContent=x.title;row.onclick=()=>play(x);list.append(row)});more.hidden=filtered.length<=limit}
function play(x){current=x;audio.src='./audio/'+encodeURIComponent(x.id)+'.mp3';now.textContent=x.title+' · '+names[x.maqam];status.textContent='جارِ تحميل التلاوة…';window.referenceGuide?.library(x.maqam,x);audio.play().then(()=>status.textContent='').catch(()=>status.textContent='اضغط تشغيل من المشغّل. إذا لم يفتح الملف، تحقق من اتصالك.');render()}
function open(key){document.querySelector('header nav [data-page="examples27"]')?.click();if(names[key])choose(key);else showGrid()}
back.onclick=showGrid;sel.onchange=()=>choose(sel.value);search.oninput=()=>{limit=24;render()};more.onclick=()=>{limit+=24;render()};audio.onplaying=()=>status.textContent='';audio.onerror=()=>{if(!audio.hasAttribute('src')||!current)return;status.textContent='تعذّر تشغيل النسخة المباشرة. ';const link=document.createElement('a');link.href=current.url;link.target='_blank';link.rel='noopener noreferrer';link.textContent='افتح الملف الأصلي';status.append(link)};
const lessonButton=$('lessonExamples27');if(lessonButton)lessonButton.onclick=()=>open(lessonKey);
window.examples27={enter:showGrid,stop:()=>audio.pause(),lesson:id=>{if(lessonButton){lessonKey=['bayati','hijaz','rast','saba','nahawand','kurd','ajam','sikah','nikriz'][id]||'';lessonButton.hidden=!names[lessonKey]}},open};
showGrid();
})();
