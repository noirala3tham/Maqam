'use strict';
const studio5=(()=>{
 const readers=[
 ['محمد صديق المنشاوي · مرتّل','minshawi',128,'Minshawy_Murattal_128kbps'],
 ['محمد صديق المنشاوي · مجوّد','minshawimujawwad',64,'Minshawy_Mujawwad_64kbps'],
 ['أحمد بن طالب بن حميد',null,0],['محمد أيوب','muhammadayoub',128,'Muhammad_Ayyoub_128kbps'],['سعد الغامدي',null,0,'Ghamadi_40kbps'],
 ['عبد الباسط عبد الصمد · مرتّل','abdulbasit',192,'Abdul_Basit_Murattal_192kbps'],
 ['عبد الباسط عبد الصمد · مجوّد','abdulbasitmujawwad',192,'Abdul_Basit_Mujawwad_128kbps'],
 ['محمود خليل الحصري · مرتّل','husary',128,'Husary_128kbps'],
 ['محمود خليل الحصري · مجوّد',null,0,'Husary_Mujawwad_64kbps'],
 ['مشاري راشد العفاسي','alafasy',128,'Alafasy_128kbps'],
 ['عبد الرحمن السديس','sudais',192,'Abdurrahmaan_As-Sudais_192kbps'],
 ['سعود الشريم','shuraim',128,'Saood_ash-Shuraym_128kbps'],
 ['أحمد العجمي','ajamy',128,'Ahmed_ibn_Ali_al-Ajamy_128kbps_ketaballah.net'],
 ['علي الحذيفي','hudhaify',128],['محمد جبريل','muhammadjibreel',128],
 ['محمود علي البنا',null,0,'mahmoud_ali_al_banna_32kbps'],['هاني الرفاعي',null,0,'Hani_Rifai_192kbps'],
 ['أبو بكر الشاطري',null,0,'Abu_Bakr_Ash-Shaatree_128kbps'],['عبد الله بصفر',null,0,'Abdullah_Basfar_192kbps'],['أحمد نعينع',null,0,'Ahmed_Neana_128kbps']
 ];
 const surahs='الفاتحة|البقرة|آل عمران|النساء|المائدة|الأنعام|الأعراف|الأنفال|التوبة|يونس|هود|يوسف|الرعد|إبراهيم|الحجر|النحل|الإسراء|الكهف|مريم|طه|الأنبياء|الحج|المؤمنون|النور|الفرقان|الشعراء|النمل|القصص|العنكبوت|الروم|لقمان|السجدة|الأحزاب|سبأ|فاطر|يس|الصافات|ص|الزمر|غافر|فصلت|الشورى|الزخرف|الدخان|الجاثية|الأحقاف|محمد|الفتح|الحجرات|ق|الذاريات|الطور|النجم|القمر|الرحمن|الواقعة|الحديد|المجادلة|الحشر|الممتحنة|الصف|الجمعة|المنافقون|التغابن|الطلاق|التحريم|الملك|القلم|الحاقة|المعارج|نوح|الجن|المزمل|المدثر|القيامة|الإنسان|المرسلات|النبأ|النازعات|عبس|التكوير|الانفطار|المطففين|الانشقاق|البروج|الطارق|الأعلى|الغاشية|الفجر|البلد|الشمس|الليل|الضحى|الشرح|التين|العلق|القدر|البينة|الزلزلة|العاديات|القارعة|التكاثر|العصر|الهمزة|الفيل|قريش|الماعون|الكوثر|الكافرون|النصر|المسد|الإخلاص|الفلق|الناس'.split('|');
 const lengths=[7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6];
 const R=16000,vault=vault5;
 let ref=null,attempt=null,match=null,selectedTime=null,pieces=[],peaks=[],oldCut=null,head=0,seq=0,loading=false,playing5=null,mic5=null,rows=[],activeParent=null,fetcher=null,token=0,task=0;
 const dur=()=>ref.b-ref.a;
 const seconds=(t)=>clock(t)+'٫'+Math.floor((t%1)*100+.0001).toString().padStart(2,'0').slice(-2);
 const rangeName=(a,b)=>seconds(a)+' – '+seconds(b);
 const switchMessage=(id,s)=>{$(id).textContent=s;$(id).hidden=!s};
 const say=s=>switchMessage('sMsg',s);
 const pad3=x=>String(x).padStart(3,'0');
 const waitMs=ms=>new Promise(r=>setTimeout(r,ms));
 const downloadName=n=>n.replace(/[<>:"/\\|?*]/g,'-').slice(0,80);
 const current=()=>ref.pcm.subarray(Math.round(ref.a*R),Math.round(ref.b*R));
 function meta(x){const {pcm,...m}=x;return m}
 function options5(a){return a.map((s,k)=>'<option value="'+k+'">'+s+'</option>').join('')}
 $('qar5').innerHTML=options5(readers.map(r=>r[0]));$('sur5').innerHTML=options5(surahs.map((s,i)=>(i+1)+' · '+s));
 $('sur5').onchange=()=>{$('ayah5').innerHTML=options5(Array.from({length:lengths[+$('sur5').value]},(_,i)=>i+1))};
 $('sur5').onchange();$('ayah5').value=6;
 $('demoArt5').innerHTML='<svg viewBox="0 0 430 150" xmlns="http://www.w3.org/2000/svg">'+Array.from({length:5},(_,i)=>'<path d="M0 '+(17+i*29)+' H430" stroke="#d0dae2" stroke-dasharray="3 6"/>').join('')+'<path d="M8 104 Q18 86 36 94 T76 83 C95 72 100 44 130 48 S179 100 201 81 S226 47 262 51 S303 98 323 82 S345 66 368 74 S387 121 422 116" stroke="#567189" stroke-width="4"/><path d="M8 113 Q26 96 36 103 T73 93 C99 75 109 51 128 57 S180 116 198 91 S230 18 262 26 S302 91 323 92 S345 77 368 83 S389 134 422 128" stroke="#688dad" stroke-width="3.5"/><path d="M260 39 V12" stroke="#688dad" stroke-width="1.5"/><circle cx="260" cy="26" r="5" fill="#688dad" stroke="white" stroke-width="2"/><circle cx="260" cy="51" r="5" fill="#567189" stroke="white" stroke-width="2"/></svg>';
 function pending(v){
  loading=v;for(const id of ['qar5','sur5','ayah5','endVerse6','takeStream6','full6','closeFull6'])$(id).disabled=v;
  for(const id of ['pickRef5','pickTake5','bring5','practice5','now5','sNew','sLibrary','sBackup','listen5','mode5'])$(id).disabled=v;
  $('sCut').inert=v;$('sResult').inert=v;
 }
 async function decode(blob,personal=false){
  if(!blob?.size||blob.size>(personal?22:72)*1048576)throw Error(personal?'اختر ملف محاولة أقصر من 22 ميغابايت.':'اختر تلاوة بحجم أقل من 72 ميغابايت.');
  const OC=window.OfflineAudioContext||window.webkitOfflineAudioContext;
  let buf;
  try{
   const decoder=OC?new OC(1,1,R):audioContext();
   buf=await decoder.decodeAudioData(await blob.arrayBuffer());
  }catch{throw Error('تعذّر فك الصوت. جرّب ملف MP3 أو WAV صالحًا.')}
  if(buf.duration<(personal?.75:1))throw Error('الجملة قصيرة جدًا. اختر مقطعًا أطول من ثانية.');
  if(personal&&buf.duration>75)throw Error('اختر تسجيلًا لمحاولتك لا يتجاوز 75 ثانية.');
  if(buf.duration>3600)throw Error('اختر مقطعًا لا يتجاوز ساعة لتخفيف استهلاك الذاكرة.');
  let pcm=buf.getChannelData(0);
  if(buf.numberOfChannels>1){
   const alt=buf.getChannelData(1);let a=0,b=0;
   for(let i=0;i<pcm.length;i+=47){a+=pcm[i]**2;b+=alt[i]**2}
   if(b>a)pcm=alt;
  }
  return buf.sampleRate===R?pcm:resample(pcm,buf.sampleRate);
 }
 function resample(pcm,sr){
  const out=new Float32Array(Math.floor(pcm.length*R/sr)),q=sr/R;
  for(let i=0;i<out.length;i++){
   const a=Math.floor(i*q),b=Math.max(a+1,Math.floor((i+1)*q));let s=0;
   for(let j=a;j<b;j++)s+=pcm[j]||0;out[i]=s/(b-a);
  }
  return out;
 }
const player6=$('fullPlayer6');
const full6=[
 '10.mp3quran.net/minsh/','10.mp3quran.net/minsh/Almusshaf-Al-Mojawwad/','16.mp3quran.net/a_binhameed/Rewayat-Hafs-A-n-Assem/','8.mp3quran.net/ayyub/','7.mp3quran.net/s_gmd/'
];
const site6=['minsh','minsh_mjwd','a_binhameed','ayyub','s_gmd'];
function selection6(){return {i:+$('qar5').value,s:+$('sur5').value+1,a:+$('ayah5').value+1,b:+$('endVerse6').value+1}}
function uri6(i,s){return 'https://server'+full6[i]+pad3(s)+'.mp3'}
const folder6=i=>i===2?'https://media.way2quran.com/ahmed-bin-talib-hamid/hafs-an-asim/':'';
const textMem6=new Map();
let playerUrl6='',fullFail6=0,streamAt6=0,radioTask6=0;
async function request6(url,options={},timeout=11000){
 const ctrl=new AbortController(),id=setTimeout(()=>ctrl.abort(),timeout);
 try{
  const r=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',signal:ctrl.signal,...options});
  if(!r.ok)throw Error('unavailable');
  return r;
 }finally{clearTimeout(id)}
}
async function surahText6(s){
 if(textMem6.has(s))return textMem6.get(s);
 try{const cached=JSON.parse(localStorage.getItem('mq6.text.'+s));if(cached?.lines?.length===lengths[s-1]&&cached.lines.every(x=>typeof x==='string'))return cached}catch{}
 for(const [i,url] of ['https://api.alquran.cloud/v1/surah/'+s+'/quran-uthmani','https://quran-json.risanb.com/text/uthmani/chapters/'+s+'.json'].entries()){
  try{
   const obj=await(await request6(url,{},5900)).json(),q=i?obj:obj.data,arr=i?q.verses:q.ayahs;
   if((i?q.id:q.number)!==s||arr.length!==lengths[s-1]||arr.some((x,k)=>(i?x.id:x.numberInSurah)!==k+1||typeof x.text!=='string'||!x.text))continue;
   const result={lines:arr.map(x=>x.text),source:i?'Quran JSON':'Al Quran Cloud'};
   textMem6.set(s,result);try{localStorage.setItem('mq6.text.'+s,JSON.stringify(result))}catch{}
   return result;
  }catch{}
 }
 return null;
}
async function renderText6(el,s,a,b){
 const key=el.dataset.key=[s,a,b,Date.now()].join('-');
 el.textContent='جارٍ جلب نص الآيات…';
 const v=await surahText6(s);if(el.dataset.key!==key)return;
 el.replaceChildren();
 if(v){
  for(let k=a;k<=b;k++){const span=document.createElement('span');span.textContent=v.lines[k-1]+' ﴿'+k.toLocaleString('ar-EG')+'﴾ ';span.dataset.ayah=k;el.append(span)}
  const small=document.createElement('small');small.textContent='النص العثماني من '+v.source;el.append(small);
 }else{
  const link=document.createElement('a');link.href='https://quran.com/'+s+'/'+a;link.rel='noreferrer';link.target='_blank';link.textContent='تعذّر جلب النص. اقرأ على Quran.com ';el.append(link);
 }
}
function markText6(t){wordMark9(t);
 if(!ref?.verses?.at?.length)return;
 const v=ref.verses,k=v.at.findLastIndex(x=>x<=t+ref.a);
 for(const span of $('verseLines6').querySelectorAll('span'))span.classList.toggle('here6',+span.dataset.ayah===v.a+k);
}
function displayText6(){
 const el=$('verseLines6');el.dataset.key='';el.textContent='';$('verse6').hidden=true;
 if(!ref.verses)return;
 const {s,a,b}=ref.verses;
 if(!Number.isInteger(s)||!Number.isInteger(a)||!Number.isInteger(b)||!lengths[s-1]||a<1||b<a||b>lengths[s-1])return;
 $('verse6').hidden=false;renderText6(el,s,a,b).then(()=>{if(ref)markText6(0)});
}
function closePlayer6(){
 radioTask6++;player6.pause();playerUrl6='';player6.onerror=null;
 player6.removeAttribute('src');player6.load();$('playerBox6').hidden=true;
}
function changeReader6(){
 closePlayer6();say('');$('recovery5').hidden=true;
 const {i}=selection6(),talib=i===2;
 $('byTime6').hidden=!talib;$('endVerse6').parentElement.hidden=talib;
 $('ayah5').parentElement.hidden=talib;$('verseChoice6').classList.toggle('justSurah6',talib);
 $('full6').hidden=!full6[i];$('bring5').hidden=talib;
 $('read6').textContent=talib?'نص السورة':'نص الآيات';
 $('textView6').hidden=true;$('textView6').dataset.key='';
}
function endOptions6(){
 const {a,s}=selection6();$('endVerse6').innerHTML=Array.from({length:lengths[s-1]-a+1},(_,j)=>'<option value="'+(j+a-1)+'">'+(a+j)+'</option>').join('');
 $('textView6').hidden=true;
}
const makeOptions6=$('sur5').onchange;
$('sur5').onchange=()=>{makeOptions6();endOptions6();changeReader6()};
$('qar5').onchange=changeReader6;
$('ayah5').onchange=endOptions6;$('endVerse6').onchange=()=>{$('textView6').hidden=true};
endOptions6();
$('read6').onclick=()=>{
 const {i,s,a,b}=selection6();const el=$('textView6');el.hidden=!el.hidden;
 if(!el.hidden)renderText6(el,s,i===2?1:a,i===2?lengths[s-1]:b);
};
function playSurah6(){
 const {i,s}=selection6();if(!full6[i])return;
 closePlayer6();const serial=radioTask6;say('');streamAt6=0;
 $('playerBox6').hidden=false;$('fullName6').textContent=readers[i][0]+' · '+surahs[s-1];
 $('fullLink6').href='https://www.mp3quran.net/ar/'+site6[i];$('streamMark6').textContent='بداية التدريب 00:00';
 const urls=[uri6(i,s)];if(folder6(i))urls.push(folder6(i)+pad3(s)+'.mp3');
 if(i===2&&[9,14,16,17,23,24,33].includes(s)){urls.reverse();$('fullLink6').href='https://way2quran.com/ar/reciters/ahmed-bin-talib-hamid'}
 let ix=0;
 function play(){
  if(serial!==radioTask6)return;
  if(ix===urls.length){say('لم يستجب مصدر السورة. افتح المصدر أو اختر تسجيلًا محليًا.');return}
  playerUrl6=urls[ix++];player6.onerror=play;
  player6.src=playerUrl6;player6.play().catch(e=>{if(e.name==='NotAllowedError')say('اضغط تشغيل في مشغّل السورة.')});
 }
 play();
}
$('full6').onclick=playSurah6;
$('setIn6').onclick=()=>{streamAt6=player6.currentTime||0;$('streamMark6').textContent='بداية التدريب '+clock(streamAt6)};
$('closeFull6').onclick=closePlayer6;
$('repeatFull6').onchange=()=>{player6.loop=$('repeatFull6').checked};
$('fullSpeed6').onchange=()=>player6.playbackRate=+$('fullSpeed6').value;
player6.onloadedmetadata=()=>player6.playbackRate=+$('fullSpeed6').value||1;
async function takeStream6(input={}){
 if(loading||!(input.url||playerUrl6))return;
 const {i,s}=selection6(),key=++task,origin=input.url||playerUrl6,at=input.at??streamAt6,len=input.len||+$('cutSeconds6').value||15;
 const total=input.duration||player6.duration;player6.pause();
 if(!Number.isFinite(total)||total<=at+1){say('انتظر تحميل مدّة السورة، ثم اختر بداية قبل نهايتها.');return}
 pending(true);say('أحضّر الجملة من السورة…');
 try{
  const sources=input.blob?[origin]:[origin,...(i===2?[uri6(2,s),folder6(2)+pad3(s)+'.mp3']:[])];
  for(const url of new Set(sources)){
   try{
    if(key!==task)return;
    let blob,offset=at;
    if(input.blob){blob=input.blob;if(total>540){const from=Math.max(0,at-5);blob=blob.slice(Math.floor(from/total*blob.size),Math.ceil((at+len+6)/total*blob.size),'audio/mpeg');offset=at-from}}
    else{
    const head=await request6(url,{headers:{Range:'bytes=0-8191'}});
    const bytes=+(head.headers.get('Content-Range')||'').split('/').at(-1);
    if(head.status===206&&bytes>0&&total>120){
     head.body?.cancel().catch(()=>{});
     const start=Math.max(0,at-4),from=Math.floor(bytes*start/total),to=Math.min(bytes-1,Math.ceil(bytes*(at+len+5)/total));
     const part=await request6(url,{headers:{Range:'bytes='+from+'-'+to}});
     if(part.status!==206)throw Error('range');blob=await part.blob();offset=at-start;
    }else{
     if(head.status===206)head.body?.cancel().catch(()=>{});
     if(total>1300)throw Error('duration');
     const full=head.status===200?head:await request6(url);blob=await full.blob();
    }
    }
    const data=await decode(blob);if(key!==task)return;
    const pcm=data.slice(Math.floor(offset*R),Math.floor((offset+len)*R));
    if(pcm.length<R)continue;
    const name=input.name||readers[i][0]+' · '+surahs[s-1]+' · نحو '+clock(at);
    await useNew(wav5(pcm,R),pcm,name,url+'#'+at+'-'+len,null,!!input.guided);
    if(key===task)$('cutTip5').textContent='بداية المقطع تقريبية. استمع إليه واضبط الطرفين عند الحاجة.';
    return;
   }catch{}
  }
  if(key===task){$('direct5').href=origin;$('recovery5').hidden=false;say('المصدر يسمح بالاستماع وقد يمنع اقتطاع الصوت. افتح المصدر واحفظ التلاوة ثم اخترها من جهازك.')}
 }finally{if(key===task)pending(false)}
}
$('takeStream6').onclick=()=>takeStream6();
async function fetchVerse(){
 if(loading)return;player6.pause();
 const {i,s,a,b}=selection6(),[name,key,kbps,dir]=readers[i];
 if(i===2){playSurah6();return}
 if(b-a>=15){say('اختر حتى 15 آية للتدريب في المرة الواحدة، أو شغّل السورة كاملة.');return}
 const index=lengths.slice(0,s-1).reduce((x,y)=>x+y,0);
 const urls=k=>[key?'https://cdn.islamic.network/quran/audio/'+kbps+'/ar.'+key+'/'+(index+k)+'.mp3':'',dir?'https://everyayah.com/data/'+dir+'/'+pad3(s)+pad3(k)+'.mp3':''].filter(Boolean);
 const title=name+' · '+surahs[s-1]+' '+a+(a===b?'':' – '+b);
 const want9=guided9&&a===b&&!!recitation9[i];const source=(want9?'guided-word:':'')+urls(a)[0]+(b===a?'':'#to='+b);
 const exists=rows.find(x=>x.source===source&&x.type==='ref');
 if(exists){await loadRow({...exists,verses:{...(exists.verses||{s,a,b,at:[0]}),reader:i}});return}
 pending(true);$('recovery5').hidden=true;const thisJob=++task;
 $('bring5').textContent='جارٍ فتح التلاوة…';
 try{
  const parts=[],at=[];let length=0,blob,tokens9=null;
  for(let k=a;k<=b;k++){
   say('أفتح الآية '+k+' من سورة '+surahs[s-1]+'…');
   let pcm;const pair=want9?await synced9(i,s,k):null;
   for(const url of pair?[pair.url,...urls(k)]:urls(k)){
    if(thisJob!==task)return;
    fetcher=new AbortController();const controller=fetcher,timeout=setTimeout(()=>controller.abort(),11000);
    try{
     const r=await fetch(url,{signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer'});if(!r.ok)continue;
     blob=await r.blob();pcm=await decode(blob);if(pair&&url===pair.url)tokens9=bindWords9(pair,pcm.length/R);break;
    }catch{}finally{clearTimeout(timeout)}
   }
   if(thisJob!==task)return;
   if(!pcm){$('recovery5').hidden=false;$('direct5').href=urls(k).at(-1);say('تعذّر فتح الآية '+k+'. جرّب الاستماع للسورة أو استخدم ملفًا.');return}
   at.push(length/R);length+=pcm.length;parts.push(pcm);
  }
  const pcm=new Float32Array(length);parts.forEach((p,j)=>pcm.set(p,Math.round(at[j]*R)));
  await useNew(a===b?blob:wav5(pcm,R),pcm,title,source,{s,a,b,at,reader:i,tokens9});
 }catch{if(thisJob===task)say('تعذّر فتح التلاوة. حاول مع مقطع أقصر.')}
 finally{if(thisJob===task){pending(false);fetcher=null;resetBring()}}
}

 function resetBring(){$('bring5').innerHTML=svg('headset')+'فتح الآية للتدريب'}
 function getCut(pcm){return split5(pcm,R)}
 async function useNew(blob,pcm,name,source='',verses=null,guided=false){
  const cuts=getCut(pcm);
  const entry={id:uid5(),type:'ref',at:Date.now(),name:name.slice(0,250),a:0,b:cuts[0][1],length:pcm.length/R,size:blob.size,source,verses};
  display(entry,pcm,cuts);await store(entry,blob);if(!guided)await openFull10(blob);
 }
 async function store(item,blob){
  const ok=await vault.put(meta(item),blob);
  if(!ok)say('الحفظ الدائم غير متاح أو المساحة ممتلئة. أنشئ نسخة احتياطية قبل إغلاق الصفحة.');
  await refresh();
 }
 async function importAudio(file,mine=false){
  if(!file||loading)return;cancelAll();pending(true);say('أقرأ التسجيل على جهازك…');
  const thisJob=++task;
  try{
   const pcm=await decode(file,mine);if(thisJob!==task)return;
   if(mine)await addTry(pcm);else await useNew(file,pcm,file.name);
  }catch(e){say(e.message)}
  finally{if(thisJob===task)pending(false)}
 }
 function display(entry,pcm,cuts){$('cutTip5').textContent='اسحب الطرفين أو عدّل الوقت. اختر موضع وقف مناسبًا، بحد أقصى 40 ثانية.';$('tagPanel6').open=false;
  closePlayer6();
  stopSound();$('studio').classList.add('hasRef');ref={...entry,pcm};pieces=cuts;oldCut=null;attempt=null;match=null;
  $('sWork').hidden=false;$('sOpen').hidden=true;$('sNew').hidden=false;
  $('sTitle').textContent=ref.name;$('compareGuide21').disabled=true;$('sResult').hidden=true;$('sRecord').hidden=true;$('sCut').hidden=false;
  const count=Math.min(2400,Math.floor(pcm.length/130));peaks=[];
  for(let k=0;k<count;k++){
   let hi=0,stop=Math.floor((k+1)*pcm.length/count);
   for(let j=Math.floor(k*pcm.length/count);j<stop;j+=4)hi=Math.max(hi,Math.abs(pcm[j]));
   peaks.push(hi);
  }
  const peak=Math.max(.01,...peaks);peaks=peaks.map(x=>Math.pow(x/peak,.64));
  $('piece5').innerHTML=options5(cuts.map((p,k)=>'المقطع '+(k+1)+' من '+pieces.length));
  $('pieces5').hidden=cuts.length<2;$('undo5').hidden=true;
  setCut(ref.a,ref.b,false);showTags6();displayText6();say('');paintState();if(tab==='studio'){if(guided9)$('masterPanel9').scrollIntoView({block:'start'});else rise()}
 }
 function setCut(a,b,saveIt=true,keepUndo=false){
  stopSound();attempt=null;match=null;selectedTime=null;
  if(!keepUndo)oldCut=null;
  $('undo5').hidden=!oldCut;$('compareGuide21').disabled=true;$('sResult').hidden=true;
  ref.a=clip(a,0,ref.length-1);ref.b=clip(b,ref.a+1,Math.min(ref.length,ref.a+40));
  $('start5').value=seconds(ref.a).replace('٫','.');$('end5').value=seconds(ref.b).replace('٫','.');
  $('sLength').textContent=dur().toFixed(2)+' ثانية';$('simpleFlowHint21').textContent='الجملة المختارة: '+dur().toFixed(1)+' ثانية. استمع، ثم ردّد، ثم اسمع الفرق. يمكنك تكرار السماع مرتين بضغطة واحدة.';$('sTo').textContent=clock(ref.length);
  seq=pieces.findIndex(([x,y])=>ref.a>=x&&ref.a<y);if(seq<0)seq=0;
  $('piece5').value=seq;$('before5').disabled=!seq;$('after5').disabled=seq===pieces.length-1;
  head=ref.a;$('sMarker').hidden=true;say('');drawWave();
  if(saveIt)saveCut();$('fit6').textContent='';if(!dragging){let keep9=saveIt&&guided9&&!$('trimPanel9').hidden;paintMaster9(true);if(keep9){$('trimPanel9').hidden=false;$('edit9').textContent='إخفاء التحديد'}}if(saveIt||!dragging)prepareCurve6();markText6(0);
 }
 let cutTimer;
 function saveCut(){
  clearTimeout(cutTimer);
  const item=meta(ref);cutTimer=setTimeout(()=>store(item),160);
 }
 function tweak(which,pos,saveIt=true){
  if(which==='start'){
   const a=clip(pos,0,ref.length-1);const b=clip(a>=ref.b-1?a+dur():ref.b,a+1,Math.min(a+40,ref.length));
   setCut(a,b,saveIt);
  }else{
   const b=clip(pos,1,ref.length);const a=clip(b<=ref.a+1?b-dur():ref.a,Math.max(0,b-40),b-1);
   setCut(a,b,saveIt);
  }
 }
 function visit(k){if(pieces[k])setCut(...pieces[k])}
 $('piece5').onchange=()=>visit(+$('piece5').value);
 $('after5').onclick=()=>visit(seq+1);$('before5').onclick=()=>visit(seq-1);
 for(const [kind,n] of [['start','Start'],['end','End']]){
  const get=()=>kind==='start'?ref.a:ref.b;
  $('back'+n+'5').onclick=()=>tweak(kind,get()-.25);
  $('add'+n+'5').onclick=()=>tweak(kind,get()+.25);
  const input=$(kind+'5');
  input.onchange=()=>{
   const arr=input.value.trim().replace(/[٠-٩]/g,x=>x.charCodeAt(0)-1632).replace(/[,٫]/g,'.').split(':').map(Number);
   if(arr.length>2||!arr.every(n=>Number.isFinite(n)&&n>=0)){input.value=seconds(get()).replace('٫','.');return}
   tweak(kind,arr.reduce((a,b)=>60*a+b,0));
  };
  input.onkeydown=e=>{if(e.key==='Enter')input.blur()};
 }
 function canvasFor(el){
  const w=el.clientWidth||720,h=el.clientHeight||120,scale=Math.min(2,window.devicePixelRatio||1);
  el.width=w*scale;el.height=h*scale;
  const g=el.getContext('2d');g.scale(scale,scale);return {g,w,h};
 }
 function drawWave(){
  if(!ref||tab!=='studio'||$('sCut').hidden)return;
  const {g,w,h}=canvasFor($('wave5')),a=w*ref.a/ref.length,b=w*ref.b/ref.length;
  g.fillStyle='#dee5eb';g.fillRect(a,0,b-a,h);
  g.lineWidth=2.1;g.lineCap='round';
  for(let i=1;i<w;i+=3.6){
   const y=(h-12)*.49*(peaks[Math.floor(i/w*peaks.length)]||.018);
   g.strokeStyle=i<a||i>b?'#b4c2cf':'#56728a';g.beginPath();g.moveTo(i,h/2-y);g.lineTo(i,h/2+y);g.stroke();
  }
  $('left5').style.left=100*a/w+'%';$('right5').style.left=100*b/w+'%';
 }
 const wrap5=$('waveWrap5');let dragging=null;
 const timeAt=e=>{const r=wrap5.getBoundingClientRect();return clip((e.clientX-r.left)/r.width)*ref.length};
 wrap5.onpointerdown=e=>{
  if(!ref||loading)return;
  const t=timeAt(e);
  dragging=e.target===$('left5')?'start':e.target===$('right5')?'end':null;
  if(!dragging){
   if(ref.length>40&&(t<ref.a||t>ref.b)){visit(pieces.findIndex(([s,k])=>s<=t&&t<k));return}
   if(t>=ref.a&&t<ref.b-.15){stopSound();playReference(t);return}
   dragging=t<ref.a?'start':'end';tweak(dragging,t,false);
  }
  wrap5.setPointerCapture(e.pointerId);
 };
 wrap5.onpointermove=e=>{if(dragging)tweak(dragging,timeAt(e),false)};
 wrap5.onlostpointercapture=()=>{if(dragging){saveCut();prepareCurve6();paintMaster9(true)}dragging=null};
 $('undo5').onclick=()=>{if(oldCut)setCut(...oldCut)};
 $('pickRef5').onclick=()=>$('fileRef5').click();
 $('bring5').onclick=fetchVerse;
 $('pickTake5').onclick=()=>{stopSound();$('fileTake5').click()};
 for(const [el,mine] of [['fileRef5',false],['fileTake5',true]])$(el).onchange=e=>{
  const f=e.target.files[0];e.target.value='';importAudio(f,mine);
 };

 const speaker=new Audio();
 speaker.preload='auto';speaker.setAttribute('playsinline','');
 function stopSound(){if(tap9)stopTap9();
  token++;
  const p=playing5;playing5=null;
  speaker.onended=speaker.onerror=null;speaker.pause();
  if(p){
   if(p.url){speaker.removeAttribute('src');speaker.load();URL.revokeObjectURL(p.url)}
   cancelAnimationFrame(p.raf);clearTimeout(p.pause);
   if(p.button){
    p.button.classList.remove('playing5');icon(p.button,p.originalIcon);p.button.querySelector('span').textContent=p.title;
   }
  }
  $('sMarker').hidden=true;
  if(match?.line&&ref)drawChart();
 }
 function markPosition(p){
  if(p!==playing5)return;
  const item=p.current;
  if(item){
   const now=speaker.currentTime+item.t;if(!item.mine){if(!mic5?.recording)paintTarget6(mic5,now);if(!mic5?.blind)markText6(now)}
   let cursor=item.mine?(match?.line?pairTime(match.line,now,true):null):now;
   if(cursor!==null){
    $('sMarker').hidden=false;$('sMarker').style.left=100*(ref.a+clip(cursor,0,dur()))/ref.length+'%';
    if(match?.line)drawChart(cursor);
   }
  }
  p.raf=requestAnimationFrame(()=>markPosition(p));
 }
 function queueAudio(list,button,then=null,loop=false){
  const replay=playing5&&button&&playing5.button===button;
  cutAudio();stopSound();if(replay)return;
  const p={button,i:0,times:1,key:token};
  if(button){
   p.title=button.querySelector('span').textContent;
   p.originalIcon=button.querySelector('use').getAttribute('href').slice(1);
   icon(button,'stop');button.querySelector('span').textContent='إيقاف';button.classList.add('playing5');
  }
  playing5=p;markPosition(p);
  function error(){
   if(p!==playing5)return;
   stopSound();if(mic5)dropMic();say('تعذّر تشغيل الصوت في هذا المتصفّح. جرّب فتح الملف في متصفّح مستقل.');
  }
  function next(){
   if(p!==playing5)return;
   if(p.i>=list.length){
    if(!loop||!$('loop5').checked||(+$('repeat6').value>0&&p.times>=+$('repeat6').value)){stopSound();then?.();return}
    p.i=0;p.times++;
   }
   const q=list[p.i++];p.current=q;
   if(p.url)URL.revokeObjectURL(p.url);
   p.url=URL.createObjectURL(wav5(q.data,R));
   speaker.onerror=error;speaker.onended=()=>{
    if(p!==playing5)return;
    p.current=null;
    if(p.i===list.length&&!loop)next();else p.pause=setTimeout(next,420);
   };
   speaker.src=p.url;speaker.preservesPitch=true;speaker.playbackRate=q.rate||1;
   speaker.play().catch(error);
  }
  next();
 }
 function refPart(t=0,end=dur(),rate=+$('rate5').value){return {data:current().subarray(Math.round(t*R),Math.round(end*R)),t,rate}}
 function myPart(t=0,end=attempt.length,rate=1){return {data:attempt.pcm.subarray(Math.round(t*R),Math.round(end*R)),t,mine:true,rate}}
 function playReference(absolute=ref.a){queueAudio([refPart(absolute-ref.a)],$('listen5'),null,true)}
 $('hearGuide21').onclick=()=>{$('listen5').click()};
 $('twiceGuide21').onclick=()=>queueAudio([refPart(),refPart()],$('twiceGuide21'));
 $('recordGuide21').onclick=()=>{if($('withGuide22').checked)$('only7').checked=false;askMic(false)};
 $('compareGuide21').onclick=()=>{if(attempt)$('whole5').click()};
 $('listen5').onclick=()=>{playReference();$('targetBox6').scrollIntoView({block:'nearest'})};$('repeat6').onchange=()=>{$('loop5').checked=true};$('rate5').onchange=()=>{if(playing5)speaker.playbackRate=+$('rate5').value};
 $('my5').onclick=()=>queueAudio([myPart()],$('my5'));
 $('whole5').onclick=()=>queueAudio([refPart(0,dur(),1),myPart()],$('whole5'));
 function dropMic(){
  const v=mic5;if(!v)return;stopSound();$('verse6').hidden=!ref?.verses;
  mic5=null;clearInterval(v.timer);clearInterval(v.ticker);
  if(v.stream)for(const track of v.stream.getTracks()){track.onended=null;track.stop()}
  if(v.node){if(v.node.port){v.node.port.onmessage=null;v.node.port.close()}else v.node.onaudioprocess=null}
  for(const node of [v.src,v.node,v.mute])try{node?.disconnect()}catch{}
  $('sRecord').hidden=true;$('sCut').hidden=false;$('sResult').hidden=!attempt;
  for(const el of ['sRename','sHistory','sBackup'])$(el).disabled=false;
  drawWave();if(match?.line)drawChart();
 }
 function cancelAll(){player6.pause();
  ++task;fetcher?.abort();fetcher=null;stopSound();dropMic();pending(false);resetBring();
 }
 function abort(){cancelAll();say('أُلغيت المحاولة ولم يُحفظ تسجيل جديد.')}
 function haltStudio(){player6.pause();cutAudio();
  const busy=loading,hasMic=!!mic5;
  if(hasMic)abort();else if(busy){cancelAll();say('توقّفت العملية. يمكنك إعادة المحاولة.')}else stopSound();
 }
 function cue5(title,info){$('sCountdown').textContent=title;$('sNote').textContent=info}
 let prepared=null;
 async function buildInput(ac){
  if(ac.audioWorklet&&window.AudioWorkletNode)try{
   if(prepared!==ac){
    const code='class MqVoiceSampler extends AudioWorkletProcessor{process(i){const x=i[0]&&i[0][0];if(x)this.port.postMessage(x);return true}}registerProcessor("mq-voice-5",MqVoiceSampler)';
    const url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
    try{await ac.audioWorklet.addModule(url);prepared=ac}finally{URL.revokeObjectURL(url)}
   }
   return new AudioWorkletNode(ac,'mq-voice-5');
  }catch{}
  return ac.createScriptProcessor(2048,1,1);
 }
 function countIn(v){
  if(mic5!==v)return;
  let i=2;cue5('استعدّ · '+i,'سيبدأ التسجيل بعد العدّ. ردّد نفس الجملة بصوتك الطبيعي.');
  v.timer=setInterval(()=>{
   if(mic5!==v)return;
   if(--i>0){cue5('استعدّ · '+i,'سيبدأ التسجيل بعد العدّ.');return}
   clearInterval(v.timer);v.recording=true;v.began=performance.now();beginFollow6(v);
   $('finish5').hidden=false;cue5('دورك الآن','ردّد الجملة ثم اضغط «إنهاء ومقارنة».');$('sRecord').scrollIntoView({block:'nearest'});
   const maxTime=Math.min(75,Math.max(12,Math.ceil(dur()*1.65/Math.max(.55,+$('rate5').value||1))+6));
   v.ticker=setInterval(()=>{
    if(mic5!==v)return;
    const elapsed=(performance.now()-v.began)/1000;
    $('recMeter').firstElementChild.style.width=(clip(v.peak*3.1)*100)+'%';v.peak=0;
    cue5('أسجّل محاولتك · '+clock(elapsed),elapsed>2&&v.energy<.003?'الصوت خافت جدًا. تأكّد من الميكروفون.':'عند انتهاء الجملة اضغط «إنهاء ومقارنة». الحدّ '+maxTime+' ثانية.');
    if(elapsed>=maxTime)finish();
   },100);
  },1000);
 }
 async function askMic(first,ticket=null){
  if(mic5||loading||!ref)return;
  stopSound();cutAudio();say('');if($('curveHint6').textContent==='أرسم النغمة…'){say('انتظر حتى يكتمل تحليل الجملة ثم ابدأ.');return}
  if(!navigator.mediaDevices?.getUserMedia||!window.isSecureContext){say('لا يمكن تشغيل الميكروفون هنا. افتح الملف مباشرة في متصفح مستقل أو اختر محاولتك من ملف.');return}
  const v=mic5={chunks:[],n:0,peak:0,energy:0};v.ticket9=ticket;v.speed9=+$('rate5').value||1;
  $('recMeter').firstElementChild.style.width='0';$('sRecord').hidden=false;$('sCut').hidden=true;
  $('sResult').hidden=true;$('finish5').hidden=true;
  for(const el of ['sRename','sHistory','sBackup'])$(el).disabled=true;
  cue5('إذن الميكروفون','اسمح باستخدام الميكروفون. لن يُحفظ صوت قبل انتهاء العدّ.');arm6(v);
  try{
   const ac=audioContext(),resume=ac.resume().catch(()=>{});
   const stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:{ideal:1},autoGainControl:false,echoCancellation:true,noiseSuppression:false},video:false});
   if(v!==mic5){stream.getTracks().forEach(t=>t.stop());return}
   v.stream=stream;v.rate=ac.sampleRate;
   stream.getAudioTracks()[0].onended=()=>{if(v===mic5){stopSound();dropMic();say('انقطع الميكروفون. حاول مجددًا.')}};
   await Promise.race([resume,waitMs(1600)]);if(v!==mic5)return;
   if(ac.state!=='running')throw Error('Audio');
   v.node=await buildInput(ac);
   if(v!==mic5){v.node.disconnect();return}
   v.src=ac.createMediaStreamSource(stream);v.mute=ac.createGain();v.mute.gain.value=0;
   function receive(x){
    if(!v.recording||mic5!==v||v.n>v.rate*76)return;
    v.chunks.push(x);v.n+=x.length;v.liveMeter?.(x);
    for(let i=0;i<x.length;i+=3)v.peak=Math.max(v.peak,Math.abs(x[i]));
    v.energy=Math.max(v.energy,v.peak);
   }
   if(v.node.port)v.node.port.onmessage=e=>receive(e.data);
   else v.node.onaudioprocess=e=>receive(e.inputBuffer.getChannelData(0).slice());
   v.src.connect(v.node);v.node.connect(v.mute);v.mute.connect(ac.destination);
   if(first&&!v.accompany){
    cue5($('only7').checked&&curve6.length>=10?'استمع للنغمة':'استمع للقارئ','ستظهر إشارة البدء بعد انتهاء الجملة. الميكروفون جاهز ولا يُحفظ الصوت الآن.');
    queueAudio([model7()],null,()=>countIn(v));
   }else countIn(v);
  }catch(e){
   if(v!==mic5)return;
   stopSound();dropMic();
   say(e.name==='NotAllowedError'?'تعذّر الحصول على إذن الميكروفون. اسمح به من إعدادات المتصفّح، أو اختر محاولتك من ملف.':'تعذّر تشغيل الميكروفون. تحقّق من جهاز الإدخال أو استخدم خيار الملف.');
  }
 }
 function finish(){
  const v=mic5;if(!v?.recording)return;
  v.recording=false;dropMic();
  if(v.n<v.rate*.75||v.energy<.0012){say('لم ألتقط صوتًا كافيًا. جرّب تسجيل جملة كاملة في مكان هادئ.');return}
  const pcm=new Float32Array(v.n);let i=0;
  for(const x of v.chunks){pcm.set(x,i);i+=x.length}
  pending(true);const thisJob=++task;
  captured9={...(v.ticket9||{}),speed:v.speed9};addTry(resample(pcm,v.rate)).catch(()=>say('تعذّرت المقارنة، أعد المحاولة.')).finally(()=>{if(task===thisJob)pending(false)});
 }
 $('practice5').onclick=()=>askMic(true);$('now5').onclick=$('again5').onclick=()=>askMic(false);
 $('abort5').onclick=abort;$('finish5').onclick=finish;
 $('mode5').onclick=()=>{const file=new File([wav5(current(),R)],ref.name+' · الجملة.wav',{type:'audio/wav'});switchTo('detect');$('file').onchange({target:{files:[file],value:''}})};
 $('download5').onclick=()=>saveAs5(wav5(attempt.pcm,R),downloadName(ref.name)+'-ترديد.wav');

 async function pitchFor(pcm,key){
  const detector=makePitch(R,.0011),frames=[],step=Math.round(R*hop);
  let timer=performance.now();
  for(let i=0;i+detector.size<=pcm.length;i+=step){
   frames.push(detector.read(pcm,i));
   if(performance.now()-timer>24){await waitMs(0);if(key!==task)return null;timer=performance.now()}
  }
  return frames;
 }
 async function addTry(pcm,loaded=null){
  const key=task;
  stopSound();say('أقارن النغمة والتوقيت…');
  const a=await pitchFor(current(),key);
  if(!a||key!==task)return;
  const b=await pitchFor(pcm,key);
  if(!b||key!==task)return;
  const result=compare5(a,b),blob=loaded?null:wav5(pcm,R);
  const item=loaded||{id:uid5(),register9:ref.register9?.a===ref.a&&ref.register9?.b===ref.b?ref.register9.sample:null,parent:ref.id,type:'take',name:ref.name,at:Date.now(),length:pcm.length/R,a:ref.a,b:ref.b,size:blob.size,err:result.line?Math.round(result.error):null};
  attempt={...item,pcm};match=result;selectedTime=null;feedback9(result,loaded);if(!loaded){item.info9=attempt.info9;item.speed9=attempt.speed9}
  say('');showResult();if(!loaded){if(result.line)log6.log('voice',1,1,0,0,{info9:item.info9});await store(item,blob)}
 }
 const spotTip=diff=>Math.abs(diff)>500?'هناك فرق كبير في الطبقة. تأكّد أولًا من توافق الكلمات والوقف، فقد تكون المحاذاة غير دقيقة.':diff>55?'نغمتك أعلى هنا بعد مراعاة فرق الطبقة. جرّب خفض النغمة قليلًا مع الحفاظ على علوّ الصوت المريح.':diff< -55?'نغمتك أخفض هنا بعد مراعاة فرق الطبقة. جرّب رفع النغمة قليلًا دون زيادة شدّة الصوت.':'النغمتان متقاربتان هنا. استمع إلى توقيت الصعود والهبوط وموضع الوقف.';
 function showResult(){
  $('sResult').hidden=false;$('compareGuide21').disabled=!attempt;
  const ok=!!match?.line;$('ending6').hidden=!ok;review6(); 
  const areas=focus8(match);
  if(areas?.length){
   const panel=$('focus8');panel.hidden=false;
   for(const x of areas){
    const b=document.createElement('button');b.className='mini5';
    b.textContent=x.t.toFixed(1)+' ث · '+(x.delta>0?' انزل':' اصعد')+' '+Math.round(Math.abs(x.delta))+' سنت';
    b.onclick=()=>{setFocus(x.t);$('hearPair5').onclick()};panel.append(b);
   }
  }

  for(const el of ['sPlot','sMetrics','sFocus','sTap'])$(el).hidden=!ok;
  if(!ok)$('sVerdict').textContent=match.reason;
  else{
   const d=match.db-match.da/(attempt.speed9||1);
   const feedback=Math.abs(d)<.4?'مدّة الجملة متقاربة.':'مدّة محاولتك '+(d>0?'أطول':'أقصر')+' بنحو '+Math.abs(d).toFixed(1)+' ثانية.';
   $('sVerdict').textContent=feedback+(match.focus?' ركّز على الجزء المظلّل، فهو من أوضح مواضع الاختلاف.':' اضغط على أي موضع لسماع الجملتين عنده.');
   const metric=(h,value)=>'<div><span>'+h+'</span><b>'+value+'</b></div>';
   $('sMetrics').innerHTML=metric('المدّة المطلوبة',(match.da/(attempt.speed9||1)).toFixed(1)+' ث')+metric('مدّة محاولتك',match.db.toFixed(1)+' ث')+metric('الفرق المعتاد',(match.error<.5?'أقل من سنت':Math.round(match.error)+' سنت'));
   setFocus(match.focus?.t??Math.max(.45,match.spanA-.78));
  }
  $('sResult').scrollIntoView({behavior:'instant',block:'start'});
 }
 function rangeFor(t){
  const w=Math.min(dur(),Math.max(2.4,Math.min(4.4,dur()*.42)));
  const a=clip(t-w/2,0,Math.max(0,dur()-w)),b=a+w;
  const c=clip(pairTime(match.line,a),0,Math.max(0,attempt.length-.55));
  const d=clip(pairTime(match.line,b),c+.5,attempt.length);
  return [a,b,c,d];
 }
 function setFocus(t){
  stopSound();selectedTime=clip(t,0,dur());
  const [a,b]=rangeFor(selectedTime);
  $('sWhere').textContent='من '+a.toFixed(1)+' إلى '+b.toFixed(1)+' ثانية';
  const seg=match.line.filter(p=>Math.abs(p.t-selectedTime)<.32);
  $('sHint').textContent=seg.length>=3?motion6(match.line,selectedTime)+spotTip(middleNumber(seg.map(p=>p.delta))):'لم ألتقط نغمات كافية هنا. اختر موضعًا تتّضح فيه النبرة في الرسم.';
  $('retry5').textContent=b-a>=dur()-.06?'أعد تسجيل الجملة':'تدرّب على هذا الجزء';
  drawChart();
 }
 function drawChart(playhead){
  if(!ref||!match?.line||tab!=='studio'||$('sResult').hidden)return;
  const {w,h,g}=canvasFor($('graph5'));
  const vals=match.line.flatMap(p=>[p.ref,p.mine]).sort((x,y)=>x-y);
  const lo=quantile(vals,.018),hi=quantile(vals,.982),center=(hi+lo)*.5,scale=Math.max(430,(hi-lo)+190);
  const x=t=>8+(w-16)*t/dur(),y=c=>12+(h-40)*(.5-(c-center)/scale);
  const [a,b]=rangeFor(selectedTime);
  g.fillStyle='#ebeff2';g.fillRect(x(a),0,x(b)-x(a),h-25);
  g.font='12px Segoe UI,Arial';g.textAlign='center';g.direction='ltr';
  for(let k=0;k<=4;k++){
   const yy=12+(h-40)*k/4;
   g.beginPath();g.moveTo(4,yy);g.lineTo(w-4,yy);g.strokeStyle='#d3dce3';g.lineWidth=1;g.stroke();
   g.fillStyle='#4d5c69';g.fillText((k*dur()/4).toFixed(1)+'s',clip(x(k*dur()/4),21,w-21),h-6);
  }
  g.save();g.beginPath();g.rect(0,2,w,h-26);g.clip();
  for(const [attr,color] of [['ref','#4f7393'],['mine','#5c7a93']]){
   g.lineWidth=attr==='ref'?3:2.15;g.lineCap='round';g.strokeStyle=color;g.lineJoin='round';
   if(attr==='mine')g.setLineDash([5,3]);
   g.beginPath();let prev=null;
   for(const s of match.line){
    const yy=y(s[attr]);
    if(!prev||s.t-prev.t>Math.max(.12,dur()/450)||s.u-prev.u>Math.max(.14,attempt.length/450)||Math.abs(s[attr]-prev[attr])>355)g.moveTo(x(s.t),yy);
    else if(attr==='mine'){g.beginPath();g.moveTo(x(prev.t),y(prev[attr]));g.lineTo(x(s.t),yy);g.strokeStyle=Math.abs(s.delta)<=70?'#5c7a93':'#d24d2e';g.stroke()}else g.lineTo(x(s.t),yy);
    prev=s;
   }
   g.stroke();
  }
  g.restore();const xx=x(playhead??selectedTime);
  g.beginPath();g.moveTo(xx,0);g.lineTo(xx,h-25);g.strokeStyle='#42576a';g.lineWidth=1.4;g.stroke();
 }
 $('graph5').onclick=e=>{
  if(!match?.line)return;
  const rect=$('graph5').getBoundingClientRect();
  setFocus((e.clientX-rect.left-8)/(rect.width-16)*dur());
 };
 $('graph5').onkeydown=e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();setFocus(selectedTime+(e.key==='ArrowRight'?.3:-.3))}
 };
 $('hearPair5').onclick=()=>{
  const [a,b,c,d]=rangeFor(selectedTime);
  queueAudio([refPart(a,b),myPart(c,d,+$('rate5').value)],$('hearPair5'));
 };
 $('retry5').onclick=()=>{
  const [a,b]=rangeFor(selectedTime);
  if(b-a<dur()-.06){
   oldCut=[ref.a,ref.b];setCut(ref.a+a,ref.a+b,true,true);
   $('sCut').scrollIntoView({block:'nearest'});say('تم تحديد الجزء. استمع إليه ثم سجّل محاولتك الجديدة.');
  }else askMic(true);
 };
 window.addEventListener('resize',()=>{drawWave();drawChart()});

 function paintState(){
  const ok=vault.stable();
  $('local5').textContent=ok?'الحفظ محلي في هذا المتصفّح · النقل بين الأجهزة يدوي':'التخزين الدائم غير متاح · احتفظ بنسخة قبل الإغلاق';
  const refs=rows.filter(i=>i.type==='ref');
  $('libraryCount').textContent=refs.length;
  $('continue5').hidden=!refs.length;
  const recent=rows.find(i=>i.type==='ref'||i.type==='take');
  const latest=recent?.type==='take'?refs.find(i=>i.id===recent.parent):refs[0];
  if(latest){
   $('last5').textContent='تابع التدريب · '+latest.name;$('last5').onclick=()=>loadRow(latest);
  }
  if(ref){
   $('sSaved').textContent=ok&&rows.some(r=>r.id===ref.id)?'محفوظ في مكتبتي على هذا الجهاز':'في هذه الجلسة';
   $('sHistory').textContent='المحاولات ('+rows.filter(r=>r.parent===ref.id).length+')';
  }
 }
 async function refresh(){rows=await vault.items();paintState()}
 function resetView(){$('compareGuide21').disabled=true;resetFull10();wordBack9=null;wordsState9=[];captured9=null;
  cancelAll();$('studio').classList.remove('hasRef');ref=null;attempt=null;match=null;pieces=[];peaks=[];oldCut=null;
  $('sTitle').textContent=guided9?'أتقن تلاوة':'تدرّب مع قارئك المفضّل';$('sOpen').hidden=false;$('sWork').hidden=true;$('sNew').hidden=true;$('recovery5').hidden=true;say('');paintState();rise();
 }
 async function loadRow(row){
  if(!row)return;
  if($('archive5').open)$('archive5').close();
  cancelAll();pending(true);say('أفتح التسجيل المحفوظ…');const thisJob=++task;
  try{
   const source=row.type==='take'?rows.find(r=>r.id===row.parent):row;
   if(!source)throw Error('تعذّر العثور على تسجيل القارئ.');
   const pcm=ref?.id===source.id?ref.pcm:await decode(await vault.audio(source.id));
   if(thisJob!==task)return;
   const own=row.type==='take'?await decode(await vault.audio(row.id),true):null;
   if(thisJob!==task)return;
   display({...source,a:row.a,b:row.b,length:pcm.length/R},pcm,getCut(pcm));
   if(own)await addTry(own,row);else await openFull10();
  }catch(e){if(task===thisJob)say(e.message)}
  finally{if(task===thisJob)pending(false)}
 }
 function actionBtn(title,fn,className='textbtn'){
  const b=document.createElement('button');b.textContent=title;b.onclick=fn;b.className=className;return b;
 }
 const dateShort=x=>new Date(x).toLocaleString('ar',{year:'numeric',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'});
 function drawLibrary(){
  const list=$('archiveList5'),query=cleanName($('filter5').value);
  list.replaceChildren();
  const parent=rows.find(x=>x.id===activeParent);$('onlyBox6').hidden=!!parent;$('recommendArea6').hidden=!!parent;
  $('allRefs5').hidden=!parent;$('filter5').hidden=!!parent;
  $('archiveHead5').textContent=parent?'محاولاتي':'مكتبتي';
  const wanted=rows.filter(r=>parent?r.parent===parent.id:r.type==='ref'&&(!$('onlyStars6').checked||r.star)&&cleanName([r.name,r.tag,r.note].join(' ')).includes(query));
  $('libraryInfo').textContent=parent?parent.name:'التلاوات ومحاولاتك المحفوظة هنا · '+(rows.filter(r=>r.type==='ref'||r.type==='take').reduce((s,r)=>s+r.size,0)/1048576).toFixed(1)+' م.ب';
  if(!wanted.length){
   const p=document.createElement('p');p.textContent=parent?'ستظهر محاولاتك هنا بعد تسجيلها.':query||$('onlyStars6').checked?'لا توجد نتائج مطابقة.':'اختر آية أو افتح تلاوة من جهازك لتظهر هنا.';list.append(p);
  }
  for(const [ix,row] of wanted.entries()){
   const div=document.createElement('div');div.className='savedRow5';
   const title=document.createElement('b');title.textContent=parent?'المحاولة '+(wanted.length-ix)+' · '+dateShort(row.at):(row.star?'مفضّل · ':'')+row.name+(row.tag?' · '+row.tag:'');
   const sub=document.createElement('span');
   sub.textContent=parent?'الجملة '+rangeName(row.a,row.b)+' · '+(Number.isFinite(row.err)?'فرق معتاد '+row.err+' سنت':'المقارنة غير محسومة'):clock(row.length)+' · '+dateShort(row.at);
   const tools=document.createElement('div');tools.className='sGroup';
   tools.append(actionBtn(parent?'اسمع وقارن':'فتح',()=>loadRow(row),'mini5'));
   const related=rows.filter(r=>r.parent===row.id);
   if(!parent)tools.append(actionBtn('محاولاتي ('+related.length+')',()=>{activeParent=row.id;drawLibrary()}));
   tools.append(actionBtn('حذف',async()=>{
    if(!confirm(parent?'هل تريد حذف هذه المحاولة من هذا المتصفّح؟':'حذف هذه التلاوة ومحاولاتها وعددها '+related.length+' من هذا المتصفّح؟'))return;
    clearTimeout(cutTimer);
    const ids=[row.id,...related.map(r=>r.id)];
    try{
     await vault.remove(ids);
     if(ids.includes(ref?.id))resetView();
     else if(ids.includes(attempt?.id)){attempt=null;match=null;$('sResult').hidden=true}
     await refresh();drawLibrary();
    }catch{$('libraryInfo').textContent='تعذّر إكمال الحذف. حاول من جديد.'}
   },'textbtn remove5'));
   div.append(title,sub,tools);list.append(div);
  }
  $('archive5').scrollTop=0;
 }
 async function library(parent=null){
  recordingLibrary20.show('studio');
  if(mic5)abort();else stopSound();
  activeParent=parent;$('filter5').value='';$('recResult6').replaceChildren();await refresh();drawLibrary();$('archive5').showModal();
 }
 $('filter5').oninput=drawLibrary;
 $('allRefs5').onclick=()=>{activeParent=null;$('filter5').value='';drawLibrary()};
 $('sNew').onclick=resetView;
 $('sLibrary').onclick=()=>library();$('sHistory').onclick=()=>library(ref.id);
 $('sRename').onclick=async()=>{
  stopSound();
  const title=prompt('اسم القارئ والتلاوة',ref.name)?.trim().slice(0,180);
  if(!title)return;
  clearTimeout(cutTimer);ref.name=title;$('sTitle').textContent=title;await store(ref);
 };
 let restoring=false,archiving=false;
 function backupView(importing){
  if(archiving)return;
  restoring=importing;
  $('backupForm5').reset();$('readBack5').hidden=!importing;$('newBack5').hidden=importing;
  $('fromDisk5').required=importing;$('againPass5').required=!importing;
  $('import5').setAttribute('aria-pressed',String(importing));$('export5').setAttribute('aria-pressed',String(!importing));
  $('runBackup5').textContent=importing?'استعادة ودمج':'تنزيل نسخة مشفّرة';
  $('backupNote5').textContent='';
 }
 $('sBackup').onclick=()=>{
  stopSound();backupView(false);$('backup5').showModal();
 };
 $('export5').onclick=()=>backupView(false);$('import5').onclick=()=>backupView(true);
 $('backup5').addEventListener('close',()=>{if(!archiving)$('backupForm5').reset()});
 $('backupForm5').onsubmit=async e=>{
  e.preventDefault();if(archiving)return;
  const pass=$('pass5').value;
  if(!crypto.subtle){$('backupNote5').textContent='التشفير غير متاح هنا. افتح الملف في متصفّح مستقل على جهازك.';return}
  if(!restoring&&pass!==$('againPass5').value){$('backupNote5').textContent='كلمتا المرور غير متطابقتين.';return}
  archiving=true;
  const panel=$('backup5');panel.querySelector('.dismiss').disabled=true;panel.oncancel=e=>e.preventDefault();panel.onclick=null;
  $('runBackup5').disabled=true;$('backupNote5').textContent='جارٍ تجهيز البيانات على جهازك…';
  try{
   if(!restoring){
    const blob=await backup5(pass,{...record,trainer6:log6.data});
    saveAs5(blob,'Maqam-'+new Date().toISOString().slice(0,10)+'.maqam');
    $('backupNote5').textContent='أُعدّت النسخة للتنزيل. تحقّق من حفظ الملف قبل نقله أو حذف بيانات المتصفّح.';
   }else{
    const bundle=await unpack5($('fromDisk5').files[0],pass);
    const known=new Set((await vault.items()).map(r=>r.id));
    const missing=bundle.rows.filter(r=>!known.has(r.item.id));
    await vault.restore(missing);log6.merge(bundle.trainer6);
    const r=bundle.progress;
    const wasEmpty=!sumStages()&&!record.logs.length&&!record.cards.length;
    record.steps=record.steps.map((s,i)=>s|r.steps[i]);record.cards=[...new Set([...record.cards,...r.cards])];
    if(wasEmpty)record.id=r.id;
    const same=(x,y)=>x[0]===y[0]&&x[1]===y[1];
    let prefix=0;while(prefix<Math.min(r.logs.length,record.logs.length)&&same(record.logs[prefix],r.logs[prefix]))prefix++;
    const newer=r.logs.slice(prefix),already=newer.length<=record.logs.length&&newer.every((a,k)=>same(a,record.logs[record.logs.length-newer.length+k]));
    if(!already)record.logs=record.logs.concat(newer).slice(-200);
    save();loadLesson(record.id);drawAtlas();updateLink();quiz=null;ladder6.draw();await refresh();
    $('backupNote5').textContent='تم الدمج. أُضيف '+missing.length+' من التسجيلات والمحاولات الجديدة.'+(persist?'':' تعذّر حفظ تقدّم الدروس محليًا.');
   }
   $('backupForm5').reset();
  }catch(e){$('backupNote5').textContent=restoring?'تعذّرت الاستعادة. تحقّق من كلمة المرور وسلامة النسخة ومساحة التخزين.':'تعذّر تجهيز النسخة. تحقّق من مساحة ذاكرة الجهاز.'}
  finally{archiving=false;$('runBackup5').disabled=false;panel.querySelector('.dismiss').disabled=false;panel.oncancel=null}
 };
let curve6=[],curveKey6='',preparedCurve6=0;
function prepareCurve6(){
 if(!ref)return;
 const key=[ref.id,ref.a,ref.b].join(':');if(key===curveKey6&&curve6.length){paintTarget6();return}
 curveKey6=key;curve6=[];$('analyze9').disabled=true;$('segmentMsg9').textContent='';$('sections9').replaceChildren();buildLab7();const serial=++preparedCurve6;
 $('curveHint6').textContent='أرسم النغمة…';
 const data=current(),detector=makePitch(R,.0011),frames=[],step=Math.round(R*hop);
 let i=0;
 function batch(){
  if(serial!==preparedCurve6||!ref)return;
  const start=performance.now();
  for(;i+detector.size<=data.length;i+=step){
   frames.push(detector.read(data,i));if(performance.now()-start>18){i+=step;setTimeout(batch,0);return}
  }
  curve6=contour5(frames);buildLab7();describe9(frames,curve6);
  $('curveHint6').textContent=curve6.length<10?'النغمة غير واضحة. جرّب مقطعًا بصوت منفرد.':'اقرأ الخط من اليسار إلى اليمين. كلما ارتفع، ارفع النغمة دون زيادة شدّة الصوت.';
  paintTarget6();
 }
 batch();
}
function paintTarget6(v=mic5,playT=null){
 if(!ref||tab!=='studio')return;
 const canvas=$(v?'livePlot6':'target6');
 if(v?.blind)return;
 const {w,h,g}=canvasFor(canvas),tr=v?.follow;
 const points=tr?.points||curve6;
 const low=points.sorted6||(points.sorted6=points.map(p=>p.c).sort((a,b)=>a-b));
 const l=low.length?quantile(low,.015):0,u=low.length?quantile(low,.985):0;
 const spread=Math.max(520,u-l+280);
 const mid=(l+u)/2,time=playT??tr?.t??0;
 const windowLen=v?Math.min(dur(),w<530?5.5:9):dur(),begin=clip(time-windowLen*.42,0,dur()-windowLen);
 const x=t=>12+(t-begin)/windowLen*(w-24),y=c=>clip(9+(h-37)*(.5-(c-mid)/spread),6,h-25);
 g.lineCap='round';g.lineJoin='round';g.fillStyle='#fff';g.fillRect(0,0,w,h);
 for(let i=0;i<5;i++){
  const yy=10+i*(h-37)/4;
  g.strokeStyle='#e4e9ee';g.lineWidth=1;g.beginPath();g.moveTo(0,yy);g.lineTo(w,yy);g.stroke();
 }
 g.direction='ltr';g.textAlign='center';g.font='12px Segoe UI,Arial';g.fillStyle='#576673';
 for(let i=0;i<=4;i++){let t=begin+i*windowLen/4;g.fillText(t.toFixed(1)+'s',clip(x(t),20,w-20),h-6)}
 function draw(arr,mine){
  let prev=null;g.lineWidth=mine?2.6:3.3;g.strokeStyle=mine?'#5c7a93':'#4f7393';g.beginPath();
  for(let i=0;i<arr.length;i++){
   const p=arr[i];if(p.t<begin-.04||p.t>begin+windowLen+.04)continue;
   const X=x(p.t),Y=y(p.c);
   if(mine&&p.delta!=null){g.fillStyle=Math.abs(p.delta)>46?'rgba(211,72,41,.26)':'rgba(2,169,102,.22)';g.fillRect(X-1,Y-5,4,10)}
   if(!prev||p.t-prev.t>.13||p.at-prev.at>.15||Math.abs(p.c-prev.c)>360)g.moveTo(X,Y);else if(mine){g.beginPath();g.moveTo(x(prev.t),y(prev.c));g.lineTo(X,Y);g.strokeStyle=p.delta==null?'#85938e':Math.abs(p.delta)<=46?'#5c7a93':'#d24d2e';g.stroke()}else g.lineTo(X,Y);
   prev=p;
  }g.stroke();
 }
 if(!v&&chosen7){g.fillStyle='rgba(246,180,61,.25)';g.fillRect(x(chosen7.a),0,x(chosen7.b)-x(chosen7.a),h-22)}
 if(v){
  g.strokeStyle='rgba(14,151,113,.14)';g.lineWidth=Math.max(5,92*(h-37)/spread);
  g.beginPath();let prev=null;
  for(const p of points){
   if(p.t<begin||p.t>begin+windowLen)continue;
   if(!prev||p.t-prev.t>.13||Math.abs(p.c-prev.c)>360)g.moveTo(x(p.t),y(p.c));else g.lineTo(x(p.t),y(p.c));
   prev=p;
  }g.stroke();
 }

 draw(points,false);
 if(tr)draw(tr.history,true);
 const xx=x(clip(time,0,dur()));g.strokeStyle='#506a80';g.lineWidth=1.25;g.beginPath();g.moveTo(xx,0);g.lineTo(xx,h-22);g.stroke();
 const last=tr?.history.at(-1);
 if(last&&tr.locked){g.beginPath();g.arc(xx,y(last.c),6.5,0,Math.PI*2);g.fillStyle=Math.abs(tr.delta)<=46?'#56728a':'#ca4e35';g.fill();g.strokeStyle='white';g.lineWidth=2;g.stroke()}
}
function arm6(v){
 prepareCurve6();v.blind=$('style6').value==='blind';if(v.blind)$('sResult').hidden=true;$('liveWords9').hidden=!guided9||v.blind||!wordsState9.length;v.accompany=$('style6').value==='together';
 v.fixed=v.accompany||$('pace6').value==='fixed';
 $('live6').hidden=v.blind;$('verse6').hidden=v.blind||!$('verseLines6').textContent;
 $('realCue6').textContent=v.fixed?'مع توقيت القارئ':'بانتظار بداية صوتك';$('realCue6').className='';
 $('liveClock6').textContent='';$('nextMove6').textContent='';paintTarget6(v);$('sRecord').scrollIntoView({block:'nearest'});
}
function beginFollow6(v){
 if(v.accompany)queueAudio([model7()],null);
 if(v.blind)return;
 const setting=$('offset6').value;
 const offset=setting==='personal'?personalOffset6():setting==='same'?0:setting==='custom'&&curve6.length?6900+1200*Math.log2(+base6()/440)-curve6[0].c:null;
 const follow=v.follow=tracker6(curve6,{fixed:v.fixed,speed:+$('rate5').value||1,shift:offset});
 let lastPaint=-1,lastGuide=-1;
 v.liveMeter=meter6(v.rate,(p,t)=>{
  const tick=v.accompany&&playing5&&Number.isFinite(speaker.currentTime)?speaker.currentTime/(+$('rate5').value||1):t;follow.push(p?.cents,Math.max(v.cursor8||0,tick));v.cursor8=Math.max(v.cursor8||0,tick);
  if(t-lastPaint<.045)return;lastPaint=t;
  const delta=follow.locked&&p?follow.delta:null,box=$('realCue6');
  const over=follow.t>=(curve6.at(-1)?.t??dur())+.08;
  if(t-lastGuide>.15){
   lastGuide=t;
   box.textContent=curve6.length<10?'لا يوجد مسار واضح':over?'وصلت للنهاية، أنهِ المحاولة':delta==null?(!p?'بانتظار نغمة واضحة':'أضبط المتابعة…'):direction6(delta)+(Math.abs(delta)>46?' · '+Math.round(Math.abs(delta))+' سنت':'');
   box.className=delta==null||over?'':Math.abs(delta)<=46?'on6':'off6';
   const nearby=curve6.filter(p=>p.t>=follow.t-.07&&p.t<=follow.t+.49);
   const now=nearby.filter(p=>p.t<=follow.t+.075),future=nearby.filter(p=>p.t>=follow.t+.27);
   const change=middleNumber(future.map(p=>p.c))-middleNumber(now.map(p=>p.c));
   const clear=now.length>=2&&future.length>=3&&nearby.every((p,i)=>!i||p.t-nearby[i-1].t<.14);
   $('nextMove6').textContent=over?'':clear?(change>82?'بعد لحظة  صعود عند القارئ':change< -82?'بعد لحظة  هبوط عند القارئ':''):'';
  }
  $('liveClock6').textContent=clip(follow.t,0,dur()).toFixed(1)+' / '+dur().toFixed(1)+' s';
  paintTarget6(v);markText6(follow.t);
 });
}
function controls6(){
 const together=$('style6').value==='together';
 $('soloGuide22').checked=$('style6').value==='echo';$('withGuide22').checked=together;
 if(together&&!$('pace6').disabled){$('pace6').dataset.before=$('pace6').value;$('pace6').value='fixed'}
 else if(!together&&$('pace6').disabled)$('pace6').value=$('pace6').dataset.before||'adaptive';
 $('pace6').disabled=together;
 $('followHelp6').textContent=together?'ضع سماعات. ستقرأ مع القارئ بعد العدّ وبسرعته المحدّدة.':$('style6').value==='blind'?'سيختفي الرسم والنص أثناء الاختبار، وتظهر النتيجة بعد التسجيل.':$('pace6').value==='adaptive'?'يتقدّم المؤشر مع نغمتك ويتوقّف عند السكوت. المتابعة تقديرية ولا تتعرّف على الكلمات.':'يتقدّم المؤشر مع الوقت بعد العدّ حتى لو سكتّ. اتبع الخط بالسرعة المحدّدة.';
 $('practice5').querySelector('span').textContent=together?'اقرأ مع القارئ':$('style6').value==='blind'?'ابدأ الاختبار':'اسمع ثم سجّل';
}
$('soloGuide22').onchange=()=>{if($('soloGuide22').checked){$('style6').value='echo';controls6()}};
$('withGuide22').onchange=()=>{if($('withGuide22').checked){$('only7').checked=false;$('style6').value='together';controls6()}};
$('style6').onchange=$('pace6').onchange=controls6;
$('offset6').onchange=()=>{$('transpose7').checked=$('offset6').value==='personal';$('setBase6').hidden=$('offset6').value!=='custom'};
$('setBase6').onclick=()=>switchTo('ladder');
$('studioScale6').onclick=()=>switchTo('ladder');
controls6();
window.addEventListener('resize',()=>paintTarget6());
function review6(){
 const rec=$('insight6');rec.hidden=true;
 if(!match?.line)return;
 const prior=rows.find(x=>x.parent===ref.id&&x.id!==attempt.id&&x.at<attempt.at&&Math.abs(x.a-ref.a)<.03&&Math.abs(x.b-ref.b)<.03&&Number.isFinite(x.err));
 const early=match.line.filter(p=>p.t>=match.spanA-.65);
 const diff=middleNumber(early.map(p=>p.delta));
 const msg=early.length<4?'':Math.abs(diff)>500?'راجع القفلة بالسماع. ':Math.abs(diff)<55?'نغمتك قرب الوقف متقاربة مع القارئ. ':'قرب الوقف نغمتك '+(diff>0?'أعلى':'أخفض')+' من المسار المرجعي. ';
 const priorInfo=prior?'الفرق المعتاد في محاولتك السابقة لنفس الجملة '+prior.err+' سنت، وفي هذه '+Math.round(match.error)+' سنت. ':'';
 const tail=match.line.slice(-1)[0];
 rec.textContent=msg+priorInfo+'عند المقارنة عوّضنا فرق طبقة عام يقارب '+Math.round(Math.abs(match.shift))+' سنت. '+(Math.abs(match.db-match.da/(attempt.speed9||1))>.9?'جرّب إعادة الجملة مع توقيت القارئ.':'');
 rec.hidden=false;
 $('ending6').onclick=()=>{setFocus(Math.max(0,tail.t-.35));$('hearPair5').onclick()};
}

const tag6=$('tag6');
tag6.innerHTML='<option value="">دون تصنيف</option>'+s6List.filter(l=>l.id!=='panjgah').map(l=>'<option>'+l.name+'</option>').join('');
function showTags6(){
 if(!ref)return;
 tag6.value=ref.tag||'';$('note6').value=ref.note||'';
 $('star6').textContent=ref.star?'مفضّلة':'أضف للمفضّلة';$('star6').setAttribute('aria-pressed',String(!!ref.star));
 $('tagDone6').textContent='';
}
$('star6').onclick=async()=>{
 if(!ref)return;clearTimeout(cutTimer);ref.star=!ref.star;
 $('star6').textContent=ref.star?'مفضّلة':'أضف للمفضّلة';$('star6').setAttribute('aria-pressed',String(!!ref.star));await store(ref);
};
$('saveTag6').onclick=async()=>{
 if(!ref)return;clearTimeout(cutTimer);ref.tag=tag6.value;ref.note=$('note6').value.trim().slice(0,900);
 await store(ref);$('tagDone6').textContent=vault.stable()?'تم الحفظ':'حُفظ في هذه الجلسة';
};
$('onlyStars6').onchange=drawLibrary;
$('saveClip6').onclick=()=>saveAs5(wav5(current(),R),downloadName(ref.name)+'-المقطع.wav');
$('matchMy6').onclick=()=>{
 const u=log6.data.range;
 if(!curve6.length){say('انتظر ظهور نغمة القارئ أولًا.');return}
 const a=curve6.map(p=>p.c).sort((x,y)=>x-y),center=middleNumber(a);
 const wanted=u?Math.sqrt(u[0]*u[1]):base6();
 const d=1200*Math.log2(wanted/440)+6900-center;
 const startHz=Math.round(asHz(curve6[0].c+d));
 $('offset6').value='personal';$('offset6').onchange();
 const low=Math.round(asHz(quantile(a,.05)+d)),high=Math.round(asHz(quantile(a,.95)+d));
 $('fit6').textContent='ابدأ قرب '+startHz+' هرتز. المدى المقترح '+low+' – '+high+' هرتز. '+(u&&(low<u[0]||high>u[1])?'يتجاوز هذا مدى العيّنة، فاختصر الجملة.':'اسمع بداية التمرين ثم ردّد بصوتك الطبيعي.');
 sound($('matchMy6'),[0],{base:clip(startHz,60,680),beat:1.05});
};
function personalOffset6(){
 if(!curve6.length)return null;
 const u=log6.data.range;
 const notes=curve6.map(p=>p.c).sort((a,b)=>a-b);if(u){const lo=6900+1200*Math.log2(u[0]/440)-quantile(notes,.08),hi=6900+1200*Math.log2(u[1]/440)-quantile(notes,.92);return lo<=hi?clip(0,lo,hi):(lo+hi)/2}return 6900+1200*Math.log2(base6()/440)-middleNumber(notes);
}

let bank6=null,bankSeq6=0;
async function storedPart6(row){
 const pcm=ref?.id===row.id?ref.pcm:await decode(await vault.audio(row.id));
 return pcm.slice(Math.round(row.a*R),Math.round(row.b*R));
}
$('recommend6').onclick=async()=>{
 const range=log6.data.range,node=$('recResult6');node.replaceChildren();
 if(!range){
  node.append(actionBtn('قِس مداك أولًا في السلّم',()=>{$('archive5').close();switchTo('ladder')},'mini5'));return;
 }
 const allRefs=rows.filter(x=>x.type==='ref'&&x.length<500).slice(0,10);
 if(!allRefs.length){node.textContent='احفظ تلاوة قصيرة لتجربتها هنا.';return}
 const candidates=[];$('recommend6').disabled=true;
 try{
  for(const [i,row] of allRefs.entries()){
   if(!$('archive5').open||activeParent)return;
   node.textContent='أقارن المقطع '+(i+1)+' من '+allRefs.length;
   try{
    const data=await storedPart6(row);
    const v=contour5(fileFrames(data,R)).map(p=>p.hz||asHz(p.c)).sort((a,b)=>a-b);
    if(v.length<25)continue;
    const lo=quantile(v,.08),hi=quantile(v,.92),dev=Math.abs(Math.log2(lo/range[0]))+Math.abs(Math.log2(hi/range[1]));
    candidates.push({row,lo,hi,dev});await waitMs(1);
   }catch{}
  }
  if(!candidates.length){node.textContent='تعذّر استخراج مدى واضح من هذه المقاطع.';return}
  const best=candidates.sort((a,b)=>a.dev-b.dev)[0];
  node.textContent='الأقرب لعيّنتك من '+candidates.length+' مقاطع قصيرة حسب حدود الطبقة، تقريبًا '+Math.round(best.lo)+' – '+Math.round(best.hi)+' هرتز. ';
  node.append(actionBtn(best.row.name,()=>loadRow(best.row),'textbtn'));
 }finally{$('recommend6').disabled=false}
};
function stopBank6(){
 ++bankSeq6;bank6=null;stopSchool();$('bankOptions6').replaceChildren();$('bankStatus6').textContent='';$('rehear6').hidden=true;
}
function hearBank6(){
 const q=bank6;if(!q||tab!=='training')return;cutAudio();
 const s={};schoolTrack=s;
 try{
  const ac=audioContext(),buf=ac.createBuffer(1,q.data.length,R);
  buf.copyToChannel(q.data,0);s.source=ac.createBufferSource();s.source.buffer=buf;s.source.connect(ac.destination);
  s.source.onended=()=>{if(schoolTrack===s)stopSchool()};
  ac.resume().then(()=>{if(s===schoolTrack)s.source.start()}).catch(()=>{if(s===schoolTrack)audioError()});
 }catch{audioError()}
}
$('startBank6').onclick=async()=>{
 stopBank6();cutAudio();const k=bankSeq6;
 const node=$('bankStatus6');node.textContent='أختار من مكتبتك…';
 const refs=(await vault.items()).filter(x=>x.type==='ref'&&s6List.some(l=>l.name===x.tag));
 const names=[...new Set(refs.map(x=>x.tag))];
 if(k!==bankSeq6)return;
 if(names.length<2){node.textContent='صنّف تلاوتين بمقامين مختلفين من «تصنيف التلاوة وملاحظاتي» في المحاكاة، ثم عد إلى هنا.';return}
 const row=refs[Math.floor(Math.random()*refs.length)];
 try{
  const data=await storedPart6(row);if(k!==bankSeq6)return;
  bank6={data,row};$('rehear6').hidden=false;
  node.textContent='ما المقام الذي اخترته لهذا المقطع؟';
  const choices=randomOrder([row.tag,...randomOrder(names.filter(n=>n!==row.tag)).slice(0,3)]);
  for(const label of choices)$('bankOptions6').append(actionBtn(label,()=>{
   stopSchool();const ok=label===row.tag;
   node.textContent=(ok?'تم طابق اختيارك التصنيف. ':'تصنيفك المحفوظ هو '+row.tag+'. ')+row.name;
   for(const btn of $('bankOptions6').children){btn.disabled=true;if(btn.textContent===row.tag)btn.style.background='#d1dbe3'}
   log6.log('ear',ok?1:0);
  },'mini5'));
  hearBank6();
 }catch{node.textContent='تعذّر تشغيل المقطع، جرّب سؤالًا آخر.'}
};
$('rehear6').onclick=hearBank6;
$('quizBank6').ontoggle=()=>{if(!$('quizBank6').open)stopBank6()};

let parts7=[],chosen7=null;
function buildLab7(){
 chosen7=null;$('lab7').hidden=curve6.length<10;$('region7').replaceChildren();$('crop7').disabled=true;
 if($('lab7').hidden)return;
 parts7=gestures7(curve6,dur());
 for(const [i,g] of parts7.entries()){
  const btn=document.createElement('button');btn.type='button';
  btn.textContent=labels7[g.type]+' · '+g.a.toFixed(1)+' ث';
  btn.setAttribute('aria-pressed','false');
  btn.onclick=()=>{
   stopSound();chosen7=chosen7===g?null:g;
   Array.from($('region7').children).forEach((el,k)=>el.setAttribute('aria-pressed',String(!!chosen7&&i===k)));
   $('crop7').disabled=!chosen7;
   $('piece7').textContent=chosen7?labels7[g.type]+' من '+g.a.toFixed(2)+' إلى '+g.b.toFixed(2)+' ثانية. '+(['up','down'].includes(g.type)?'التغيّر التقريبي '+Math.abs(g.delta)+' سنت. ':g.type==='rest'?'قد يكون سكتة أو صوتًا غير منغّم. ':'')+'نعرض سياقًا قصيرًا حول الجزء. اضغطه مجددًا لإلغاء التحديد.':'اختر حركة لسماعها وحدها أو اسمع المسار كاملًا.';
   paintTarget6();
  };
  $('region7').append(btn);
 }
 $('piece7').textContent='اختر حركة لسماعها وحدها أو اسمع المسار كاملًا.';
}
function span7(){
 if(!chosen7)return [0,dur()];
 const {a,b}=chosen7,pad=Math.max(.14,(1.1-b+a)/2),start=clip(a-pad,0,Math.max(0,dur()-1.1));
 return [start,Math.min(dur(),Math.max(b+pad,start+1.1))];
}
$('crop7').onclick=()=>{
 if(!chosen7||!ref||mic5)return;
 const [left,right]=span7(),width=Math.min(dur(),Math.max(right-left,2.6));
 const a=clip((left+right-width)/2,0,dur()-width),b=a+width;
 if(width>=dur()-.01){$('piece7').textContent='الجملة قصيرة أصلًا. ردّدها كاملة كي تتوفّر نغمات كافية للمقارنة.';return}
 oldCut=[ref.a,ref.b];setCut(ref.a+a,ref.a+b,true,true);
 say('أضفنا سياقًا قصيرًا حول الجزء للترديد. يمكنك الرجوع إلى الجملة السابقة.');
 $('targetBox6').scrollIntoView({block:'center'});
};
function tune7(){
 const [a,b]=span7(),shift=$('transpose7').checked?personalOffset6()||0:0;
 const pcm=melody7(curve6,dur(),R,shift).subarray(Math.round(a*R),Math.round(b*R));
 return {data:pcm,t:a,rate:+$('rate5').value};
}
function model7(){
 if(!$('only7').checked||curve6.length<10)return refPart();
 const shift=$('offset6').value==='personal'?personalOffset6():$('offset6').value==='custom'?6900+1200*Math.log2(base6()/440)-curve6[0].c:0;
 return {data:melody7(curve6,dur(),R,shift),t:0,rate:+$('rate5').value};
}
$('hum7').onclick=()=>queueAudio([tune7()],$('hum7'),null,true);
$('duo7').onclick=()=>queueAudio([refPart(...span7()),tune7()],$('duo7'),null,true);
$('transpose7').onchange=()=>{
 stopSound();
 if($('transpose7').checked){$('offset6').value='personal';$('offset6').onchange();$('piece7').textContent=log6.data.range?'نقلنا وسط النغمة إلى وسط مداك المقاس.':'سنستخدم '+base6()+' هرتز وسطًا للمسار. قِس مداك في السلّم لضبطه شخصيًا.'}
 else if($('offset6').value==='personal'){$('offset6').value='auto';$('offset6').onchange()}
};
$('saveTone7').onclick=()=>{
 const url=URL.createObjectURL(wav5(tune7().data,R)),a=document.createElement('a');
 a.href=url;a.download='Maqam-melody.wav';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);
};
async function demo7(){
 if(loading||mic5)return;
 cancelAll();const ex=rows.find(x=>x.source==='practice:scale7'&&x.type==='ref');
 if(ex)await loadRow(ex);
 else{const pcm=sample7(R);await useNew(wav5(pcm,R),pcm,'تمرين صوتي · صعود وقفلة','practice:scale7')}
 if(tab==='studio'&&ref?.source==='practice:scale7'){
  setCut(0,ref.length);$(guided9?'masterPanel9':'targetBox6').scrollIntoView({block:'center'});
  say(guided9?'مسار توضيحي بنغمات توضيحية، من دون تلاوة.':'مثال بنغمات توضيحية للتدريب. اضغط «النغمة وحدها» ثم جرّب الترديد.');
 }
}

// Full-surah player. Nothing is fetched until a play, text or save action.
function locationPath8(){return window.location?.pathname?.replace(/index\.html$/,'')||'/'}
const radio8=(()=>{
 const a=$('media8'),key=(i,s)=>i+'-'+s;
 const name='maqam-surahs-8-'+locationPath8(),off=new Set();
 const store=log6.data.shelf8,valid=k=>/^[0-4]-([1-9]|[1-9]\d|10\d|11[0-4])$/.test(k);
 let [reader,sura]=(valid(store.last)?store.last:'0-1').split('-').map(Number);
 let kind='all8',start=null,end=null,seq=0,online='',object='',active='',lastSave=0,download=null;
 const fav=()=>store.favs.includes(key(reader,sura)),id=()=>key(reader,sura);
 const sources=(r,s)=>{const urls=[uri6(r,s)];if(r===2){urls.push(folder6(r)+pad3(s)+'.mp3');if([9,14,16,17,23,24,33].includes(s))urls.reverse()}return urls};
 const address=k=>'https://maqam.invalid/saved/'+k;
 const announce=msg=>$('radioNote8').textContent=msg;
 $('reader8').innerHTML=options5(readers.slice(0,5).map(r=>r[0]));$('reader8').value=reader;
 const digits=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/[أإآ]/g,'ا').replace(/[ً-ْـ ]/g,'');
 function render(){
  const list=$('songs8');list.replaceChildren();let n=0;const q=digits($('find8').value||'');
  for(const [j,title] of surahs.entries()){
   const s=j+1,k=key(reader,s),isStar=store.favs.includes(k),saved=off.has(k);
   if(q&&!digits(title).includes(q)&&Number(q)!==s||kind==='stars8'&&!isStar||kind==='saved8'&&!saved)continue;
   const btn=document.createElement('button');btn.type='button';btn.setAttribute('aria-pressed',String(sura===s));
   btn.innerHTML='<i>'+pad3(s)+'</i><b>'+title+'</b><small>'+(isStar?'مفضّل · ':'')+(saved?'تم ': '')+lengths[j]+(lengths[j]>=3&&lengths[j]<=10?' آيات':' آية')+'</small><svg><use href="#play"/></svg>';
   btn.onclick=()=>{change(reader,s);play();$('track8').scrollIntoView({block:'nearest'})};list.append(btn);n++;
  }
  $('number8').textContent=n?n+' من 114 سورة':kind==='stars8'?'لا توجد مفضّلات لهذا القارئ.':kind==='saved8'?'لا توجد سور محفوظة لهذا القارئ.':'لم نجد سورة بهذا الاسم.';
  $('track8').textContent='سورة '+surahs[sura-1];$('sub8').textContent=readers[reader][0];
  $('fav8').textContent=fav()?'في المفضّلة':'المفضّلة';
  $('offline8').textContent=download?'إلغاء الحفظ':off.has(id())?'إزالة النسخة المحلية':'حفظ للاستماع دون إنترنت';
  $('source8').href=reader===2?'https://way2quran.com/ar/reciters/ahmed-bin-talib-hamid/hafs-an-asim':'https://www.mp3quran.net/ar/'+site6[reader];
  $('verses8').textContent=reader===2?'التدريب بالتوقيت':'اختيار آيات';
  $('prev8').disabled=sura===1;$('next8').disabled=sura===114;
 }
 function remember(){
  if(active!==id()||!Number.isFinite(a.duration)||!(a.currentTime>0))return;
  store.pos[active]=a.duration-a.currentTime<2?0:Math.floor(a.currentTime);store.last=active;log6.saveIt();
 }
 function stop(){
  remember();seq++;a.onerror=a.onloadedmetadata=a.onended=null;a.pause();active='';online='';
  a.removeAttribute('src');a.load();if(object)URL.revokeObjectURL(object);object='';$('play8').textContent='تشغيل';
 }
 function reset(){
  start=end=null;$('loop8').textContent='حدّد البداية ثم النهاية أثناء الاستماع لتكرار جملة.';
 }
 function change(r,s){
  stop();reset();reader=r;sura=s;store.last=id();$('reader8').value=r;log6.saveIt();
  $('qText8').hidden=true;$('qText8').dataset.key='';announce('');render();
 }
 async function play(){
  if(active===id()&&a.src){if(!a.paused){a.pause();return}try{await a.play()}catch{announce('اضغط تشغيل من شريط الصوت.')}return}
  stop();let job=seq,k=id(),list=sources(reader,sura),i=0;
  announce('أحضّر السورة…');
  if(off.has(k))try{
   const response=await (await caches.open(name)).match(address(k)),blob=await response?.blob();
   if(job!==seq)return;
   if(blob){object=URL.createObjectURL(blob);list.unshift(object)}
  }catch{}
  if(job!==seq)return;
  function next(){
   if(job!==seq)return;
   if(i>=list.length){stop();announce('تعذّر تشغيل هذه السورة. جرّب مصدر التلاوة أو ملفًا محليًا في المحاكاة.');return}
   const src=list[i++];online=src===object?'':src;active=k;
   a.onerror=next;a.onloadedmetadata=()=>{
    if(job!==seq)return;
    a.playbackRate=+$('speed8').value||1;
    const t=+store.pos[k];if(t>1&&a.duration>t+2)a.currentTime=t;
    announce((online?'استماع عبر الإنترنت':'من ذاكرة الجهاز')+(t>1&&a.duration>t+2?' · متابعة من '+clock(t):''));
   };
   a.onended=()=>{if(job!==seq)return;if(start!=null&&end!=null){a.currentTime=start;a.play().catch(()=>{});return}store.pos[k]=0;log6.saveIt();if($('auto8').checked&&sura<114){change(reader,sura+1);play()}};
   a.src=src;a.play().catch(e=>{if(e.name==='NotAllowedError'&&job===seq)announce('اضغط تشغيل من شريط الصوت.')});
  }next();
 }
 a.onpause=()=>{$('play8').textContent='تشغيل';remember()};
 a.onplaying=()=>{$('play8').textContent='إيقاف مؤقت'};
 a.ontimeupdate=()=>{
  if(start!=null&&end!=null&&a.currentTime>=end){a.currentTime=start;if(a.paused)a.play().catch(()=>{})}
  if(Date.now()-lastSave>3500){remember();lastSave=Date.now()}
 };
 $('play8').onclick=play;
 $('prev8').onclick=()=>{if(sura>1){change(reader,sura-1);play()}};
 $('next8').onclick=()=>{if(sura<114){change(reader,sura+1);play()}};
 $('speed8').onchange=()=>a.playbackRate=+$('speed8').value;
 $('reader8').onchange=()=>change(+$('reader8').value,sura);
 $('find8').oninput=render;
 $('fav8').onclick=()=>{store.favs=fav()?store.favs.filter(x=>x!==id()):[...store.favs,id()];log6.saveIt();render()};
 for(const f of ['all8','stars8','saved8'])$(f).onclick=()=>{
  kind=f;for(const b of ['all8','stars8','saved8'])$(b).setAttribute('aria-pressed',String(b===f));render();
 };
 $('in8').onclick=()=>{if(!active)return announce('شغّل السورة أولًا.');start=a.currentTime;end=null;$('loop8').textContent='بداية الجملة عند '+clock(start)+' · حدّد النهاية الآن'};
 $('out8').onclick=()=>{
  if(start==null||a.currentTime<start+1)return announce('حدّد بداية قبل النهاية بثانية على الأقل.');
  end=a.currentTime;$('loop8').textContent='تكرار من '+clock(start)+' إلى '+clock(end);a.currentTime=start;a.play().catch(()=>{});
 };
 $('reset8').onclick=reset;
 $('read8').onclick=()=>{const e=$('qText8');e.hidden=!e.hidden;if(!e.hidden)renderText6(e,sura,1,lengths[sura-1])};
 function studio(){
  switchTo('studio');resetView();$('qar5').value=reader;$('sur5').value=sura-1;$('sur5').onchange();
 }
 $('verses8').onclick=()=>{studio();if(reader===2)playSurah6()};
 $('private8').onclick=()=>{switchTo('studio');$('sLibrary').click()};
 $('imitate8').onclick=async()=>{
  if(!active||!(a.duration>1))return announce('شغّل السورة وحدّد الجملة أو انتقل إلى موضع البدء.');
  const k=id(),t=start??a.currentTime,d=a.duration,len=end!=null?Math.min(40,end-t):15,url=online;
  if(t>d-1)return announce('اختر نقطة أبكر من نهاية السورة.');
  const remote=url||sources(reader,sura)[0];a.pause();
  if(!url){
   const job=seq;
   try{
    const response=await(await caches.open(name)).match(address(k)),blob=await response.blob();
    if(job!==seq)return;
    studio();await takeStream6({url:remote,at:t,len,duration:d,blob});return;
   }catch{announce('تعذّرت قراءة النسخة المحلية.');return}
  }
  studio();await takeStream6({url:remote,at:t,len,duration:d});
 };
 $('offline8').onclick=async()=>{
  const note=$('offlineNote8'),k=id(),title=surahs[sura-1]+' · '+readers[reader][0];
  if(download){download.abort();return}
  if(!window.caches){note.textContent='الحفظ متاح عند فتح رابط التطبيق الآمن. يمكنك حفظ التسجيل من المصدر.';return}
  const controller=download=new AbortController();render();
  try{
   const cache=await caches.open(name);
   if(off.has(k)){await cache.delete(address(k));off.delete(k);note.textContent='أزيلت النسخة المحلية من '+title;return}
   note.textContent='جارٍ حفظ '+title+' على هذا الجهاز…';
   for(const url of sources(reader,sura)){
    try{
     const res=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal});
     if(!res.ok||res.status===206||!/^audio\/|application\/octet-stream/i.test(res.headers.get('Content-Type')||''))continue;
     await cache.put(address(k),res);off.add(k);
     note.textContent='تم الحفظ · '+title+'. السور المحمّلة منفصلة عن النسخة الاحتياطية للتمارين.';return;
    }catch{if(controller.signal.aborted)break}
   }
   note.textContent=controller.signal.aborted?'أُلغي الحفظ.':'تعذّر حفظ السورة. تحقّق من مساحة الجهاز أو احفظ التلاوة من مصدرها إن كان يمنع التنزيل المباشر.';
  }catch{note.textContent='الحفظ غير متاح على هذا المتصفّح.'}finally{download=null;render()}
 };
 window.addEventListener('pagehide',remember);
 async function enter(){
  render();if(!window.caches)return;
  try{const all=await(await caches.open(name)).keys();for(const x of all){const k=x.url.split('/').pop();if(valid(k))off.add(k)}render()}catch{}
 }
 return {enter,stop,sources};
})();


