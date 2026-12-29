'use strict';
// Arabic register names follow the conventional Rast reference. Other pitches retain solfege labels.
const noteNames10=new Map([[0,'راست'],[100,'دو♯'],[200,'دوكاه'],[300,'كرد'],[350,'سيكاه'],[400,'بوسليك'],[500,'جهاركاه'],[600,'فا♯'],[700,'نوى'],[800,'صول♯'],[900,'حسيني'],[1000,'عجم'],[1050,'أوج'],[1100,'ماهور']]);
const tonicNames10=[200,200,0,200,0,200,1000,350,0,0,200,0,0,0,0,0,350,1050,1000,0,0,200,200,200,0,0];
function nameNote10(c){
 const k=Math.round(c/50)*50,oct=Math.floor(k/1200),pc=((k%1200)+1200)%1200;
 let name=pc===0&&oct>0?'كردان':pc===200&&oct>0?'محيّر':noteNames10.get(pc);
 if(!name){const sol=['دو','ري','مي','فا','صول','لا','سي'],natural=[0,200,400,500,700,900,1100];let j=natural.reduce((a,v,i)=>Math.abs(pc-v)<Math.abs(pc-natural[a])?i:a,0);name=sol[j]+(pc-natural[j]===50?' +¼':pc-natural[j]===-50?' −¼':' '+(pc-natural[j])+' سنت')}
 if(oct<0)name+=' قرار';else if(oct>1)name+=' جواب';
 return name;
}
function scaleRows10(mode,base,{lo=-100,hi=1450}={}){
 const m=s6List[mode]||s6List[0],nom=tonicNames10[mode]||0,root=6900+1200*Math.log2(base/440),rows=[];
 for(let o=-2;o<=2;o++)for(const n of m.notes.slice(0,7)){
  const d=n+1200*o;if(d<lo||d>hi)continue;
  rows.push({c:root+d,d,hz:base*2**(d/1200),name:nameNote10(n+nom+o*1200)});
 }
 return rows.sort((a,b)=>a.c-b.c);
}
function grid10(canvas,rows,{low,high,active=null}={}){
 const w=canvas.clientWidth||600,h=canvas.clientHeight||320,ratio=Math.min(2,window.devicePixelRatio||1);
 if(canvas.width!==w*ratio||canvas.height!==h*ratio){canvas.width=w*ratio;canvas.height=h*ratio}
 const g=canvas.getContext('2d');g.setTransform(ratio,0,0,ratio,0,0);
 const dark=document.body.classList.contains('night7'),left=w<450?91:111;
 const lo=low??rows[0].c-90,hi=high??rows.at(-1).c+90,y=c=>14+(h-42)*(hi-c)/(hi-lo);
 g.fillStyle=dark?'#202b29':'#fffdf8';g.fillRect(0,0,w,h);
 g.font='11px "IBM Plex Sans Arabic",Tahoma,Arial';g.textBaseline='middle';
 let prior=-100;
 for(const row of rows.slice().reverse()){
  const Y=y(row.c);if(Y<8||Y>h-25)continue;
  const on=active&&Math.abs(active.c-row.c)<1;
  g.strokeStyle=on?'#526c83':dark?'#64726c':'#d6d8d0';g.lineWidth=on?1.4:.7;
  g.beginPath();g.moveTo(left,Y);g.lineTo(w-9,Y);g.stroke();
  if(Y-prior<24&&!on)continue;prior=Y;
  if(on){g.fillStyle=dark?'#42544c':'#e8e1d4';g.fillRect(0,Y-12,left-4,24)}
  g.direction='rtl';g.textAlign='right';g.fillStyle=on?(dark?'#f7f4eb':'#34423e'):(dark?'#e2e5dc':'#3f4944');g.fillText(row.name,left-8,Y-5);
  g.direction='ltr';g.font='10px "IBM Plex Mono",monospace';g.fillText(row.hz.toFixed(1)+' Hz',left-8,Y+7);
  g.font='11px "IBM Plex Sans Arabic",Tahoma,Arial';
 }
 return {g,w,h,left,y,x:(t,a,b)=>left+(w-left-12)*(t-a)/Math.max(.001,b-a),dark};
}
function trace10(ctx,points,{a=0,b=10,color='#d3bc91',at=null,delta=false}={}){
 const {g,left,w,h,y,x}=ctx;g.save();g.beginPath();g.rect(left,0,w-left,h-24);g.clip();g.lineWidth=2.4;g.lineCap='round';
 let prev=null;
 for(const p of points){
  if(!p||p.t<a||p.t>b){prev=null;continue}
  if(prev&&p.t-prev.t<.2&&Math.abs(p.c-prev.c)<600){
   g.strokeStyle=delta?(p.delta==null?'#999':Math.abs(p.delta)<=46?'#d3bc91':'#d97724'):color;
   g.beginPath();g.moveTo(x(prev.t,a,b),y(prev.c));g.lineTo(x(p.t,a,b),y(p.c));g.stroke();
  }prev=p;
 }
 if(at!=null){g.strokeStyle='#c99a2e';g.lineWidth=1;g.beginPath();g.moveTo(x(at,a,b),0);g.lineTo(x(at,a,b),h-24);g.stroke()}
 g.restore();
}

