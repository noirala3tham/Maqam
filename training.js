'use strict';
const log6=(()=>{
 let data={events:[],base:147,mode:0,range:null,master9:{},shelf8:{pos:{},last:'',favs:[]},examples8:[]};
 function clean(v){
  if(!v||!Array.isArray(v.events))return [];
  return v.events.filter(x=>x&&Number.isSafeInteger(x.at)&&x.at>0&&x.at<8640000000000000&&['ear','voice','scale'].includes(x.type)&&Number.isFinite(x.n)&&Number.isFinite(x.total)&&Number.isInteger(x.m)&&x.m>=0&&x.m<s6List.length&&Number.isInteger(x.weak)&&x.weak>=0&&x.weak<=7).slice(-500);
 }
 function saveIt(){try{localStorage.setItem('mq.practice.6',JSON.stringify(data))}catch{$('memory6').hidden=false}}
 function merge(o){
  if(!o)return;mergeShelf8(data,o);
  for(const [k,x] of Object.entries(o.master9||{}).slice(-1800)){
   if(!/^[a-f0-9]{32}-\d+-\d+$/.test(k)||!x||!Number.isInteger(x.step)||x.step<0||x.step>7||!Number.isInteger(x.bits)||x.bits<0||x.bits>63||!Number.isSafeInteger(x.at))continue;
   const old=data.master9[k],bits=x.bits|(old?.bits||0);
   data.master9[k]={bits,done:bits===63,step:old?.at>x.at?old.step:x.step,at:Math.max(x.at,old?.at||0),tries:Math.max(old?.tries||0,Number.isSafeInteger(x.tries)?x.tries:0),best:Math.max(old?.best||0,Number.isInteger(x.best)&&x.best<=100?x.best:0)};
  }


  if(!data.events.length){
   if(Number.isInteger(o.base)&&o.base>=78&&o.base<=320)data.base=o.base;
   if(Array.isArray(o.range)&&o.range.length===2&&o.range.every(x=>Number.isFinite(x)&&x>=60&&x<=880))data.range=o.range;
   if(Number.isInteger(o.mode)&&s6List[o.mode])data.mode=o.mode;
   $('key6').value=data.base;$('modeL6').value=data.mode;
  }
  const ids=new Set(data.events.map(x=>x.at+x.type));
  data.events=data.events.concat(clean(o).filter(x=>!ids.has(x.at+x.type))).sort((a,b)=>a.at-b.at).slice(-500);saveIt();
 }
 function log(type,n=1,total=1,m=0,weak=0,extra={}){data.events.push({type,n,total,m,weak,at:Date.now(),...extra});data.events=data.events.slice(-500);saveIt()}
 function show(){
  const date=d=>new Date(d).toDateString();
  const recent=data.events.slice().reverse(),day=recent.filter(x=>date(x.at)===date(Date.now()));
  const taskList=[['scale','أكمل سلّمًا واحدًا',1,'ladder'],['ear','أجب عن ثلاثة أسئلة سمعية',3,'training'],['voice','كرّر تلاوة قصيرة مرتين',2,'studio']];
  $('plan6').replaceChildren();
  for(const [type,name,n,page] of taskList){
   const btn=document.createElement('button'),count=day.filter(e=>e.type===type&&(type!=='scale'||e.n===e.total)).length;
   btn.textContent=(count>=n?'✓ ':'')+name+' · '+count+' / '+n;btn.className='mini5';
   btn.onclick=()=>{$('day6').close();switchTo(page);if(page==='ladder'){$('drill6').value='up';ladder6.reset()}};$('plan6').append(btn);
  }
  const sc=recent.filter(e=>e.type==='scale'),weak=sc.slice(0,8).filter(e=>e.weak>0);
  $('progress6').textContent=weak.length?'اقتراح اليوم — تمرّن على '+scaleName6[weak[0].weak]+' في '+s6List[weak[0].m].name+' ثم أعد التمرين.':'ابدأ بالسلم على طبقة مريحة ثم طبّقه في جملة قصيرة.';
  $('metric6').replaceChildren();
  for(const days of [7,30]){
   const a=recent.filter(x=>x.at>Date.now()-days*86400000),text=document.createElement('div');
   text.textContent='خلال '+days+(days===7?' أيام':' يومًا')+' · '+a.filter(x=>x.type==='scale').length+' تمارين سلّم، '+a.filter(x=>x.type==='voice').length+' محاولات، '+a.filter(x=>x.type==='ear'&&x.n).length+' إجابات صحيحة من '+a.filter(x=>x.type==='ear').length;
   $('metric6').append(text);
  }
  $('past6').replaceChildren();
  for(const x of recent.slice(0,9)){const p=document.createElement('p');p.textContent=new Date(x.at).toLocaleDateString('ar-EG')+' · '+(x.type==='voice'?'محاكاة تلاوة':x.type==='ear'?'اختبار سمع '+(x.n?'✓':'· راجع السؤال'):s6List[x.m].name+' · '+x.n+' من '+x.total+' درجات');$('past6').append(p)}
  $('day6').showModal();
 }
 $('openDay6').onclick=()=>{ladder6.stop();show()};
 return {data,merge,log,show,saveIt};
})();

