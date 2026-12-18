'use strict';
function direction6(delta,tol=46){
 const a=Math.abs(delta);
 return a<=tol?'✓ ممتاز، اثبت':(delta<0?'↑ اصعد':'↓ انزل')+(a<105?' قليلًا':a<240?' أكثر':' تدريجيًا');
}
function tracker6(points,{fixed=false,speed=1,shift=null}={}){
 const first=points[0],end=points.at(-1);
 const v={points,history:[],t:0,offset:shift,locked:false,delta:null};
 let head=0,started=false,quiet=0,lastT=0,pace=1,calibrated=shift!=null,n=0;
 const samples=[],buffer=[],recent=[];
 function closest(t){
  let lo=0,hi=points.length-1;
  while(hi-lo>1){let mid=(lo+hi)>>1;if(points[mid].t<t)lo=mid;else hi=mid}
  return Math.abs(points[lo].t-t)<Math.abs(points[hi].t-t)?points[lo]:points[hi];
 }
 // Look back over recent voiced frames and prefer a smooth time mapping.
 // An octave/tonic offset may change only while the first phrase is being calibrated.
 function fit(t,expected,resuming){
  const radius=resuming?.44:calibrated?.23:.35;
  let best=Infinity,where=expected,offset=v.offset,rate=pace;
  const scales=[1,pace,clip(pace-.17,.55,1.55),clip(pace+.17,.55,1.55)];
  for(const f of fixed?[speed]:scales){
   for(let j=fixed?0:-Math.floor(radius/hop);j<=(fixed?0:Math.floor(radius/hop));j++){
    const pos=expected+j*hop;if(!fixed&&(pos<head-.16||pos>end.t+.2))continue;
    const ds=[];let gaps=0;
    for(const s of samples){
     const time=pos-(t-s.t)*f;
     const p=closest(time);
     if(Math.abs(p.t-time)>.047){gaps++;continue}
     ds.push(s.c-p.c);
    }
    if(ds.length<Math.min(3,samples.length))continue;
    const off=calibrated?v.offset:middleNumber(ds);
    let cost=0;
    for(let k=0;k<ds.length;k++)cost+=Math.min(Math.abs(ds[k]-off),165);
    cost=(cost+gaps*112)/samples.length;
    cost+=Math.abs(pos-expected)*(resuming?53:137)+Math.abs(f-pace)*17+Math.abs(f-1)*4;
    if(!calibrated&&v.offset!==null)cost+=Math.min(150,Math.abs(v.offset-off))*.045;
    if(cost<best){best=cost;where=pos;offset=off;rate=f}
   }
  }
  if(!calibrated&&offset!==null){
   v.offset=offset;
   if(n>=26||(n>=14&&best<9))calibrated=true;
  }
  if(fixed)return expected;
  pace=clip(pace*.8+rate*.2,.57,1.5);
  return expected+clip((where-expected)*.75,resuming?-.38:-.05,resuming?.44:.13);
 }
 v.push=(pitch,elapsed)=>{
  const dt=clip(elapsed-lastT,0,.085);lastT=elapsed;
  if(!first)return;
  if(fixed)head=elapsed*speed;
  if(!Number.isFinite(pitch)){
   quiet+=dt;
   v.delta=null;v.locked=false;if(quiet>.095){recent.length=0;buffer.length=0}
   v.t=head;return;
  }
  n++;buffer.push(pitch);if(buffer.length>3)buffer.shift();
  const c=middleNumber(buffer),t=elapsed-(buffer.length-1)*hop*.5;if(fixed)head=Math.max(head-dt*speed,t*speed);
  const resume=quiet>.12;
  if(resume&&started){samples.length=0;pace=.8*pace+.2}
  samples.push({t,c});if(samples.length>20)samples.shift();
  let expected=head;
  if(!started){if(!fixed)expected=first.t;started=true}
  else if(!fixed){
   expected=head+dt*pace;
   if(quiet>0){
    const next=points.find(p=>p.t>head+.012),at=head+(dt+quiet)*pace;
    if(next&&next.t-head>.07)expected=next.t;
    else if(!resume&&Math.abs(closest(at).t-at)<.047)expected=at;
    else if(resume){
     const onset=points.find((p,i)=>i&&p.t-head>0&&p.t-head<quiet+1.5&&points[i-1].t-head<.3&&p.t-points[i-1].t>.10);
     if(onset)expected=onset.t;
    }
   }else if(closest(expected).t<expected-.095){
    const next=points.find(p=>p.t>expected);
    if(next)expected=next.t;
   }
  }
  if(samples.length>=3&&(!fixed||!calibrated))expected=fit(t,expected,resume);
  head=fixed?expected:Math.min(end.t+.24,Math.max(head+dt*.12,expected));
  quiet=0;v.t=head;const q=closest(head);
  if(Math.abs(q.t-head)>.09||head>end.t+.08){recent.length=0;v.delta=null;v.locked=false;return}
  if(v.offset===null)v.offset=c-q.c;
  const delta=c-q.c-v.offset;
  recent.push(delta);if(recent.length>4)recent.shift();
  v.locked=(shift!==null||calibrated)&&recent.length>=3&&Math.max(...recent)-Math.min(...recent)<210;
  v.delta=v.locked?middleNumber(recent):null;
  v.history.push({t:head,c:c-v.offset,raw:c,delta:v.delta,at:elapsed});
 };
 return v;
}

function motion6(line,t){
 const between=(a,b)=>line.filter(p=>p.t>=a&&p.t<=b);
 const seg=between(t-.66,t+.14),before=between(t-.66,t-.36),after=between(t-.12,t+.14);
 if(before.length<3||after.length<3||seg.some((p,k)=>k&&(p.t-seg[k-1].t>.16||p.u-seg[k-1].u>.22)))return '';
 const diff=key=>middleNumber(after.map(p=>p[key]))-middleNumber(before.map(p=>p[key]));
 const r=diff('ref'),m=diff('mine');
 if(Math.abs(r)<95||Math.max(Math.abs(r),Math.abs(m))>580)return '';
 const a=r>0?'صعد القارئ':'هبط القارئ';
 if(Math.abs(m)<45)return a+' وبقيت نغمتك قريبة من بدايتها. ';
 if(Math.sign(m)!==Math.sign(r))return a+(m>0?' بينما صعدتَ هنا. ':' بينما هبطتَ هنا. ');
 if(Math.abs(m-r)<75)return '';
 return a+(r>0?'، وصعدتَ':'، وهبطتَ')+(Math.abs(m)>Math.abs(r)?' أكثر منه. ':' أقلّ منه. ');
}
function meter6(rate,consume){
 const test=makePitch(rate,.0016),stride=Math.round(rate*hop),data=new Float32Array(test.size);
 let n=0,total=0;
 return x=>{
  let i=0;
  while(i<x.length){
   const count=Math.min(data.length-n,x.length-i);data.set(x.subarray(i,i+count),n);i+=count;n+=count;total+=count;
   if(n===data.length){
    const p=test.read(data,0);consume(p&&p.quality>.76?p:null,(total-data.length/2)/rate);
    data.copyWithin(0,stride);n-=stride;
   }
  }
 };
}