// Request the matching audio and its own timings as a pair. Do not reuse times with a different recitation.
// Analyze on demand. Disagreeing or sparse evidence is intentionally inconclusive.

function describe9(frames,points){
 const area=$('sections9');area.replaceChildren();$('segmentMsg9').textContent='';
 $('analyze9').disabled=points.length<30||frames.length*hop<6;
 if($('analyze9').disabled)$('segmentMsg9').textContent='اختر جملة أطول ذات نغمة واضحة للتحليل.';
 if(points.length>=35){
  const sorted=points.map(p=>p.c).sort((a,b)=>a-b);
  const sample=[.08,.92].map(n=>Math.round(asHz(quantile(sorted,n))));
  ref.register9={sample,a:ref.a,b:ref.b};
 }
 $('analyze9').onclick=()=>{
  if(!ref||mic5)return;
  area.replaceChildren();
  const sections=sectionMap9(frames),names=[];
  for(const [j,s] of sections.entries()){
   const name=s.id==null?'غير محسوم':modes[s.id].name;
   const row=document.createElement('div');row.className='head9';
   const text=document.createElement('span');text.textContent=clock(s.a)+' – '+clock(s.b)+' · '+name;
   const hear=document.createElement('button');hear.className='textbtn';hear.textContent='استمع';
   hear.onclick=()=>queueAudio([refPart(s.a,s.b)],null);
   const use=document.createElement('button');use.className='mini5';use.textContent='تدرّب هنا';
   use.onclick=()=>{const old=[ref.a,ref.b];stopSound();if(!guided9)useMode9(true);setCut(old[0]+s.a,old[0]+s.b);$('masterPanel9').scrollIntoView({block:'start'})};
   row.append(text,hear,use);area.append(row);
   if(j&&sections[j-1].id!=null&&s.id!=null&&s.id!==sections[j-1].id)names.push(clock(s.a));
  }
  $('segmentMsg9').textContent=names.length?'تغيّر الترجيح قرب '+names.join('، ')+'. استمع إلى الجزأين للتأكد. اختلاف الترجيح لا يثبت الانتقال.':'لا يظهر تغيّر يمكن ترجيحه بين الأجزاء المتجاورة.';
 };
}
function sectionMap9(frames){
 const n=Math.max(1,Math.floor(frames.length*hop/9)),edges=[0],sections=[];
 for(let j=1;j<n;j++){
  const center=Math.round(frames.length*j/n);let k=center,score=-Infinity;
  for(let i=center-35;i<=center+35;i++){
   const candidate=frames.slice(i-6,i+6).filter(x=>!x).length-.08*Math.abs(center-i);
   if(candidate>score){k=i;score=candidate}
  }
  edges.push(k);
 }
 edges.push(frames.length);
 for(let j=0;j<n;j++){
  const f=frames.slice(edges[j],edges[j+1]),r=detectPitch(f,true);
  let id=null;
  if(r.out&&!r.weak&&!r.why){
   const limit=Math.floor(f.length*.85);
   const votes=[f.slice(0,limit),f.slice(-limit)].map(x=>detectPitch(x,false));
   if(votes.every(x=>x.out&&!x.weak&&x.out[0].id===r.out[0].id))id=r.out[0].id;
  }
  sections.push({a:edges[j]*hop,b:Math.min(frames.length*hop,edges[j+1]*hop),id});
 }
 return sections;
}
function bindWords9(pair,span){
 if(!pair||!Number.isFinite(span)||span<.5)return null;
 const stamps=pair.stamps.map(x=>x.slice()),last=stamps.at(-1),diff=span-last[1];
 if(diff<-.25||diff>Math.min(5,span*.28)||last[0]>=span)return null;
 if(diff>0)last[1]=span;
 return [{words:pair.words,stamps,approx:diff>.5}];
}