const ladder6=(()=>{
 let mic=null,shown=-1,jobs=0;
 const opts=a=>a.map((s,i)=>'<option value="'+i+'">'+s+'</option>').join('');
 $('modeL6').innerHTML=opts(s6List.map(v=>v.name));
 $('fromD6').innerHTML=$('toD6').innerHTML=opts(scaleName6);$('toD6').value=1;
 $('key6').value=147;
 try{log6.merge(JSON.parse(localStorage.getItem('mq.practice.6')))}catch{}
 const kind=()=>$('drill6').value;
 let seed7=Date.now()>>>0,lastNote7=null;
$('other7').innerHTML=opts(s6List.map(l=>l.name));$('other7').value='1';
function guide7(v,ans){
 const track=$('pin7');
 track.hidden=!ans||v.exam;
 if(track.hidden){$('needle7').textContent='—';return}
 track.style.left=clip(50+ans.diff/4,1,99)+'%';
 track.style.background=ans.ok?'#03765e':'#b94e27';
 $('needle7').textContent=(ans.diff>0?'+':'')+Math.round(ans.diff)+' ¢';
 if(v.buffer.length>=3&&Math.max(...v.buffer)-Math.min(...v.buffer)<44){
  lastNote7={pitch:ans.pitch,target:ans.target};
  $('check7').disabled=false;
 }
}
$('check7').onclick=()=>{
 if(!lastNote7||mic?.exam||mic?.cal)return;
 const {pitch,target:goal}=lastNote7;
 cutAudio();
 if(mic){mic.block=true;mic.start=null;mic.buffer=[]}
 const release=()=>{if(mic){mic.block=false;mic.until=performance.now()+380}};
 sound($('check7'),[pitch-goal,0],{base:asHz(goal),beat:.92,mark:i=>message(i?'الدرجة المطلوبة':'آخر نغمة ثابتة منك',Math.round(asHz(i?goal:pitch))+' هرتز · إعادة توليد النغمة فقط'),finish:()=>{release();message(direction6(pitch-goal,kind()==='quarter'?Math.min(18,+$('strict6').value):+$('strict6').value),'الفرق '+Math.round(Math.abs(pitch-goal))+' سنت')},cancel:release});
};
$('shuffle7').onclick=()=>{seed7=(seed7+12345)>>>0;reset()};
$('other7').onchange=reset;
function reset7(seq,notes,k){
 $('second7').hidden=k!=='cross';$('shuffle7').hidden=k!=='random';
 $('route7').hidden=k==='exam';$('route7').textContent=seq.map(i=>k==='quarter'?['0','¼','½'][i]:i+1).join('  ›  ');
 $('pin7').hidden=true;$('gauge7').hidden=k==='exam';$('needle7').textContent='—';
 $('gauge7').style.setProperty('--w7',((k==='quarter'?Math.min(18,+$('strict6').value):+$('strict6').value)/2)+'%');
 $('check7').disabled=true;lastNote7=null;
 if(k==='cross'){
  const l=getL6(),other=s6List[+$('other7').value]||s6List[0];
  $('lname6').textContent=l.name+' ثم '+other.name;
  $('teach6').textContent='قارن أول أربع درجات من السلّمين على قرار واحد. الأرقام تخصّ الدرجات المجمّعة في هذا التمرين. ارجع إلى القرار ثم بدّل السلم. هذا تمرين سمعي ولا يصف تحويلًا مقاميًا كاملًا.'+(l.notes.slice(0,4).every((n,i)=>n===other.notes[i])?' البدايتان متطابقتان هنا، اختر مقامًا آخر لسماع الفرق.':'');
 }
 if(k==='random')$('teach6').textContent='احفظ الترتيب من اليسار إلى اليمين. اسمعه مرتين، ثم ردّده ببطء. بدّل الجملة عندما تتقنها.';
 if(k==='turn')$('teach6').textContent='تدرّب على الرجوع من الرابعة إلى الثالثة ثم العودة للرابعة دون تغيير شدّة الصوت. ابدأ ببطء.';
 if(k==='end')$('teach6').textContent='انزل تدريجيًا من الخامسة، ثم ارجع إلى القرار واستقرّ عليه. هذه قفلة تدريبية مبسّطة.';
}

 const current=()=>tasks7(getL6(),kind(),+$('fromD6').value,+$('toD6').value,seed7,s6List[+$('other7').value]||s6List[0]);
 const hz=d=>Math.round(base6()*2**(d/1200));
 function message(a,b='',state=''){$('guide6').textContent=a;$('guide6').className=state;$('detail6').textContent=b}
// The horizontal axis follows the actual sequence, including repeated notes.
let line9={pos:0,ratio:0,voice:null,trail:[],done:false},view9='line';
let lesson9={pos:0,ratio:0,voice:null,trail:[],done:false};
function lessonTick9(pos,diff=null,ratio=0){
 const seq=voiceSeq();
 if(!pos&&!ratio)lesson9.trail=[];
 lesson9.done=pos>=seq.length;lesson9.pos=Math.min(pos,seq.length-1);
 lesson9.ratio=clip(ratio);lesson9.voice=null;
 if(Number.isFinite(diff)&&!lesson9.done){
  const point={x:pos+.08+.84*clip(ratio),n:lessons[chosen].notes[seq[pos]]+diff,i:pos,ok:Math.abs(diff)<=34};
  lesson9.voice=point;lesson9.trail.push(point);if(lesson9.trail.length>240)lesson9.trail.shift();
 }
 renderRibbon9(true);
}
$('lessonWhole9').onclick=()=>open(chosen);
$('lessonRibbon9').onclick=e=>{
 if(coach)return;
 const rect=e.currentTarget.getBoundingClientRect(),seq=voiceSeq(),i=clip(Math.floor((e.clientX-rect.left-12)/(rect.width-24)*seq.length),0,seq.length-1);
 sound($('demoVoice'),asNotes(chosen,[seq[i]]),{beat:.82,frame:t=>lessonTick9(i,null,t%1),finish:()=>lessonTick9(0),cancel:()=>lessonTick9(0)});
};
window.addEventListener('resize',()=>renderRibbon9(true));

function showLine9(){
 $('pathWrap9').hidden=view9==='bars'||kind()==='exam';
 $('scaleBox6').hidden=view9==='line'&&kind()!=='exam';
 $('pathSwitch9').hidden=kind()==='exam';
 $('viewLine9').setAttribute('aria-pressed',String(view9==='line'));
 $('viewBars9').setAttribute('aria-pressed',String(view9==='bars'));
 paintLine9();
}
function resetLine9(){
 line9={pos:0,ratio:0,voice:null,trail:[],done:false};
 showLine9();
}
function paintLine9(){renderRibbon9(false)}
function renderRibbon9(lesson){
 const cv=$(lesson?'lessonRibbon9':'ribbon9');
 if((lesson?tab!=='learn'||stage!==2:tab!=='ladder'||$('pathWrap9').hidden)||!cv.clientWidth)return;
 const {seq,notes}=lesson?{seq:voiceSeq(),notes:lessons[chosen].notes}:current(),w=cv.clientWidth,h=cv.clientHeight,scale=Math.min(2,window.devicePixelRatio||1);
 if(!w||!h)return;
 if(cv.width!==Math.round(w*scale)||cv.height!==Math.round(h*scale)){cv.width=Math.round(w*scale);cv.height=Math.round(h*scale)}
 const g=cv.getContext('2d');g.setTransform(scale,0,0,scale,0,0);g.clearRect(0,0,w,h);
 const dark=document.body.classList.contains('night7'),muted=dark?'#add7cd':'#57786c',light=dark?'#2c514a':'#e1ece6',teal=dark?'#7de7c4':'#087b62',gold=dark?'#ffd68f':'#a76818',bad=dark?'#ff987d':'#bf452c';
 const dt=(w-24)/seq.length,x=t=>12+t*dt,min=Math.min(...seq.map(i=>notes[i])),max=Math.max(...seq.map(i=>notes[i]));
 const gap=Math.max(120,max-min),center=(max+min)/2,y=n=>clip(29+(h-70)*(.5-(n-center)/gap),7,h-27);
 g.lineCap='round';g.textAlign='center';g.font='600 12px Segoe UI,Arial';g.direction='ltr';
 const draw=(x1,y1,x2,y2,c,width=1)=>{g.strokeStyle=c;g.lineWidth=width;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()};
 const dot=(x1,y1,r,c)=>{g.beginPath();g.arc(x1,y1,r,0,Math.PI*2);g.fillStyle=c;g.fill()};
 for(const v of new Set(seq.map(i=>notes[i])))draw(9,y(v),w-9,y(v),light);
 const {pos,ratio,voice,trail,done}=lesson?lesson9:line9;
 const active=done?-1:pos;
 if(active>=0){g.fillStyle=dark?'#ffe4aa13':'#f6b6421e';g.fillRect(x(pos),0,dt,h)}
 for(let j=0;j<seq.length;j++){
  const k=seq[j],Y=y(notes[k]),X=x(j),hi=j===active;
  const c=done||j<pos?teal:hi?gold:muted;
  if(j){g.setLineDash([2,4]);draw(X,y(notes[seq[j-1]]),X,Y,muted,1);g.setLineDash([])}
  draw(X+2,Y,X+dt-2,Y,hi?gold:light,hi?9:8);
  draw(X+2,Y,X+dt-2,Y,c,hi?4:3);
  if(hi&&ratio>0)draw(X+2,Y,X+2+(dt-4)*ratio,Y,teal,5);
  g.fillStyle=c;g.fillText(!lesson&&kind()==='quarter'?['0','¼','½'][k]:String(k+1),X+dt/2,h-8);
  if((dt>=34||hi)&&(!lesson||coach?.base!=null||schoolTrack)){g.fillStyle=c;g.fillText(String(lesson?Math.round((coach?.base!=null?asHz(coach.base):+$('pitchSelect').value)*2**(notes[k]/1200)):hz(notes[k])),clip(X+dt/2,16,w-16),Y-12)}
 }
 for(const [j,a] of trail.entries()){
  const b=trail[j-1];if(!b||!a||!b||b.i!==a.i||a.x<b.x)continue;
  draw(x(b.x),y(b.n),x(a.x),y(a.n),a.ok?teal:bad,2.5);
 }
 if(!done){
  const X=x(pos+.08+.84*ratio),Y=y(notes[seq[pos]]);
  g.setLineDash([3,4]);draw(X,5,X,h-23,gold,1.1);g.setLineDash([]);
  dot(X,Y,5,gold);dot(X,Y,2.5,'#fff');
  if(voice){const col=voice.ok?teal:bad;draw(X,Y,X,y(voice.n),col,2);dot(X,y(voice.n),8,'white');dot(X,y(voice.n),6,col)}
 }
 const next=seq[pos+1],delta=next==null?null:notes[next]-notes[seq[pos]];
 $(lesson?'lessonNext9':'next9').textContent=done?'✓ اكتمل المسار':delta==null?'ثبّت الدرجة الأخيرة':(delta>0?'التالي ↗ اصعد ':delta<0?'التالي ↘ انزل ':'التالي · اثبت ')+(delta?Math.abs(delta)+' سنت':'');
}
function followLine9(v,a){
 if(v.exam||v.cal)return;
 const pos=v.pos-(a?.passed?1:0);
 if(a){
  const point={i:pos,x:pos+.08+.84*a.progress,n:a.pitch-v.key,ok:a.ok};
  if(!a.ok&&line9.ratio>0)line9.trail.push(null);
  line9.trail.push(point);if(line9.trail.length>800)line9.trail.shift();
  line9.voice=a.passed?null:point;
 }else{line9.voice=null;if(line9.trail.at(-1))line9.trail.push(null)}
 line9.pos=Math.min(v.pos,v.seq.length-1);line9.done=!!a?.done;line9.ratio=a?.passed?0:a?.progress||0;paintLine9();
}
$('viewLine9').onclick=()=>{view9='line';showLine9()};
$('viewBars9').onclick=()=>{view9='bars';showLine9()};
$('ribbon9').onclick=e=>{
 if(mic?.exam||mic?.cal)return;
 const b=e.currentTarget.getBoundingClientRect(),{seq}=current(),i=clip(Math.floor((e.clientX-b.left-12)/(b.width-24)*seq.length),0,seq.length-1);
 const btn=$('stairs6').children[seq[i]];if(btn)playSeq(btn,[seq[i]],i);
};
window.addEventListener('resize',()=>{paintLine9();if(document.body.classList.contains('wideLine9'))$('pathSwitch9').scrollIntoView({block:'start'})});
$('wideLine9').onclick=()=>{
 const wide=document.body.classList.toggle('wideLine9');
 $('wideLine9').textContent=wide?'تصغير':'توسيع';
 requestAnimationFrame(()=>{paintLine9();$('pathSwitch9').scrollIntoView({block:'start'})});
};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('wideLine9'))$('wideLine9').click()});
function linkLesson9(){
 const a=getL6(),b=s6List[+$('toScale9').value]||s6List[1],p=degreePlan9(a,b);
 $('pivot9').textContent='الدرجات المشتركة عند توحيد القرار بالسنت · '+p.common.map(x=>x.n).join('، ')+'. '+(p.same?'السلمان متماثلان في هذا الضبط. فرّق بينهما بالسير اللحني.':'نصل إلى '+p.anchor.n+' سنت قبل تغيير السلّم. اسمع التمرين ثم ردّد الدرجات. هذه مقارنة تعليمية وليست تحويلًا مقاميًا ملزمًا.');
 $('playBridge9').onclick=()=>{if(mic)return;sound($('playBridge9'),p.first.concat(p.second),{base:base6(),beat:.57,mark:i=>message(i<p.first.length?a.name:b.name,Math.round(hz(p.first.concat(p.second)[i]))+' هرتز')})};
 $('tryBridge9').onclick=()=>{if(mic)return;$('other7').value=$('toScale9').value;$('drill6').value='cross';reset();$('pathSwitch9').scrollIntoView({block:'center'})};
 const n=+$('modeL6').value;
 $('levels9').replaceChildren();
 for(const [name,drill] of [['الصعود','up'],['النزول','down'],['التموّج','turn'],['القفلة','end'],['الذاكرة','exam']]){
  const done=log6.data.events.some(x=>x.type==='scale'&&x.m===n&&x.drill===drill&&x.n===x.total);
  const b=document.createElement('button');b.className='mini5';b.textContent=(done?'✓ ':'')+name;
  b.onclick=()=>{if(!mic){if(drill==='exam')bottom9('ladder');$('drill6').value=drill;reset();$('lmain9').scrollIntoView({block:'start'})}};$('levels9').append(b);
 }
}
$('toScale9').innerHTML=opts(s6List.map(l=>l.name));$('toScale9').value='1';$('toScale9').onchange=()=>{cutAudio();linkLesson9()};


 function target(k){
  const {notes}=current();shown=k;
  const buttons=all('#stairs6 button');
  buttons.forEach((x,i)=>x.classList.toggle('lit6',k===i));
  $('stepHz6').textContent=k==null?'':(kind()==='quarter'?['البداية','ربع طن','نصف طن'][k]:scaleName6[k])+' · '+hz(notes[k])+' هرتز';
 }
 function playSeq(btn,seq,idx=null){
  if(mic?.cal)return;
  const notes=current().notes;
  if(mic){mic.block=true;mic.start=null;mic.buffer=[]}
  const release=()=>{line9.pos=mic?.pos||0;line9.ratio=0;paintLine9();if(mic){mic.block=false;mic.until=performance.now()+360;target(mic.seq[mic.pos])}else target(seq[0])};
  sound(btn,seq.map(x=>notes[x]),{base:base6(),beat:seq.length===1?.93:.61,mark:i=>{target(seq[i]);line9.pos=idx??(seq.length===1?Math.max(0,current().seq.indexOf(seq[i])):i);line9.voice=null;line9.done=false;paintLine9()},frame:t=>{line9.ratio=t%1;paintLine9()},finish:release,cancel:release});
 }
 function draw(){
  const l=getL6(),{seq,notes}=current(),k=kind();
  $('lname6').textContent=k==='quarter'?'مختبر ربع الطن':l.name;
  $('count6').textContent='0 / '+seq.length;
  $('hzLabel6').textContent=base6()+' Hz';
  $('fromPair6').hidden=!['hold','pair'].includes(k);$('toPair6').hidden=k!=='pair';
  const el=$('stairs6');el.replaceChildren();el.style.setProperty('--steps6',notes.length);
  for(let i=0;i<notes.length;i++){
   const btn=document.createElement('button'),note=notes[i],label=k==='quarter'?['0','¼','½'][i]:i+1;
   btn.type='button';btn.style.setProperty('--lift6',(note/notes.at(-1)*65+14)+'%');
   btn.innerHTML='<span>'+label+'</span><b>'+hz(note)+'</b>';btn.setAttribute('aria-label','سماع '+(k==='quarter'?label:scaleName6[i])+' عند '+hz(note)+' هرتز');
   btn.onclick=()=>{if(!mic||(!mic.exam&&!mic.cal))playSeq(btn,[i])};el.append(btn);
  }
  target(seq[0]);
  $('teach6').textContent=k==='quarter'?'استمع للفارق بين 0 و50 و100 سنت. الهدف الأوسط يقع تمامًا بين طرفي نصف الطن.':l.tip;
  reset7(seq,notes,k);resetLine9();linkLesson9();
  $('stepsL6').textContent='الفواصل المتتابعة بالسنت من القرار — '+notes.slice(1).map((x,i)=>x-notes[i]).join('، ')+'.';
  $('measure6').textContent=k==='quarter'?'نصف الطن 100 سنت. نستخدم هنا هامشًا أقصى قدره 18 سنت.':'نصف الطن 100 سنت. السلم تقريب تدريبي لصيغة واحدة. قد يتغيّر ضبط الدرجات والسير بين القرّاء. الرقم بجانب الخط هو التردّد بالهرتز. ابدأ من اليسار، واثبت حتى ينتقل المؤشّر.';
  $('refL6').hidden=k==='quarter';$('refL6').href=l.id==='panjgah'?amr6:refLink(l.id);
  const range=log6.data.range;
  $('rangeText6').textContent=range?'المدى الملتقط '+range[0]+' – '+range[1]+' هرتز. '+(hz(notes.at(-1))>range[1]||base6()<range[0]?'بعض الدرجات خارج ما سجّلته. جرّب درجتين فقط دون إجهاد.':'التمرين ضمن المدى الملتقط.'):'ابدأ بنغمة مريحة. يمكنك تغيير طبقة السلّم يدويًا.';
  message('اسمع ثم ردّد',k==='exam'?'ردّد السلّم صعودًا وهبوطًا. تظهر النتيجة في النهاية.':k==='hold'?'ثبّت نغمتك ثانيتين.':'ثبّت كل درجة نصف ثانية حتى تضيء التالية.');
 }
 function lock(on){
  for(const id of ['other7','shuffle7','drill6','modeL6','key6','strict6','fromD6','toD6','listenL6'])$(id).disabled=on;
  $('sing6').disabled=!!mic?.cal;$('cal6').disabled=on&&!mic?.cal;$('targetL6').disabled=!!mic?.exam||!!mic?.cal;
  $('sing6').querySelector('span').textContent=on&&!mic?.cal?'إيقاف التمرين':'ابدأ الترديد';
  $('cal6').querySelector('span').textContent=mic?.cal?'إنهاء القياس':'قياس طبقتي ومدى صوتي';
  $('scaleBox6').classList.toggle('exam6',!!mic?.exam);
 }
 function stop(summary=false){
  jobs++;const v=mic;mic=null;cutAudio();
  if(!v)return;
  clearInterval(v.timer);if(v.stream)for(const t of v.stream.getTracks()){t.onended=null;t.stop()}
  try{v.node?.disconnect()}catch{}
  $('bubble6').hidden=true;lock(false);$('pin7').hidden=true;
  if(!v.cal&&v.f>2){
   const weak=v.misses.indexOf(Math.max(...v.misses));
   log6.log('scale',v.pos,v.seq.length,+$('modeL6').value,v.misses[weak]>6?weak:0,{hadMiss:v.misses[weak]>6,drill:kind()});linkLesson9();
   if(summary){
    const tip=v.misses[weak]>6?'راجع '+(kind()==='quarter'?'النغمة '+(weak+1):scaleName6[weak])+' ببطء. '+(v.high>v.low*1.6?'تميل إلى الارتفاع عن الهدف.':v.low>v.high*1.6?'تميل إلى الانخفاض عن الهدف.':''):'أعد الجملة بطبقة مريحة.';
    message(v.pos===v.seq.length?'✓ أكملت التمرين':'ثبّتَّ '+v.pos+' من '+v.seq.length,tip,v.pos===v.seq.length?'on6':'');
   }
  }else if(summary)message('توقّف التمرين','لم يُلتقط صوت مستقر كافٍ.');
 }
 function reset(){
  stop();log6.data.base=base6();log6.data.mode=+$('modeL6').value;log6.saveIt();draw();
 }
 function finishRange(){
  if(!mic?.cal)return;
  const a=mic.values.sort((a,b)=>a-b);stop();
  if(a.length<29){message('لم نلتقط نغمة واضحة','جرّب بهدوء وبصوت منفرد.');return}
  const lo=Math.round(quantile(a,.08)),hi=Math.round(quantile(a,.92));
  const chosen=Math.round(hi/lo>=1.98?Math.sqrt(lo*hi*.5):lo);
  $('key6').value=clip(chosen,78,320);log6.data.range=[lo,hi];reset();
  message('بداية مقترحة عند '+base6()+' هرتز','هذا مدى العيّنة فقط. إذا لم ترتح فعدّل الطبقة أو اختصر التمرين.');
 }
 function showBubble(v,ans){
  const b=$('bubble6');b.hidden=!ans||v.exam;if(b.hidden)return;
  const x=(v.seq[v.pos]+.5)/v.notes.length;
  b.style.left=(x*100)+'%';b.style.bottom=clip(14+65*(ans.pitch-v.key)/v.notes.at(-1),5,95)+'%';
  b.style.background=ans.ok?'#008262':'#cb512e';b.style.setProperty('--p',ans.progress);
 }
 async function start(cal=false){
  if(mic){if(mic.cal)finishRange();else stop(true);return}
  cutAudio();draw();
  if(!navigator.mediaDevices?.getUserMedia||!window.isSecureContext){message('تعذّر الوصول للميكروفون','افتح الملف في متصفّح مستقل يسمح بالتسجيل.');return}
  const v=mic={...current(),cal,exam:!cal&&kind()==='exam',pos:0,key:6900+1200*Math.log2(base6()/440),required:kind()==='hold'?2000:485,tol:kind()==='quarter'?Math.min(18,+$('strict6').value):+$('strict6').value,values:[],misses:Array(8).fill(0),f:0,low:0,high:0,buffer:[],until:0};
  lock(true);message('اسمح بالميكروفون','تُحلّل النغمات على جهازك دون حفظ صوت هذا التمرين.');
  $(view9==='line'&&kind()!=='exam'?'pathSwitch9':'scaleBox6').scrollIntoView({block:'start'});
  try{
   const ac=audioContext(),resume=ac.resume();
   const stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,autoGainControl:false,noiseSuppression:false}});
   if(v!==mic){stream.getTracks().forEach(t=>t.stop());return}
   v.stream=stream;await resume;if(mic!==v)return;
   if(ac.state!=='running')throw Error();
   v.node=ac.createMediaStreamSource(stream);const analyser=ac.createAnalyser(),pitch=makePitch(ac.sampleRate,.0019);
   analyser.fftSize=2**Math.ceil(Math.log2(pitch.size));const data=new Float32Array(analyser.fftSize);v.node.connect(analyser);
   stream.getAudioTracks()[0].onended=()=>{if(mic===v){stop();message('انقطع الميكروفون','أعد المحاولة.')}};
   const started=performance.now();let lastMsg=0;
   v.timer=setInterval(()=>{
    if(mic!==v||v.block)return;const now=performance.now();if(now<v.until)return;
    analyser.getFloatTimeDomainData(data);let p=pitch.read(data,data.length-pitch.size);if(p?.quality<.78)p=null;
    if(cal){
     const s=(now-started)/1000;if(s>=10){finishRange();return}
   if(p)v.values.push(p.hz);
     if(now-lastMsg>120){lastMsg=now;message(s<3?'ابدأ من نغمة مريحة':s<6?'انزل برفق إلى نغمة مريحة':'اصعد برفق دون إجهاد',(p?Math.round(p.hz)+' هرتز · ':'')+'بقي '+Math.ceil(10-s)+' ثوانٍ')}
     return;
    }
    if(now-started>180000){stop(true);return}
    const ans=stepState6(v,p,now);guide7(v,ans);followLine9(v,ans);
    if(ans?.passed){
     $('count6').textContent=v.pos+' / '+v.seq.length;$('bubble6').hidden=true;
     const prev=v.seq[v.pos-1];$('stairs6').children[prev]?.classList.add('good6');
     if(ans.done){stop(true);target(null);return}
     v.until=now+140;target(v.seq[v.pos]);$('pin7').hidden=true;$('needle7').textContent='—';
    }else showBubble(v,ans);
    if(now-lastMsg>95||ans?.passed){
     lastMsg=now;
     if(v.exam)message('ردّد من الذاكرة','تقدّم درجة في كل مرة. يمكنك إنهاء الاختبار متى شئت.');
     else if(ans?.passed)message('✓ أحسنت',v.seq[v.pos]>v.seq[v.pos-1]?'اصعد إلى الدرجة التالية':'انزل إلى الدرجة التالية','on6');
     else if(!ans)message('دورك الآن','ردّد النغمة المضيئة أو اضغط «اسمع الدرجة المطلوبة».');
     else message(direction6(ans.diff,v.tol),Math.round(asHz(ans.pitch))+' هرتز · '+(ans.ok?'ثبات '+Math.round(100*ans.progress)+'٪':'الفرق '+Math.round(Math.abs(ans.diff))+' سنت'),ans.ok?'on6':'off6');
    }
   },36);
  }catch(e){if(mic===v){stop();message('تعذّر تشغيل الميكروفون','تحقّق من الإذن، ثم افتح الملف في متصفّح مستقل.')}} 
 }
 for(const id of ['modeL6','drill6','fromD6','toD6','strict6'])$(id).onchange=reset;
 $('key6').oninput=reset;
 $('listenL6').onclick=()=>playSeq($('listenL6'),current().seq);$('sing6').onclick=()=>start();
 $('cal6').onclick=()=>start(true);$('againL6').onclick=reset;
 $('targetL6').onclick=()=>playSeq($('targetL6'),[mic?mic.seq[mic.pos]:shown??current().seq[0]]);
 $('sendL6').onclick=()=>switchTo('studio');
 function open(id){
  stop();$('modeL6').value=id;$('drill6').value='up';log6.data.mode=id;log6.saveIt();switchTo('ladder');
 }
 $('openL6').onclick=()=>open(chosen);$('pan6').onclick=()=>open(9);
 return {stop,reset,open,draw,paintLine9,lessonTick9};
})();

