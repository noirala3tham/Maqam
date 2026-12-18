'use strict';
function melody7(points,len,sr,shift=0){
 const data=new Float32Array(Math.round(len*sr));
 let phase=0;
 for(let a=0;a<points.length;){
  let b=a;
  while(b+1<points.length&&points[b+1].t-points[b].t<.109&&Math.abs(points[b+1].c-points[b].c)<480)b++;
  if(b>a){
   let j=a;
   const first=points[a].t,last=points[b].t;
   for(let i=Math.max(0,Math.ceil(first*sr));i<Math.min(data.length,last*sr);i++){
    const t=i/sr;
    while(j+1<b&&points[j+1].t<t)j++;
    const p=points[j],q=points[j+1],c=p.c+(q.c-p.c)*(t-p.t)/(q.t-p.t);
    phase=(phase+2*Math.PI*asHz(c+shift)/sr)%(2*Math.PI);
    const env=Math.min(1,(t-first)/.022,(last-t)/.038);
    data[i]=.32*env*(Math.sin(phase)+.21*Math.sin(phase*2)+.055*Math.sin(phase*3));
   }
  }a=b+1;
 }
 return data;
}
function sample7(sr){
 const nodes=[[.08,0],[.59,0],[1.46,340],[1.95,340],[2.5,550],[2.8,550],[3.4,230],[3.64,230],[3.81,375],[4.01,208],[4.19,350],[4.41,190],[4.84,190],[4.98,null],[5.25,330],[5.63,330],[6.65,0],[7.38,0]],pts=[];
 for(let j=1;j<nodes.length;j++){
  const [a,x]=nodes[j-1],[b,y]=nodes[j];if(x===null||y===null)continue;
  for(let t=a;t<b-.0001;t+=.02)pts.push({t,c:5100+x+(y-x)*(.5-.5*Math.cos(Math.PI*(t-a)/(b-a)))});
 }
 return melody7(pts,7.5,sr);
}
const labels7={up:'↗ صعود',down:'↘ هبوط',hold:'ثبات',turn:'تموّج',rest:'فاصل صوتي',end:'نهاية الجملة'};
function gestures7(pts,len){
 const out=[];
 function add(type,a,b,delta=0){out.push({type,a:Math.max(0,a),b:Math.min(len,b),delta:Math.round(delta)})}
 for(let i=0;i<pts.length;){
  let j=i;while(j+1<pts.length&&pts[j+1].t-pts[j].t<.15)j++;
  const run=pts.slice(i,j+1);
  if(i&&pts[i].t-pts[i-1].t>.31)add('rest',pts[i-1].t,pts[i].t);
  const sm=run.map((p,k)=>({t:p.t,c:middleNumber(run.slice(Math.max(0,k-2),k+3).map(r=>r.c))}));
  let k=0;
  while(k<sm.length-4){
   let z=k;while(z+1<sm.length&&sm[z+1].t-sm[k].t<=.66)z++;
   let w=sm.slice(k,z+1),s=w.map(p=>p.c),turns=0,d=0,anchor=s[0];
   for(const c of s){
    if(Math.abs(c-anchor)>60&&Math.sign(c-anchor)!==d){if(d)turns++;d=Math.sign(c-anchor)}
    if(d*(c-anchor)>0)anchor=c;
   }
   if(turns>=2){add('turn',w[0].t,w.at(-1).t);k=z;continue}
   z=k;while(z+1<sm.length&&sm[z+1].t-sm[k].t<=.31)z++;
   const a=sm[k].t,b=sm[z].t,delta=sm[z].c-sm[k].c;
   const type=delta>52?'up':delta< -52?'down':'hold',prev=out.at(-1);
   if(prev&&prev.type===type&&Math.abs(prev.b-a)<.02&&prev.b-prev.a<2){prev.b=b;prev.delta+=Math.round(delta)}
   else if(z>k+2)add(type,a,b,delta);
   k=Math.max(k+1,z);
  }
  i=j+1;
 }
 const last=pts.at(-1)?.t;
 if(last>.7)add('end',Math.max(0,last-1.5),last);
 return out.filter(p=>p.type!=='hold'||p.b-p.a>=.38&&Math.abs(p.delta)<65);
}
function tasks7(l,kind,x,y,seed,other){
 if(kind==='random'){
  const seq=[0];for(let i=1;i<8;i++){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   const options=[0,1,2,3,4,5,6,7].filter(j=>j!==seq.at(-1)&&Math.abs(j-seq.at(-1))<=3);
   seq.push(options[seed%options.length]);
  }
  if(seq.at(-1)!==0)seq.push(0);
  return {seq,notes:l.notes};
 }
 if(kind==='turn')return {seq:[0,1,2,3,2,3,2,1,0],notes:l.notes};
 if(kind==='end')return {seq:[4,3,2,1,2,1,0],notes:l.notes};
 if(kind==='cross'){
  const notes=[...new Set([...l.notes.slice(0,4),...other.notes.slice(0,4)])].sort((a,b)=>a-b);
  return {seq:[...l.notes.slice(0,4),...l.notes.slice(0,3).reverse(),...other.notes.slice(1,4),...other.notes.slice(0,3).reverse()].map(n=>notes.indexOf(n)),notes};
 }
 return exercise6(l,kind,x,y);
}