const recitation9={0:9,1:8,5:2,6:1,7:6,9:7,10:3,11:10,16:5,17:4};
async function synced9(i,s,num){
 const id=recitation9[i];if(!id)return null;
 try{
  const url='https://api.quran.com/api/v4/verses/by_key/'+s+':'+num+'?words=true&audio='+id+'&word_fields=text_uthmani';
  const v=(await (await request6(url,{},4400)).json()).verse;
  if(v.verse_key!==s+':'+num||!Array.isArray(v.audio?.segments))return null;
  const path=new URL(v.audio.url,'https://verses.quran.com/');
  if(path.protocol!=='https:'||!['verses.quran.com','audio.qurancdn.com','cdn.quran.com'].includes(path.hostname))return null;
  const words=v.words.filter(w=>w.char_type_name==='word').map(w=>w.text_uthmani||w.text);
  const seg=v.audio.segments;
  if(!words.length||!words.every(w=>typeof w==='string'&&w.length<140&&w.length>0)||words.length!==seg.length)return null;
  const stamps=seg.map((x,j)=>{
   if(!(x.length===3&&x[0]===j+1||x.length===4&&x[0]===j&&x[1]===j+1))throw Error('word order');
   return [x.at(-2)/1000,x.at(-1)/1000];
  });
  if(!stamps.every(([a,b],j)=>a>=0&&b>a&&b<600&&(!j||a>=stamps[j-1][0])))return null;
  return {url:path.href,words,stamps};
 }catch{return null}
}
let wordsState9=[],tap9=null,wordAt9=-1,wordBack9=null,wordTicket9=0;
function wordMark9(t){
 if(!ref||!guided9||mic5?.blind||!wordsState9.length)return;
 const at=t+ref.a;let i=wordsState9.findIndex(w=>w.a!=null&&at>=w.a&&at<w.b);
 if(i===wordAt9)return;
 wordAt9=i;
 for(const box of [$('words9'),$('liveWords9')]){
  const spans=Array.from(box.children);spans.forEach((e,n)=>e.classList.toggle('at9',i===n));
  if(i>=0&&spans[i])box.scrollTop=spans[i].offsetTop-box.clientHeight*.4;
 }
}
function stopTap9(){
 tap9=null;$('tapWords9').textContent='توقيت الكلمات يدويًا';
}
async function loadWords9(){
 const ticket=++wordTicket9,v=ref.verses,key=identity9();wordsState9=[];stopTap9();wordAt9=-1;
 $('wordsBox9').hidden=true;$('wordSlice9').hidden=true;$('liveWords9').replaceChildren();$('liveWords9').hidden=true;
 $('clearWord9').hidden=!wordBack9||wordBack9.id!==ref.id;
 if(!v||!Number.isInteger(v.s)||!lengths[v.s-1]||!Number.isInteger(v.a)||!Number.isInteger(v.b)||v.a<1||v.b>lengths[v.s-1]||v.b<v.a||v.b-v.a>=15||!Array.isArray(v.at))return;
 const stamped=v.tokens9,manual=ref.manual9?.[key];
 const text=stamped?null:await surahText6(v.s);
 if(ticket!==wordTicket9||!ref||identity9()!==key||!guided9)return;
 const group=[];
 for(let k=0;k<=v.b-v.a;k++){
  const left=v.at[k],right=v.at[k+1]??ref.length;
  if(!Number.isFinite(left)||left>=ref.b||right<=ref.a)continue;
  const part=stamped?.[k],words=part?.words||text?.lines?.[v.a+k-1]?.trim().split(/\s+/);
  if(!Array.isArray(words)||!words.every(w=>typeof w==='string'))continue;
  for(let i=0;i<words.length;i++){
   const p=part?.stamps?.[i],a=p?p[0]+left:null,b=p?p[1]+left:null;
   if(p&&(a>=ref.b||b<=ref.a))continue;
   group.push({w:words[i],a,b});
  }
 }
 if(!group.length)return;
 if(Array.isArray(manual)&&manual.length===group.length&&manual.every((x,i)=>Number.isFinite(x)&&x>=ref.a&&x<ref.b&&(!i||x>manual[i-1])))group.forEach((p,i)=>{p.a=manual[i];p.b=manual[i+1]??ref.b});
 wordsState9=group;if(match?.line)spotWords9(match);
 const timed=group.every(w=>w.a!=null);
 $('wordsBox9').hidden=false;$('wordNote9').textContent=timed?(manual?'بالتوقيت اليدوي':'توقيت القارئ من Quran.com · اضغط كلمة لسماعها'+(stamped?.[0]?.approx?' · تمتد الكلمة الأخيرة تقديريًا حتى نهاية المقطع':'')):'نص الآية · يمكنك توقيت الكلمات عند سماعها.';
 $('tapWords9').hidden=group.length>80||!timed&&(ref.a>v.at[0]+.1||ref.b<ref.length-.1);
 for(const box of [$('words9'),$('liveWords9')]){
  box.replaceChildren();
  for(const [j,w] of group.entries()){
   const el=document.createElement(box===$('words9')?'button':'span');el.textContent=w.w;
   if(box===$('words9')){
    el.onclick=()=>{
     if(mic5||tap9||w.a==null)return;
     const a=clip(w.a-ref.a-.05,0,dur()),b=clip(w.b-ref.a+.07,a,dur());
     queueAudio([refPart(a,b)],null);$('wordSlice9').hidden=false;
     $('wordSlice9').onclick=()=>{
      const id=ref.id;wordBack9={id,a:ref.a,b:ref.b};
      const width=Math.min(dur(),Math.max(2.65,b-a+.3)),start=clip((a+b-width)/2,0,dur()-width);
      setCut(ref.a+start,ref.a+start+width,true);$('noteMaster9').textContent='أضفنا سياقًا حول الكلمة كي يتوفر لحن كافٍ للمقارنة.';
     };
    };
   }
   box.append(el);
  }
 }
}
$('clearWord9').onclick=()=>{if(wordBack9?.id===ref?.id){const {a,b}=wordBack9;wordBack9=null;setCut(a,b,true)}};
$('tapWords9').onclick=()=>{
 if(!ref||mic5||!wordsState9.length)return;
 if(!tap9){
  stopSound();queueAudio([refPart()],null,()=>{if(tap9){stopTap9();$('wordNote9').textContent='لم يكتمل التوقيت. أعد المحاولة.'}});
  tap9=[];$('tapWords9').textContent='اضغط عند «'+wordsState9[0].w+'»';$('wordNote9').textContent='اضغط الزر مع بداية كل كلمة.';return;
 }
 if(!playing5||speaker.paused)return;
 const t=speaker.currentTime+ref.a;
 if(t>=ref.b||tap9.length&&t<=tap9.at(-1)+.055)return;
 tap9.push(t);
 if(tap9.length===wordsState9.length){
  ref.manual9={...(ref.manual9||{}),[identity9()]:tap9};stopTap9();stopSound();saveCut();loadWords9();
 }else $('tapWords9').textContent='اضغط عند «'+wordsState9[tap9.length].w+'»';
};