// Consistency check over partially overlapping windows. Scores are not probabilities.
function evidence8(frames,r){
 if(!r?.ml||!r.out||r.mixed||frames.length*hop<12)return r;
 const width=Math.floor(frames.length*.63),votes=[];
 for(const at of [0,Math.floor((frames.length-width)/2),frames.length-width]){
  const f=frames.slice(at,at+width),info=measures(f);if(info.why)continue;
  const v=pitchVotes(f);if(!v)continue;const item=ranked(info,v);
  votes.push(item.out[0].id);
 }
 if(votes.length<2)return r;
 const support=votes.filter(x=>x===r.out[0].id).length;
 return {...r,votes,support,weak:r.weak||support<2,conflict:support<2};
}
function shortSections8(frames,r){
 if(r.sections||frames.length*hop<17||frames.length*hop>=30||!r.out)return r;
 const mid=frames.length>>1;
 let cut=mid,top=-Infinity;
 for(let i=mid-51;i<mid+51;i++){
  const n=frames.slice(i-7,i+8).filter(x=>!x).length,score=n-Math.abs(i-mid)*.075;
  if(score>top){cut=i;top=score}
 }
 const sections=[[0,cut],[cut,frames.length]].map(([start,end])=>{
  const f=frames.slice(start,end);return {start,end,result:detectPitch(f,false)};
 });
 const mixed=sections.every(x=>x.result.out&&!x.result.weak)&&sections[0].result.out[0].id!==sections[1].result.out[0].id;
 return {...r,sections,mixed,weak:r.weak||mixed};
}
function nearest8(vec,examples){
 if(!vec)return [];
 const byGroup=new Map();
 for(const x of examples){
  const p=kernelParts(vec,x.vec),score=.35*p[0]+.2*p[2]+.15*p[7]+.3*(p[4]+p[5]+p[6])/3;
  if(!Number.isFinite(score))continue;
  const group=byGroup.get(x.m)||[];group.push(score);byGroup.set(x.m,group);
 }
 return [...byGroup].map(([m,scores])=>{
  scores.sort((a,b)=>b-a);return {m,n:scores.length,score:scores.length>1?scores[0]*.65+scores[1]*.35:scores[0]};
 }).sort((a,b)=>b.score-a.score);
}
function validExample8(x){
 return Number.isInteger(x?.m)&&x.m>=0&&x.m<s6List.length&&Array.isArray(x.vec)&&x.vec.length===384&&x.vec.every(n=>Number.isInteger(n)&&n>=0&&n<=255)&&Number.isSafeInteger(x.at)&&x.at>0;
}
function mergeShelf8(data,o){
 if(!o)return;
 const a=data.shelf8,b=o.shelf8,valid=k=>typeof k==='string'&&/^[0-4]-([1-9]|[1-9]\d|10\d|11[0-4])$/.test(k);
 if(b){
  if(Array.isArray(b.favs))a.favs=[...new Set(a.favs.concat(b.favs.filter(valid)))];
  if(!a.last&&valid(b.last))a.last=b.last;
  for(const [k,v] of Object.entries(b.pos||{}))if(valid(k)&&Number.isFinite(v)&&v>=0&&!(k in a.pos))a.pos[k]=v;
 }
 if(Array.isArray(o.examples8)){
  const all=new Map();
  for(const x of [...o.examples8.filter(validExample8),...data.examples8])all.set(x.vec.join(','),x);
  data.examples8=[...all.values()].sort((x,y)=>x.at-y.at).slice(-120);
 }
}

