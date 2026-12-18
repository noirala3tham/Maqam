'use strict';
function middleNumber(arr){
 if(!arr.length)return 0;
 const s=arr.slice().sort((a,b)=>a-b),k=s.length>>1;
 return (s[k]+s[(s.length-1)>>1])/2;
}
function contour5(frames){
 const points=[],values=frames.filter(Boolean).map(p=>p.rms);
 const gate=Math.max(.0012,middleNumber(values)*.073);
 for(let i=0;i<frames.length;i++){
  const p=frames[i];if(!p||p.rms<gate||p.quality<.77)continue;
  const group=frames.slice(Math.max(0,i-2),i+3).filter(q=>q&&q.rms>=gate&&q.quality>=.77);
  if(group.length<3)continue;
  const center=middleNumber(group.map(q=>q.cents));
  if(Math.abs(p.cents-center)>146)continue;
  points.push({t:i*hop+.026,c:center,v:Math.log(p.rms/gate)});
 }
 const median=middleNumber(points.map(a=>a.c));
 return points.filter(p=>Math.abs(p.c-median)<1250);
}
function compare5(fa,fb){
 const A=contour5(fa),B=contour5(fb);
 const fail=(reason)=>({reason});
 if(A.length<25||B.length<25)return fail((A.length<25?'تلاوة القارئ':'محاولتك')+' لا تحتوي على نغمات واضحة كافية. جرّب جملة أطول بصوت منفرد.');
 const span=x=>x.at(-1).t-x[0].t;
 const da=span(A),db=span(B),ratio=db/da;
 if(Math.min(da,db)<.95||ratio<.48||ratio>2.05||A.length/B.length<.34||A.length/B.length>2.95)return fail('اختلف طول التسجيلين كثيرًا. ردّد نفس الجملة دون زيادة، وابدأ من أوّلها.');
 if(Math.min(A.length*hop/da,B.length*hop/db)<.22)return fail('تخلّلت الصوت فترات طويلة غير واضحة. اختر جملة أقصر وحاول من مكان هادئ.');
 const width=q=>{const s=q.map(p=>p.c).sort((x,y)=>x-y);return quantile(s,.92)-quantile(s,.08)};
 if(width(A)<65)return fail('النغمة المرجعية شبه ثابتة. اختر جملة فيها صعود وهبوط أوضح.');
 const N=Math.min(680,A.length,B.length);
 function sample(q){
  const lo=q[0].t,d=span(q),energy=middleNumber(q.map(p=>p.v));
  const s=Array.from({length:N},(_,i)=>{
   const k=Math.round(i*(q.length-1)/(N-1)),p=q[k];
   return {c:p.c,t:p.t,r:(p.t-lo)/d,e:clip(p.v-energy,-1.7,1.7)};
  });
  const dx=Math.max(1,Math.round(.09*N/d));
  s.forEach((p,i)=>p.s=clip(s[Math.min(N-1,i+dx)].c-s[Math.max(0,i-dx)].c,-250,250));
  return s;
 }
 const a=sample(A),b=sample(B);
 // A monotone, band-limited match. Steps preserve order and bound local time stretching.
 const radius=Math.max(4,Math.min(64,Math.round(N*.16)));
 const cost=new Float64Array(N*N),trace=new Uint8Array(N*N);
 function align(shift){
  cost.fill(Infinity);
  const metric=(x,y)=>Math.min(350,Math.abs(x.c+shift-y.c))+.15*Math.abs(x.s-y.s)+Math.abs(x.r-y.r)*760+Math.abs(x.e-y.e)*11;
  for(let i=0;i<N;i++){
   for(let j=Math.max(0,i-radius);j<=Math.min(N-1,i+radius);j++){
    const k=i*N+j,w=metric(a[i],b[j]);
    if(!i||!j){if(!i&&!j)cost[0]=w;continue}
    let v=cost[k-N-1],which=1;
    if(j>1){
     const alt=cost[k-N-2]+.5*(metric(a[i],b[j-1])+w)*.5+21;
     if(alt<v){v=alt;which=2}
    }
    if(i>1){
     const alt=cost[k-2*N-1]+.5*(metric(a[i-1],b[j])+w)*.5+21;
     if(alt<v){v=alt;which=3}
    }
    cost[k]=w+v;trace[k]=which;
   }
  }
  const path=[];
  let i=N-1,j=N-1;
  while(i>0&&j>0){
   path.push([i,j]);const step=trace[i*N+j];
   if(step===2)path.push([i,j-1]);if(step===3)path.push([i-1,j]);
   i-=step===3?2:1;j-=step===2?2:1;
  }
  path.push([0,0]);return path.reverse();
 }
 let shift=middleNumber(a.map((p,i)=>b[i].c-p.c));
 let pairs=align(shift);
 shift=middleNumber(pairs.map(([x,y])=>b[y].c-a[x].c));
 pairs=align(shift);shift=middleNumber(pairs.map(([x,y])=>b[y].c-a[x].c));
 const line=pairs.map(([x,y])=>({t:a[x].t,u:b[y].t,ref:a[x].c,mine:b[y].c-shift,delta:b[y].c-shift-a[x].c}));
 const error=middleNumber(line.map(p=>Math.abs(p.delta)));
 const timing=middleNumber(pairs.map(([i,j])=>Math.abs(a[i].r-b[j].r)));
 if(error>206||timing>.128)return fail('لم أجد تطابقًا زمنيًا كافيًا. تأكّد أنك كرّرت الكلمات نفسها، وجرّب جملة أقصر.');
 const step=Math.max(.12,da/160);
 let focus=null;
 for(let t=A[0].t;t<A.at(-1).t-.3;t+=step){
  const group=line.filter(p=>p.t>=t&&p.t<=t+.6);
  if(group.length<Math.max(4,N/da*.22)||group.at(-1).t-group[0].t<.22)continue;
  const diff=middleNumber(group.map(p=>p.delta));
  const agree=group.filter(p=>Math.sign(p.delta)===Math.sign(diff)&&Math.abs(p.delta)>=40).length/group.length;
  const score=Math.min(490,Math.abs(diff))*agree;
  if(agree>.64&&Math.abs(diff)>55&&(!focus||score>focus.score))focus={score,diff,t:(group[0].t+group.at(-1).t)/2};
 }
 const low=Math.min(...line.flatMap(p=>[p.ref,p.mine])),high=Math.max(...line.flatMap(p=>[p.ref,p.mine]));
 return {line,shift,error,da,db,voiced9:(B.length/db)/(A.length/da),focus,low,high,spanA:A.at(-1).t,spanB:B.at(-1).t};
}
function pairTime(line,t,inverse=false){
 const x=inverse?'u':'t',y=inverse?'t':'u';
 const k=line.findIndex(p=>p[x]>=t);
 if(k<0)return line.at(-1)[y]+t-line.at(-1)[x];
 if(!k)return line[0][y]+t-line[0][x];
 const a=line[k-1],b=line[k];return a[y]+(b[y]-a[y])*(t-a[x])/Math.max(.00001,b[x]-a[x]);
}
function split5(data,rate){
 const n=Math.max(1,Math.round(rate*.04)),len=data.length/rate;
 const energy=[];
 for(let j=0;j<data.length;j+=n){
  let e=0;
  for(let k=j;k<Math.min(j+n,data.length);k+=4)e+=data[k]**2;
  energy.push(Math.sqrt(4*e/n));
 }
 const top=quantile(energy.slice().sort((a,b)=>a-b),.9)||.001;
 const gates=[];
 for(let j=0;j<energy.length;){
  if(energy[j]>top*.105){j++;continue}
  let k=j+1;while(k<energy.length&&energy[k]<=top*.105)k++;
  if(k-j>=7)gates.push({at:(j+k)*.02,gap:(k-j)*.04});j=k;
 }
 const parts=[];let t=0;
 while(len-t>15){
  const nearby=gates.filter(p=>p.at>=t+4&&p.at<=t+15&&p.at<=len-2.0);
  const merit=p=>Math.abs(p.at-t-9.5)-Math.min(2,p.gap)*2;
  const end=nearby.length?nearby.sort((a,b)=>merit(a)-merit(b))[0].at:t+10;
  parts.push([t,end]);t=end;
 }
 parts.push([t,len]);return parts;
}
function wav5(data,rate){
 const bytes=new ArrayBuffer(44+2*data.length),v=new DataView(bytes);
 function ascii(i,s){for(let j=0;j<s.length;j++)v.setUint8(i+j,s.charCodeAt(j))}
 const u32=(k,a)=>v.setUint32(k,a,true),u16=(k,a)=>v.setUint16(k,a,true);
 ascii(0,'RIFF');u32(4,bytes.byteLength-8);ascii(8,'WAVEfmt ');u32(16,16);u16(20,1);u16(22,1);u32(24,rate);u32(28,rate*2);u16(32,2);u16(34,16);ascii(36,'data');u32(40,data.length*2);
 for(let i=0;i<data.length;i++)v.setInt16(44+2*i,Math.round(32767*clip(data[i],-1,1)),true);
 return new Blob([bytes],{type:'audio/wav'});
}

// All exercises live in this browser. Only explicitly requested recitations are fetched.