let guided9=false,step9=0,captured9=null,prior9=null;
const phases9=[
 ['استماع','استمع إلى الجملة','تابع الخط من اليسار إلى اليمين. حدّد أين يرتفع صوت القارئ وأين يستقر.','استمع للتلاوة'],
 ['النغمة','احفظ شكل النغمة','اسمع المسار دون كلمات. جرّب خفض السرعة، أو انقله إلى مدى صوتك.','اسمع النغمة'],
 ['همهمة','ردّد بالهمهمة','بعد العدّ همهم الجملة من أولها إلى آخرها. ركّز على تغيّر الطبقة.','سجّل الهمهمة'],
 ['مرافقة','اقرأ مع القارئ','استخدم سماعات حتى لا يلتقط الميكروفون صوت القارئ. ابدأ معه بعد العدّ.','رافق القارئ'],
 ['الخط','ردّد مع الخط وحده','راقب الخط وجاريه بصوتك. يتوقّف المؤشر عند سكوتك.','ابدأ مع الخط'],
 ['ذاكرة','اختبر ذاكرتك','ردّد الجملة وحدك دون صوت أو خط أو نص. اضغط إنهاء ومقارنة عند الانتهاء.','اختبر دون مساعدة'],
 ['مراجعة','راجع محاولتك','استمع إلى القارئ ثم إلى محاولتك في الموضع المحدّد. جرّب الخطوة مجددًا عند الحاجة.','اسمع الفرق'],
 ['إتمام','نتيجة الجملة','يمكنك الرجوع إلى أي خطوة أو الاستمرار مع الجملة التالية.','استمع من جديد']
];
const identity9=()=>ref?[ref.id,Math.round(ref.a*1000),Math.round(ref.b*1000)].join('-'):'';
const saved9=()=>log6.data.master9[identity9()]||{bits:0,step:0,tries:0,best:0,done:false};
function update9(d){
 const map=log6.data.master9;map[identity9()]={...d,at:Date.now()};
 if(Object.keys(map).length>1800)delete map[Object.keys(map).sort((a,b)=>map[a].at-map[b].at)[0]];
 log6.saveIt();
}
function useMode9(on){
 if(mic5||loading)return;
 stopSound();guided9=on;
 $('studio').classList.toggle('guided9',on);$('entry9').hidden=!on;
 $('modeToggle9').textContent=on?'محاكاة حرّة':'أتقن تلاوة';
 if(!on&&prior9){$('wordErrors9').hidden=true;
  const [style,pace,tone]=prior9;$('style6').value=style;controls6();if(!$('pace6').disabled)$('pace6').value=pace;$('only7').checked=tone;controls6();prior9=null;
 }
 if(on&&!prior9)prior9=[$('style6').value,$('pace6').value,$('only7').checked];
 if(ref){paintMaster9(true);drawWave();paintTarget6();if(on)$('masterPanel9').scrollIntoView({block:'start'})}
 else $('sTitle').textContent=on?'أتقن تلاوة':'تدرّب مع قارئك المفضّل';
}
function paintMaster9(reset=false){
 $('masterPanel9').hidden=!guided9;
 if(!ref)return;
 if(reset){
  step9=saved9().step||0;captured9=null;
  $('noteMaster9').textContent='';$('trimPanel9').hidden=guided9;$('edit9').textContent='تحديد الجملة';
  $('masterSpeed9').value=$('rate5').value;$('masterKey9').value=$('offset6').value;
  if(guided9)loadWords9();else $('wordsBox9').hidden=true;
 }
 if(!guided9)return;
 const d=saved9(),data=phases9[step9],flow=$('flow9');
 $('masterStep9').textContent='الخطوة '+(step9+1)+' من 8 · '+(d.done?'اجتزت الجملة':d.tries+' محاولات');
 flow.replaceChildren();
 for(const [i,a] of phases9.entries()){
  const b=document.createElement('button'),done=i<6?!!(d.bits&(1<<i)):d.done;
  b.type='button';b.setAttribute('aria-pressed',String(i===step9));b.className=done?'passed9':'';
  b.innerHTML='<i>'+(done?'تم':i+1)+'</i><span>'+a[0]+'</span>';b.title=a[1];
  b.onclick=()=>{if(loading||mic5)return;stopSound();step9=i;$('noteMaster9').textContent='';paintMaster9()};flow.append(b);
 }
 $('task9').textContent=step9===7&&d.done?'اجتزت الجملة':data[1];$('guide9').textContent=data[2];
 const hasNext=canAdvance9();
 $('nextMaster9').hidden=!d.done||step9<6||!hasNext;$('skip9').hidden=!hasNext;
 $('retryMaster9').hidden=step9!==6;
 const btn=$('goMaster9');
 icon(btn,step9>=2&&step9<=5?'mic':'play');
 btn.querySelector('span').textContent=step9===6?(match?.line?'اسمع الفرق':'ارجع للاختبار'):data[3];
 if(step9===7)$('guide9').textContent=d.done?'أفضل نتيجة في اختبار الذاكرة '+d.best+'٪ من نقاط النغمة ضمن الهامش. '+(hasNext?'تابع إلى الجزء التالي.':'انتهت الأجزاء المتاحة لهذا التسجيل.'):'أكمل الخطوات التي لم تحمل علامة الإتمام ثم اجتز اختبار الذاكرة.';
}
function canAdvance9(){
 return pieces.some(p=>p[1]>ref.b+.3&&p[0]>=ref.b-.25)||ref.b<ref.length-1.5||!!(ref.verses&&Number.isInteger(ref.verses.reader)&&ref.verses.b<lengths[ref.verses.s-1]);
}
async function advance9(){
 if(loading||mic5||!ref)return;
 stopSound();
 if(ref.b<ref.length-1.5){
  const start=ref.b,next=pieces.find(p=>p[1]>=start+1.5);
  setCut(start,Math.min(start+40,next?.[1]||ref.length));paintMaster9(true);
  $('masterPanel9').scrollIntoView({block:'start'});return;
 }
 const v=ref.verses;
 if(!v||!Number.isInteger(v.reader)||v.b>=lengths[v.s-1])return;
 $('qar5').value=v.reader;$('sur5').value=v.s-1;$('sur5').onchange();$('ayah5').value=v.b;$('ayah5').onchange();$('endVerse6').value=v.b;await fetchVerse();
}
$('nextMaster9').onclick=$('skip9').onclick=advance9;
$('edit9').onclick=()=>{
 $('trimPanel9').hidden=!$('trimPanel9').hidden;$('edit9').textContent=$('trimPanel9').hidden?'تحديد الجملة':'إخفاء التحديد';drawWave();
};
$('modeToggle9').onclick=()=>useMode9(!guided9);$('free9').onclick=()=>useMode9(false);
$('masterSpeed9').onchange=()=>{$('rate5').value=$('masterSpeed9').value;$('rate5').onchange()};
$('masterKey9').onchange=()=>{$('offset6').value=$('masterKey9').value;$('offset6').onchange();stopSound()};
$('retryMaster9').onclick=()=>{stopSound();step9=5;paintMaster9();$('noteMaster9').textContent=''};
function launch9(){
 if(loading||mic5||!ref)return;
 if(playing5){const own=playing5.button===$('goMaster9');stopSound();if(own)return}
 const step=step9,key=identity9();
 if(step===6){
  if(!match?.line){$('retryMaster9').onclick();return}
  $('hearPair5').onclick();if(saved9().done){step9=7;const d=moveLesson9(saved9(),6,null);update9(d);paintMaster9()}return;
 }
 if(step===7){step9=0;paintMaster9();launch9();return}
 if(step===1&&curve6.length<10){$('noteMaster9').textContent='لم تكتمل النغمة أو لا توجد نغمات واضحة. جرّب مقطعًا آخر.';return}
 $('noteMaster9').textContent='';
 if(step<=1){
  const data=step===0?refPart():{data:melody7(curve6,dur(),R,$('masterKey9').value==='personal'?personalOffset6()||0:$('masterKey9').value==='custom'?6900+1200*Math.log2(base6()/440)-curve6[0].c:0),t:0,rate:+$('rate5').value};
  queueAudio([data],$('goMaster9'),()=>{
   if(!guided9||key!==identity9()||step!==step9)return;
   const d=moveLesson9(saved9(),step,null);update9(d);step9=d.step;paintMaster9();$('task9').scrollIntoView({block:'nearest'});
  });$('targetBox6').scrollIntoView({block:'nearest'});return;
 }
 $('style6').value=step===3?'together':step===5?'blind':'echo';controls6();
 if(step!==3)$('pace6').value='adaptive';$('only7').checked=false;controls6();
 askMic(false,{step,key});
}
$('goMaster9').onclick=launch9;
function spotWords9(result){
 const box=$('wordErrors9');box.hidden=true;box.replaceChildren();
 if(!guided9||!result?.line||!wordsState9.length)return;
 const report=[];
 for(const w of wordsState9){
  if(!Number.isFinite(w.a)||!Number.isFinite(w.b))continue;
  const group=result.line.filter(x=>x.t+ref.a>=w.a&&x.t+ref.a<w.b);
  if(group.length<6||group.at(-1).t-group[0].t<.16)continue;
  const diff=middleNumber(group.map(x=>x.delta));
  if(Math.abs(diff)>450||Math.abs(diff)<55||group.filter(x=>Math.sign(x.delta)===Math.sign(diff)&&Math.abs(x.delta)>40).length<group.length*.65)continue;
  report.push({word:w.w,t:group[Math.floor(group.length/2)].t,diff});
 }
 if(!report.length)return;
 box.hidden=false;
 const caption=document.createElement('p');caption.textContent='اسمع الفرق عند هذه الكلمات حسب توقيت القارئ. المواضع تقريبية ونقيس النغمة فقط.';box.append(caption);
 for(const o of report.sort((a,b)=>Math.abs(b.diff)-Math.abs(a.diff)).slice(0,4).sort((a,b)=>a.t-b.t)){
  const b=document.createElement('button');b.className='mini5';b.textContent=o.word+' · '+direction6(o.diff)+' '+Math.round(Math.abs(o.diff))+' سنت';
  b.onclick=()=>{setFocus(o.t);$('hearPair5').onclick()};box.append(b);
 }
}

