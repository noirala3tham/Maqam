'use strict';
const s6List=[
 ['البياتي','bayati','0 150 300 500 700 800 1000 1200',3,'بياتي ثم نهاوند على الرابعة. ثبّت الثانية بين نصف الطن والطن، وارجع إلى القرار عبرها.'],
 ['الحجاز','hijaz','0 100 400 500 700 800 1000 1200',3,'حجاز ثم نهاوند على الرابعة. اسمع أولًا اقتراب الثانية من القرار ثم اتّساع المسافة إلى الثالثة.'],
 ['الراست','rast','0 200 350 500 700 900 1050 1200',4,'راست ثم راست أعلى من الخامسة. قارن الثالثة والسابعة بنظيرتيهما في العجم. توجد صيغ أخرى عند النزول.'],
 ['الصبا','saba','0 150 300 400 700 800 1000 1100',2,'صبا يتداخل معه حجاز من الثالثة ثم عجم عند السادسة. في هذا التصوير تنخفض الثامنة عن جواب القرار بنصف طن. ركّز على الرابعة.'],
 ['النهاوند','nahawand','0 200 300 500 700 800 1100 1200',4,'نهاوند ثم حجاز على الخامسة. انتبه للقفزة من السادسة إلى السابعة. جرّب أيضًا صيغة الكرد في القائمة.'],
 ['الكرد','kurd','0 100 300 500 700 800 1000 1200',3,'كرد ثم نهاوند من الرابعة. اجعل الثانية أقرب إلى القرار منها إلى الثالثة.'],
 ['العجم','ajam','0 200 400 500 700 900 1100 1200',4,'عجم ثم عجم أعلى. راقب قرب الرابعة من الثالثة ثم قرب الجواب من السابعة.'],
 ['السيكاه','sikah','0 150 350 550 650 850 1050 1200',2,'سيكاه ثم نهاوند من الثالثة وراست من السادسة. انطلق من نغمة القرار نفسها وارجع إليها عبر الثانية.'],
 ['النكريز','nikriz','0 200 300 600 700 900 1000 1200',4,'نكريز ثم نهاوند من الخامسة. القفزة بين الثالثة والرابعة أكبر من نظيرتها في النهاوند.'],
 ['البنجكاه العراقي','panjgah','0 200 350 500 700 900 1050 1200',4,'هذا تمرين على الهيكل المشترك مع الراست. جرّب البدء بالنوى، أي الخامسة، ثم العودة إلى القرار. هذا وحده لا يثبت البنجكاه، فالسير وأسلوب الأداء العراقي مهمّان.'],
 ['بياتي شوري','bayati_shuri','0 150 300 500 600 900 1000 1200',3,'بياتي ثم حجاز من الرابعة. تدرّب على قرب الخامسة من الرابعة ثم المسافة الواسعة إلى السادسة.'],
 ['حجازكار','hijazkar','0 100 400 500 700 800 1100 1200',3,'ابدأ بحجاز ثم اسمع نكريز على الرابعة. قارن السادسة والسابعة بالحجاز.'],
 ['زنجران','zanjaran','0 100 400 500 700 900 1000 1200',3,'بعد الحجاز جرّب عجمًا من الرابعة، وانتبه لارتفاع السادسة مقارنة بصيغة الحجاز الأساسية هنا.'],
 ['سوزناك','suznak','0 200 350 500 700 800 1100 1200',4,'راست ثم حجاز على الخامسة. قارن النصف الأعلى بسلم الراست.'],
 ['نيروز','nairuz','0 200 350 500 700 850 1000 1200',4,'راست ثم بياتي من الخامسة. ثبّت الخامسة، ثم اصعد خطوتين من ثلاثة أرباع الطن.'],
 ['ماهور','mahur','0 200 350 500 700 900 1100 1200',4,'راست ثم عجم أعلى من الخامسة. راقب السابعة القريبة من الجواب.'],
 ['الهزام','huzam','0 150 350 450 750 850 1050 1200',2,'سيكاه يتلوه حجاز من الثالثة. اقترب من الرابعة ثم اقفز إلى الخامسة.'],
 ['عراق','iraq','0 150 350 500 650 850 1050 1200',2,'سيكاه ثم بياتي من الثالثة. انتبه إلى الخطوتين المتساويتين بعد الثالثة.'],
 ['شوق أفزا','shawq_afza','0 200 400 500 700 800 1100 1200',4,'عجم ثم حجاز من الخامسة. جرّب الدرجات العليا وحدها قبل القفلة.'],
 ['نو أثر','nawa_athar','0 200 300 600 700 800 1100 1200',4,'ابدأ بنكريز ثم قارن النصف الأعلى بحجازكار. راقب القفزتين إلى الرابعة والسابعة.'],
 ['نهاوند مرصّع','nahawand_murassaa','0 200 300 500 600 900 1000 1200',3,'النهاوند وحجاز الرابعة متداخلان. تدرّب على الخامسة المنخفضة بالنسبة إلى النهاوند.'],
 ['عشّاق مصري','ushaq_masri','0 200 300 500 700 850 1000 1200',4,'بعد نهاوند البداية، تدرّب على بياتي الخامسة.'],
 ['اللامي','lami','0 100 300 500 600 800 1000 1200',3,'لامي ثم كرد من الرابعة. استمع لقرب الثانية من القرار والخامسة من الرابعة.'],
 ['صبا زمزم','saba_zamzam','0 100 300 400 700 800 1000 1100',2,'تختلف الثانية عن الصبا، وتسمع حجازًا بدءًا من الثالثة. الثامنة منخفضة في هذا التصوير.'],
 ['نهاوند · كرد الخامسة','nahawand','0 200 300 500 700 800 1000 1200',4,'بدّل جنس الحجاز على الخامسة بالكرد. استمع للسابعة المنخفضة مقارنة بصيغة الحجاز.'],
 ['راست · نهاوند الخامسة','rast','0 200 350 500 700 900 1000 1200',4,'صيغة أخرى للراست. لاحظ انخفاض السابعة عند استعمال النهاوند في الجزء العلوي.']
].map(([name,id,row,mark,tip])=>({name,id,notes:row.split(' ').map(Number),mark,tip}));
const amr6='https://www.amar-foundation.org/ar/136-the-iraqi-maqam-5/';
const scaleName6=['القرار','الثانية','الثالثة','الرابعة','الخامسة','السادسة','السابعة','الثامنة'];
const base6=()=>+$('key6').value||147;
const getL6=()=>s6List[+$('modeL6').value]||s6List[0];
function exercise6(l,kind,x=0,y=1){
 const up=[0,1,2,3,4,5,6,7],down=up.slice().reverse();
 const phrase=l.id==='panjgah'?[4,5,4,3,2,1,2,1,0]:[...up.slice(0,l.mark+1),l.mark+1,l.mark,...up.slice(0,l.mark).reverse()];
 const seq=({up,down,both:up.concat(down.slice(1)),pair:[x,y,x,y,x],hold:[x],phrase,quarter:[0,1,2,1,0],exam:up.concat(down.slice(1))})[kind]||up;
 return {seq,notes:kind==='quarter'?[0,50,100]:l.notes};
}
function stepState6(state,p,ms){
 const {notes,seq,pos,tol}=state;
 if(!p||!Number.isFinite(p.cents)){state.buffer=[];state.start=null;return null}
 if(ms-(state.lastMs??ms)>125){state.start=null;state.buffer=[]}state.lastMs=ms;
 const target=state.key+notes[seq[pos]];
 state.buffer.push(p.cents);if(state.buffer.length>4)state.buffer.shift();
 const pitch=middleNumber(state.buffer),diff=pitch-target,ok=Math.abs(diff)<=tol&&Math.abs(p.cents-target)<=tol*1.35;
 if(!ok)state.start=null;
 else if(state.start==null)state.start=ms;
 const progress=ok?clip((ms-state.start)/state.required):0;
 if(state.buffer.length>=3){state.f++;if(!ok){state.misses[seq[pos]]++;if(diff>0)state.high++;else state.low++}}
 const result={target,diff,progress,pitch,ok};
 if(progress>=1){state.pos++;state.buffer=[];state.start=null;result.passed=true;result.done=state.pos===seq.length}
 return result;
}
// Time-weighted diagnostics on aligned voiced frames. No inference about lyrics or tajwid.
function reviewPitch9(m,rate=1){
 if(!m?.line?.length)return null;
 const bins=new Map();
 for(const v of m.line){
  const t=Math.round(v.t*1000);if(!bins.has(t))bins.set(t,[]);
  bins.get(t).push(v);
 }
 const pts=[...bins.values()].map(a=>({...a[0],delta:middleNumber(a.map(p=>p.delta)),mine:middleNumber(a.map(p=>p.mine))}));
 if(pts.length<18||m.da<.9||m.db<.9)return null;
 const near=pts.filter(p=>Math.abs(p.delta)<=70).length/pts.length;
 const duration=m.db*rate/m.da;
 const end=pts.filter(p=>p.t>=pts.at(-1).t-.65);
 const tail=end.length>=5&&end.at(-1).t-end[0].t>=.22?middleNumber(end.map(p=>Math.abs(p.delta))):null;
 const bins2={up:[],down:[],steady:[]};let last=-1;
 for(let j=0;j<pts.length;j++){
  const p=pts[j];if(p.t<last+.25)continue;
  const part=pts.slice(j).filter(v=>v.t-p.t<=.42);if(part.length<6||part.at(-1).t-p.t<.26)continue;
  if(part.some((v,i)=>i&&(v.t-part[i-1].t>.13||v.u-part[i-1].u>.16)))continue;
  const med=(s,k)=>middleNumber(s.map(v=>v[k]));
  const motion=k=>med(part.slice(-3),k)-med(part.slice(0,3),k);
  const a=motion('ref'),b=motion('mine');if(Math.abs(a)>440)continue;
  if(Math.abs(a)>=75)bins2[a>0?'up':'down'].push(Math.sign(b)===Math.sign(a)&&Math.abs(a-b)<=75);
  else if(Math.abs(a)<32&&Math.max(...part.map(v=>v.ref))-Math.min(...part.map(v=>v.ref))<=65){
   const values=part.map(v=>v.mine).sort((a,b)=>a-b);bins2.steady.push(quantile(values,.9)-quantile(values,.1)<=65);
  }else continue;
  last=p.t;
 }
 const score=a=>a.length<2?null:Math.round(100*a.filter(Boolean).length/a.length);
 const ratio=Math.round(near*100),timing=Math.round(100*(duration-1)),ending=tail==null?null:Math.round(tail);
 const passes=(m.voiced9??1)>=.7&&(m.voiced9??1)<=1.43&&near>=.70&&duration>=.75&&duration<=1.25&&tail!=null&&tail<=90&&m.error<=55;
 return {ratio,timing,ending,up:score(bins2.up),down:score(bins2.down),steady:score(bins2.steady),passes,n:pts.length,samples:[bins2.up.length,bins2.down.length,bins2.steady.length]};
}
function moveLesson9(prior,step,result){
 const d={...prior},key=1<<step;
 if(step<2||result&&(step<5||result.passes))d.bits|=key;
 if(result){d.tries++;d.last=result.ratio;if(step===5&&result.passes)d.best=Math.max(d.best||0,result.ratio)}
 if((d.bits&63)===63)d.done=true;
 d.step=step>=2&&step<=5&&!result?step:step===5&&result?6:(d.bits&key)?Math.min(step+1,7):step;
 if(d.done&&step===6)d.step=7;
 return d;
}
function degreePlan9(a,b){
 const common=a.notes.map((v,j)=>({n:v,i:j,k:b.notes.indexOf(v)})).filter(x=>x.k>=0&&x.k<7&&x.i<7);
 const anchor=common.find(x=>x.n===500)||common.find(x=>x.n===700)||common.at(-1);
 const height=Math.max(3,anchor.i,anchor.k);
 const first=a.notes.slice(0,height+1),second=b.notes.slice(0,height+1);
 const back=first.slice(anchor.i,-1).reverse(),after=second.slice(anchor.k+1);
 return {anchor,common,first:first.concat(back),second:after.concat(second.slice(0,-1).reverse()),same:a.notes.every((v,i)=>v===b.notes[i])};
}
function summary9(entries){
 const s=entries.slice(-80),scale=s.filter(x=>x.type==='scale'&&x.total>=4),proven=scale.filter(x=>x.n===x.total);
 const marks=Array.from({length:26},(_,i)=>({i,n:proven.filter(x=>x.m===i).length,all:scale.filter(x=>x.m===i).length})).filter(x=>x.all>0).sort((a,b)=>b.n-a.n||b.all-a.all);
 const stable=s.filter(x=>x.info9&&Number.isFinite(x.info9.steady));
 return {marks,steady:stable.length?Math.round(middleNumber(stable.map(x=>x.info9.steady))):null};
}

