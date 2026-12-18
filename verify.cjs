const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const folder=__dirname+'/',read=name=>fs.readFileSync(folder+name,'utf8');
const html=read('index.html'),scripts=[...html.matchAll(/<script src="\.\/(.*?\.js)"/g)].map(x=>x[1]);
const bundle=scripts.map(read).join('\n');
new Function(bundle);
const part=(a,b)=>bundle.slice(bundle.indexOf(a),bundle.indexOf(b,bundle.indexOf(a)+1));
const e=Function(read('audio-engine.js')+'\n'+read('comparison.js')+'\n'+read('melody.js')+'\n'+read('tracker.js')+'\n'+read('scales.js')+'\n'+part('const asHz=', 'function foldHz')+'\nreturn {sample7,melody7,gestures7,contour5,fileFrames,stepState6,s6List,tasks7,tracker6,compare5}')();
const rate=16000,pcm=e.sample7(rate),frames=e.fileFrames(pcm,rate),points=e.contour5(frames);
const gestures=e.gestures7(points,7.5);
for(const g of ['up','down','hold','turn','rest','end'])assert(gestures.some(p=>p.type===g),g);
for(const shift of [-250,0,350]){
 const out=e.melody7(points,7.5,rate,shift);
 assert(out.length===pcm.length&&out.every(x=>Number.isFinite(x)&&Math.abs(x)<1));
 assert(out.slice(5*rate,5.18*rate).every(x=>!x));
 const b=e.fileFrames(out,rate),cmp=e.compare5(frames,b);
 console.log('transposition',shift,cmp.shift.toFixed(2),'residual',cmp.error.toFixed(2));assert(Math.abs(Math.abs(cmp.shift)-Math.abs(shift))<8&&cmp.error<15);
}
let runs=0;
for(const [i,m] of e.s6List.entries())for(const mode of ['up','down','both','pair','hold','quarter','phrase','exam','turn','random','end','cross']){
 const d=e.tasks7(m,mode,0,1,9314,e.s6List[(i+1)%e.s6List.length]);
 const v={...d,pos:0,key:5200,f:0,misses:Array(8).fill(0),buffer:[],tol:18,required:485,low:0,high:0};
 let t=0;
 for(const [ix,k] of d.seq.entries()){
  const cents=v.key+d.notes[k];assert(Number.isFinite(cents)&&k>=0&&k<8);
  for(let j=0;j<16;j++)assert(!e.stepState6(v,{cents:cents-50},t+=36).passed);
  for(let j=0;j<21&&v.pos===ix;j++)e.stepState6(v,{cents},t+=36);
  assert.equal(v.pos,ix+1);
 }
 runs++;
}
console.log('scale tests',runs,'gesture types',new Set(gestures.map(p=>p.type)).size);
let v=e.tracker6(points,{shift:0});for(let j=0;j<55;j++)v.push(points[j].c,points[j].t);
let pt=v.t;for(let j=1;j<=25;j++){v.push(null,points[54].t+.032*j);assert.equal(v.t,pt);assert.equal(v.delta,null)}
const hooks={},assets=new Set(),base='https://example.test/maqam/',cached={addAll:async ar=>{for(const f of ar){assert(fs.existsSync(folder+f.slice(base.length)));assets.add(f)}},match:async f=>assets.has(f)?f:null};
vm.runInNewContext(read('service-worker.js'),{URL,self:{registration:{scope:base},location:new URL(base),addEventListener:(n,f)=>hooks[n]=f,clients:{claim(){}}},caches:{open:async()=>cached,keys:async()=>[]}});
(async()=>{
 let result;const run=p=>result=p;
 hooks.install({waitUntil:run});await result;
 for(const name of ['index.html','styles.css','manifest.webmanifest',...scripts])assert(assets.has(base+name));
 hooks.fetch({request:{url:base,mode:'navigate',method:'GET'},respondWith:run});assert.equal(await result,base+'index.html');
 for(const url of [base+'recitation.wav','https://other.test/foo.mp3','blob:'+base+'abc'])hooks.fetch({request:{url,method:'GET'},respondWith:()=>assert.fail()});
 console.log(assets.size,'cached app files; user audio and external requests bypass cache');
})().catch(e=>{console.error(e);process.exitCode=1});