function feedback9(result,loaded){
 const ticket=captured9;captured9=null;
 const rate=loaded?.speed9||ticket?.speed||1;
 const stats=reviewPitch9(result,rate),p=$('scores9');spotWords9(result);$('verdict9').hidden=true;
 p.hidden=!stats;p.replaceChildren();
 if(stats){
  $('howMany9').textContent='عدد نقاط المقارنة المنغّمة '+stats.n+' بعد محاذاة الجملتين وتعويض فرق الطبقة العام. نحسب نسبة النقاط القريبة، ونستبعد الصمت. نوافذ الصعود والهبوط والثبات المقاسة بالترتيب '+stats.samples.join('، ')+'.';
  const values=[['مسار النغمة',stats.ratio],['ثبات الصوت',stats.steady],['الصعود',stats.up],['الهبوط',stats.down],['القفلة',stats.ending,' سنت'],['فرق المدّة',stats.timing,'٪']];
  for(const [label,val,unit='٪'] of values){
   const box=document.createElement('div');box.innerHTML='<span>'+label+'</span><b>'+(val==null?'—':(label==='فرق المدّة'&&val>0?'+':'')+val+unit)+'</b>';p.append(box);
  }
 }
 $('reportHelp9').hidden=!stats;
 if(!loaded){attempt.speed9=rate;if(stats)attempt.info9=stats}
 if(loaded||!guided9||!ticket||ticket.key!==identity9())return;
 const d=moveLesson9(saved9(),ticket.step,stats);update9(d);
 step9=d.step;
 let note=!stats?'لم نحصل على مقارنة كافية. جرّب جملة متنوّعة وبصوت منفرد.':stats.passes?'أداء قريب من المسار. ':result.voiced9<.7||result.voiced9>1.43?'اختلفت نسبة الصوت الواضح بين التسجيلين. انتبه للوقفات وأعد الجملة كاملة. ':stats.ending==null?'القفلة غير واضحة. كرّر الجزء حتى آخر نغمة. ':stats.ending>90?'راجع القفلة ببطء. ':Math.abs(stats.timing)>25?'جرّب الاقتراب من مدة الجملة. ':'راجع المواضع الملوّنة بالبرتقالي ثم أعدها. ';
 if(ticket.step===5&&stats){
  note+=(d.done&&stats.passes?'اجتزت اختبار الجملة.':stats.passes?'نجحت في الاختبار. أكمل المراحل غير المؤشّرة.':'لم يتحقّق معيار الاختبار هذه المرّة.');
 }
 paintMaster9();$('noteMaster9').textContent=note;$('verdict9').textContent=note;$('verdict9').hidden=false;
 if(stats&&result.focus&&$('autoFix9').checked){
  const id=attempt.id;setTimeout(()=>{
   if(tab!=='studio'||!guided9||mic5||playing5||attempt?.id!==id||step9!==d.step)return;
   setFocus(result.focus.t);$('hearPair5').onclick();
  },480);
 }
}
async function start9(resume=false){
 if(tab!=='studio')switchTo('studio');if(loading||mic5)return;
 if(!resume)resetView();useMode9(true);
 if(resume){
  const list=await vault.items();if(tab!=='studio'||!guided9||mic5||loading)return;const states=Object.entries(log6.data.master9).sort((a,b)=>b[1].at-a[1].at);
  for(const [key] of states){
   const [id,a,b]=key.split('-'),item=list.find(x=>x.id===id&&x.type==='ref');
   if(item){const d=log6.data.master9[key],last=list.filter(x=>x.type==='take'&&x.parent===id&&Math.round(x.a*1000)===+a&&Math.round(x.b*1000)===+b).sort((a,b)=>b.at-a.at)[0];await loadRow(d.step===6&&last?last:{...item,a:+a/1000,b:+b/1000});return}
  }
  if(!ref){resetView();useMode9(true)}
 }
}
$('masterNew9').onclick=()=>start9(false);$('masterResume9').onclick=()=>start9(true);
$('demoMaster9').onclick=()=>demo7();
$('guidedFromLibrary9').onclick=()=>{useMode9(true);$('imitate8').click()};
$('continue9').onclick=()=>{if(guided9){$('masterPanel9').scrollIntoView({block:'center'})}else useMode9(true)};