function rankScales6(choices,root){
 const candidates=[];
 for(const l of s6List){
  if(l.id==='panjgah')continue;
  const targets=l.notes.filter(d=>d<1200);
  const distances=choices.map(c=>Math.min(...targets.map(d=>Math.abs(wrap(c-root-d)))));
  const hit=distances.filter(x=>x<42).length;
  const avg=distances.reduce((a,b)=>a+Math.min(120,b),0)/choices.length;
  if(hit<5||hit<choices.length*.8||avg>34)continue;
  candidates.push({l,hit,avg});
 }
 return candidates.sort((a,b)=>b.hit-a.hit||a.avg-b.avg);
}
function expanded6(r,frames){
 const out=$('expanded6'),info=$('fixture6'),buttons=$('scaleCandidates6');
 out.hidden=false;buttons.replaceChildren();
 const choices=measures(frames).choices;
 if(choices.length<5){info.textContent='نحتاج إلى خمس درجات مميّزة على الأقل لمقارنة السلالم الموسّعة. جرّب جملة فيها صعود وعودة إلى القرار.';return}
 const user=$('rootChoice').value;
 const cad=tones(frames).slice(-1)[0]?.c;
 const root=user?+user:Number.isFinite(r?.root)?r.root:choices.reduce((a,b)=>Math.abs(wrap(a-cad))<Math.abs(wrap(b-cad))?a:b);
 const ranks=rankScales6(choices,root);
 const near=ranks.filter(q=>q.hit===ranks[0].hit&&q.avg<=ranks[0].avg+6);
 const text=(user?'قرارك المختار':Number.isFinite(r?.root)?'القرار المقدّر':'قرار مفترض من آخر نغمة مستقرة')+' نحو '+Math.round(asHz(root))+' هرتز. ';
 const notes=choices.map(c=>Math.round(asHz(c))).join('، ');
 const different=r?.out&&near.length&&!near.some(q=>q.l.id===lessons[r.out[0].id]?.ref);
 info.textContent=(different?'اختلفت نتيجة الفواصل عن ترجيح النموذج. راجع القرار والقفلة قبل اعتماد أيّ منهما. ':'')+text+(near.length?'توافقت '+near[0].hit+' من '+choices.length+' درجات مع السلم الأقرب. اضغط الاسم لتجربته.':'لم أجد تقاربًا كافيًا مع السلالم بهذا القرار.')+' التردّدات المرصودة بالهرتز — '+notes+'.';
 for(const q of near.slice(0,5)){
  const b=document.createElement('button');b.className='mini5';
  b.textContent=q.l.name+(q.l.id==='rast'?' · مشترك مع البنجكاه':'');b.onclick=()=>ladder6.open(s6List.indexOf(q.l));buttons.append(b);if(q.l.id==='rast'){const p=document.createElement('button');p.className='mini5';p.textContent='قارن بقفلة البنجكاه العراقي';p.onclick=()=>{ladder6.open(9);$('drill6').value='phrase';ladder6.reset()};buttons.append(p)}
 }
}
function showPan6(){
 const opened=$('panelPan6');opened.hidden=!opened.hidden;
}
$('panInfo6').onclick=showPan6;
$('shortcut6').onclick=()=>switchTo('ladder');