// Independent checks for the coaching log, local references and classifier safeguards.
const core=Function(read('audio-engine.js')+'\n'+read('scales.js')+'\n'+part('function evidence8','function rankScales6')+part('function plan8','async function coach8')+'\nreturn {nearest8,mergeShelf8,plan8,evidence8,shortSections8,descriptor,detectPitch}')();
const now=Date.now(),ref={id:'r',type:'ref'},take={type:'take',parent:'r',a:1,b:7,err:71,at:now};
const out=core.plan8([{type:'scale',at:now,m:9,hadMiss:true,weak:0,drill:'up'}],[ref,take,{...take,at:now-300,a:1.5},{...take,at:now-100,err:90}],now);
assert.equal(out.streak,1);assert.equal(out.weak.weak,0);assert.equal(out.group.length,2);
const vec=Array.from(core.descriptor(frames)),shelf={examples8:[],shelf8:{favs:[],pos:{}}};
const pkg={examples8:[{m:9,at:now,vec},{m:100,at:now,vec}],shelf8:{favs:['0-111','7-666'],pos:{'1-2':35,'4-115':15},last:'1-2'}};
core.mergeShelf8(shelf,pkg);core.mergeShelf8(shelf,pkg);
assert.deepEqual(shelf.shelf8,{favs:['0-111'],pos:{'1-2':35},last:'1-2'});
assert.equal(shelf.examples8.length,1);assert.equal(core.nearest8(vec,shelf.examples8)[0].m,9);
const whole=frames.concat(frames,frames);
const check=core.shortSections8(whole,core.evidence8(whole,core.detectPitch(whole,true)));
assert.equal(check.sections?.length,2);assert.equal(check.votes?.length,3);
assert.equal(core.detectPitch(Array(500).fill(null),true).why,'silent');
const lib=Function(part('const surahs=', 'const R=16000')+'return {surahs,lengths}')();
assert.equal(lib.surahs.length,114);assert.equal(lib.lengths.length,114);assert.equal(lib.lengths.reduce((a,b)=>a+b,0),6236);
console.log('coaching, personal references, restoration, inference, silence and 114-surah index passed');


const v9=Function(read('audio-engine.js')+'\n'+read('comparison.js')+'\n'+read('scales.js')+'\n'+part('function sectionMap9','const recitation9=')+'return {reviewPitch9,moveLesson9,degreePlan9,bindWords9,sectionMap9}')();
const center=e.compare5(frames,frames),pass=v9.reviewPitch9(center);
assert(pass.passes&&pass.ratio===100&&pass.ending===0);
assert.equal(v9.reviewPitch9(e.compare5(frames,Array(frames.length).fill(null))),null);
assert.equal(v9.reviewPitch9({...center,voiced9:.4}).passes,false);
assert.equal(v9.reviewPitch9({...center,db:center.da*1.5}).passes,false);
assert.equal(v9.reviewPitch9({...center,db:center.da/0.7},0.7).timing,0);
const badEnd=v9.reviewPitch9({...center,line:center.line.map(p=>p.t>center.spanA-.73?{...p,delta:145,mine:p.mine+145}:p)});
assert.equal(badEnd.ending,145);assert(!badEnd.passes);
let student={bits:0,step:0,tries:0,done:false};
for(let step=0;step<5;step++){
 student=v9.moveLesson9(student,step,step<2?null:pass);assert.equal(student.step,step+1);assert(!student.done);
}
assert(!v9.moveLesson9(student,5,badEnd).done);
const passed=v9.moveLesson9(student,5,pass);
assert.equal(passed.bits,63);assert(passed.done);assert.equal(v9.moveLesson9(passed,6,null).step,7);
assert(!v9.moveLesson9({bits:0,tries:0},5,pass).done);
for(const mode of e.s6List)for(const next of e.s6List){
 const bridge=v9.degreePlan9(mode,next);assert.equal(bridge.first.at(-1),bridge.anchor.n);assert.equal(bridge.second.at(-1),0);
 assert(bridge.first.every(x=>mode.notes.includes(x)));assert(bridge.second.every(x=>next.notes.includes(x)));
}
const pair9={words:['a','b'],stamps:[[.9,1.7],[8.3,10.63]]};
assert(v9.bindWords9(pair9,13.688)[0].approx);assert.equal(v9.bindWords9(pair9,18),null);assert.equal(v9.bindWords9(pair9,8),null);
assert.equal(v9.sectionMap9(Array(1450).fill(null)).every(x=>x.id===null),true);
assert(v9.sectionMap9(whole).length>=2);
console.log('Guided progress, cadence, silence, duration, word timing limits, tentative changes and '+e.s6List.length**2+' scale pairs passed');