// Complete playback is independent of selected-phrase playback and pitch analysis.
let fullUrl10='',fullKey10='',fullJob10=0,chunk10=null,chunkJob10=0,fullMic10=null,fullRaf10=0,fullHistory10=[],offset10=null,offsetSamples10=[],lastVoice10=null;
const audio10=$('audio10');
function resetFull10(){
 fullJob10++;chunkJob10++;chunk10=null;exitFull10();fullKey10='';
 if(fullUrl10)URL.revokeObjectURL(fullUrl10);fullUrl10='';audio10.removeAttribute('src');audio10.load();
}
async function openFull10(blob=null){
 if(!ref)return;stopSound();dropMic();guided9=false;$('studio').classList.remove('guided9');$('sWork').classList.add('whole10');
 $('fullPanel10').hidden=false;$('sCut').hidden=true;$('sResult').hidden=true;$('sRecord').hidden=true;
 $('fullTitle10').textContent=ref.name;$('fullLength10').textContent=clock(ref.length);
 if(fullKey10!==ref.id){
  const id=ref.id,ticket=++fullJob10;audio10.pause();stopFullMic10();
  if(fullUrl10)URL.revokeObjectURL(fullUrl10);fullUrl10='';fullKey10='';chunk10=null;
  try{
   const stored=blob||await vault.audio(id);if(ticket!==fullJob10||ref?.id!==id)return;
   fullUrl10=URL.createObjectURL(stored||wav5(ref.pcm,R));audio10.src=fullUrl10;fullKey10=id;audio10.load();audio10.playbackRate=+$('speed10').value;
  }catch{$('fullStatus10').textContent='تعذّر فتح الصوت المحفوظ. أعد اختيار الملف.';return}
 }
 $('fullStatus10').textContent='استمع للتسجيل كاملًا، أو حدّد جزءًا للمقارنة المفصّلة.';
 ensureChunk10(0);paintFull10();$('fullPanel10').scrollIntoView({block:'start'});
}
function stopFullMic10(){
 const v=fullMic10;fullMic10=null;lastVoice10=null;
 if(v){v.active=false;v.stream?.getTracks().forEach(t=>{t.onended=null;t.stop()});try{v.source?.disconnect();v.analyser?.disconnect()}catch{}}
 $('monitor10').textContent='ابدأ التقليد';$('monitor10').setAttribute('aria-pressed','false');
 $('wholeCue10').textContent='';$('wholeHz10').textContent='';
}
function exitFull10(){audio10.pause();stopFullMic10();cancelAnimationFrame(fullRaf10);fullRaf10=0}
function showShort10(){
 exitFull10();stopSound();$('sWork').classList.remove('whole10');$('fullPanel10').hidden=true;
 $('sCut').hidden=false;$('trimPanel9').hidden=true;$('sResult').hidden=!attempt;
 paintTarget6();drawWave();
}
function ensureChunk10(t){
 if(!ref)return;
 const index=Math.floor(t/16),key=ref.id+'-'+index;
 if(chunk10?.key===key)return;
 const generation=++chunkJob10,pcm=ref.pcm,start=Math.max(0,index*16-2),end=Math.min(ref.length,(index+1)*16+3),step=Math.round(R*hop),detector=makePitch(R,.0011);
 const state=chunk10={key,a:start,b:end,points:[],loading:true},frames=[];let i=Math.round(start*R);
 $('analysisFull10').textContent='أجهّز المسار…';
 function work(){
  if(generation!==chunkJob10)return;
  const begun=performance.now(),limit=Math.min(pcm.length,Math.round(end*R));
  for(;i+detector.size<=limit;i+=step){
   frames.push(detector.read(pcm,i));if(performance.now()-begun>12){i+=step;setTimeout(work,0);return}
  }
  state.points=contour5(frames).map(p=>({...p,t:p.t+start}));state.loading=false;
  $('analysisFull10').textContent=state.points.length?'المسار من التسجيل الفعلي':'لم تتضح النغمة في هذا الجزء';
  paintFull10();
 }work();
}
function pitchAt10(t){
 if(!chunk10||chunk10.loading)return null;
 const points=chunk10.points;let lo=0,hi=points.length-1;
 while(lo<hi){const mid=(lo+hi)>>1;if(points[mid].t<t)lo=mid+1;else hi=mid}
 const a=points[lo-1],b=points[lo];if(!a||!b||b.t-a.t>.13||t<a.t||t>b.t)return null;
 return a.c+(b.c-a.c)*(t-a.t)/(b.t-a.t);
}
function fullConfig10(){
 const mode=+$('wholeMode10').value,base=+$('wholeBase10').value||146.8;
 return {mode,base,root:6900+1200*Math.log2(base/440)};
}
function paintFull10(){
 if(!ref||$('fullPanel10').hidden||tab!=='studio')return;
 const t=audio10.currentTime||0;ensureChunk10(t);
 const {mode,base,root}=fullConfig10(),history=fullHistory10,shown=lastVoice10==null?null:lastVoice10-(offset10||0);
 const rows=scaleRows10(mode,base,{lo:-1200,hi:2400});
 const visible=chunk10?.points.filter(p=>Math.abs(p.t-t)<6)||[],values=visible.map(p=>p.c);if(shown!=null)values.push(shown);
 const low=values.length?Math.min(root-90,...values.map(c=>c-90)):root-90;
 const high=values.length?Math.max(root+1490,...values.map(c=>c+90)):root+1490;
 const near=shown==null?null:rows.reduce((a,b)=>Math.abs(a.c-shown)<Math.abs(b.c-shown)?a:b);
 const ctx=grid10($('wholeChart10'),rows,{low,high,active:near}),a=Math.max(0,t-4),b=a+10;
 trace10(ctx,chunk10?.points||[],{a,b,color:'#6a87a1',at:t});
 trace10(ctx,history,{a,b,delta:true});
 if(shown!=null){const {g,x,y}=ctx;g.fillStyle=Math.abs(history.at(-1)?.delta??100)<46?'#526c83':'#d97724';g.beginPath();g.arc(x(t,a,b),y(shown),6,0,Math.PI*2);g.fill()}
 $('nowTime10').textContent=clock(t);if(document.activeElement!==$('seek10'))$('seek10').value=t;
}
async function monitorFull10(){
 if(fullMic10){stopFullMic10();return}
 if(!ref||!audio10.src)return;
 const pending=fullMic10={active:true};$('monitor10').textContent='بانتظار الإذن…';
 fullHistory10=[];offsetSamples10=[];offset10=$('relative10').value==='same'?0:null;
 try{
  const ac=audioContext();await ac.resume();
  const stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,autoGainControl:false,noiseSuppression:false}});
  if(fullMic10!==pending){stream.getTracks().forEach(t=>t.stop());return}
  const source=ac.createMediaStreamSource(stream),analyser=ac.createAnalyser(),detector=makePitch(ac.sampleRate,.002);
  analyser.fftSize=Math.max(2048,2**Math.ceil(Math.log2(detector.size)));source.connect(analyser);
  Object.assign(pending,{stream,source,analyser,detector,data:new Float32Array(analyser.fftSize)});
  stream.getTracks()[0].onended=()=>{if(fullMic10===pending){stopFullMic10();$('fullStatus10').textContent='انقطع الميكروفون. الصوت ما زال متاحًا.'}};
  $('monitor10').textContent='إنهاء التقليد';$('monitor10').setAttribute('aria-pressed','true');
  $('fullStatus10').textContent='ضع سماعات. المقارنة الحية تقريبية، ولا يُحفظ تسجيل بهذا الوضع. حدّد جزءًا لتسجيل محاولة وحفظها.';
  await audio10.play();
 }catch(e){if(fullMic10===pending){stopFullMic10();$('fullStatus10').textContent=e.name==='NotAllowedError'?'اسمح بالميكروفون ثم حاول مجددًا.':'تعذّر بدء التقليد. جرّب التشغيل أولًا.'}}
}
function tickFull10(){
 cancelAnimationFrame(fullRaf10);let last=0;
 function paint(){
  if(audio10.paused||$('fullPanel10').hidden)return;
  fullRaf10=requestAnimationFrame(paint);const now=performance.now();if(now-last<45)return;last=now;
  const v=fullMic10;if(v?.analyser){
   v.analyser.getFloatTimeDomainData(v.data);const p=v.detector.read(v.data,v.data.length-v.detector.size),t=audio10.currentTime,refC=pitchAt10(t);lastVoice10=p?.cents??null;
   if(p&&refC!=null){
    if(offset10==null){offsetSamples10.push(p.cents-refC);if(offsetSamples10.length>=16)offset10=middleNumber(offsetSamples10)}
    const delta=offset10==null?null:p.cents-offset10-refC;
    fullHistory10.push({t,c:p.cents-(offset10||0),delta});
    $('wholeCue10').textContent=delta==null?'أضبط فرق الطبقة…':direction6(delta);
    $('wholeHz10').textContent=p.hz.toFixed(1)+' Hz'+(delta==null?'':' · '+Math.round(Math.abs(delta))+' سنت عن المسار');
   }else{$('wholeCue10').textContent=p?'نغمة المرجع غير واضحة هنا':'بانتظار نغمة واضحة';$('wholeHz10').textContent='';fullHistory10.push(null)}
   if(fullHistory10.length>400)fullHistory10.shift();
  }paintFull10();
 }fullRaf10=requestAnimationFrame(paint);
}
$('playWhole10').onclick=async()=>{if(!audio10.src)return;if(!audio10.paused)audio10.pause();else try{await audio10.play()}catch{$('fullStatus10').textContent='تعذّر التشغيل. أعد فتح التسجيل.'}};
audio10.onplay=()=>{$('playWhole10').textContent='إيقاف مؤقت';tickFull10()};
audio10.onpause=()=>{$('playWhole10').textContent='تشغيل';lastVoice10=null;cancelAnimationFrame(fullRaf10);paintFull10()};
audio10.onended=()=>{stopFullMic10();$('fullStatus10').textContent='انتهى التسجيل كاملًا.'};
audio10.onerror=()=>{$('fullStatus10').textContent='تعذّر تشغيل التسجيل. أعد فتحه أو جرّب ملفًا بصيغة MP3 أو WAV.';stopFullMic10()};
audio10.onloadedmetadata=()=>{$('seek10').max=Number.isFinite(audio10.duration)?audio10.duration:ref?.length||0;paintFull10()};
audio10.ontimeupdate=paintFull10;
$('seek10').oninput=()=>{audio10.currentTime=+$('seek10').value;fullHistory10=[];lastVoice10=null;paintFull10()};
$('speed10').onchange=()=>{audio10.preservesPitch=true;audio10.playbackRate=+$('speed10').value};
$('monitor10').onclick=monitorFull10;
$('relative10').onchange=()=>{offsetSamples10=[];offset10=$('relative10').value==='same'?0:null;fullHistory10=[];paintFull10()};
$('wholeMode10').innerHTML=s6List.map((m,i)=>m.id==='panjgah'?'':'<option value="'+i+'">'+m.name+'</option>').join('');
$('wholeMode10').onchange=$('wholeBase10').oninput=paintFull10;
$('expandWhole10').onclick=()=>{const x=document.body.classList.toggle('expandedPlayer10');$('expandWhole10').textContent=x?'تصغير':'توسيع';paintFull10()};
$('cutWhole10').onclick=()=>{
 if(!ref)return;const t=audio10.currentTime;audio10.pause();
 $('partFrom10').value=t.toFixed(1);$('partTo10').value=Math.min(ref.length,t+15).toFixed(1);$('pickSegment10').hidden=false;
};
$('cancelPart10').onclick=()=>{$('pickSegment10').hidden=true};
$('applyPart10').onclick=()=>{
 const a=+$('partFrom10').value,b=+$('partTo10').value;
 if(!ref||!Number.isFinite(a)||!Number.isFinite(b)||a<0||b>ref.length+.1||b-a<1||b-a>40){$('partMsg10').textContent='اختر جزءًا من ثانية إلى ٤٠ ثانية داخل التسجيل للمقارنة المفصّلة.';return}
 $('partMsg10').textContent='';$('pickSegment10').hidden=true;
 setCut(a,Math.min(ref.length,b));showShort10();$('sCut').scrollIntoView({block:'start'});
};
$('echoWhole10').onclick=()=>{$('cutWhole10').click();$('partMsg10').textContent='اختر الجملة التي تريد سماعها ثم ترديدها. التسجيل الكامل يبقى محفوظًا.'};
async function library10(){
 const items=await vault.items(),list=$('libraryList10');if(!list)return;list.replaceChildren();
 const refs=items.filter(x=>x.type==='ref').sort((a,b)=>b.at-a.at);
 if(!refs.length){const p=document.createElement('p');p.className='empty10';p.textContent='لا توجد تسجيلات محفوظة بعد. أضف تلاوة أو أنشودة، أو اختر قارئًا.';list.append(p)}
 for(const row of refs){
  const b=document.createElement('button');b.className='learnCard10';const info=document.createElement('div'),name=document.createElement('b'),time=document.createElement('small');name.textContent=row.name;time.textContent=clock(row.length)+' · على هذا الجهاز';info.append(name,time);b.append(info,document.createTextNode(''));b.onclick=()=>loadRow(row);list.append(b);
 }
}
window.addEventListener('resize',paintFull10);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopFullMic10()});


 async function fromExampleSegment(sample,at,len,duration){
  const url=new URL('./audio/'+encodeURIComponent(sample.id)+'.mp3',location.href).href;
  switchTo('studio');resetView();useMode9(true);
  await takeStream6({url,at,len,duration,name:sample.title+' · '+sample.maqam,guided:true});
 }
 function enter(){
  if(ref){drawWave();if(match?.line)drawChart()}paintTarget6();
  refresh();
 }
 refresh();
 return {enter,openFull10,exitFull10,start9,free9:()=>useMode9(false),radio8,storedPart6,demo7,resume7:loadRow,stopBank6,halt:haltStudio,fromFile:async(file)=>importAudio(file),fromExampleSegment};
})();

