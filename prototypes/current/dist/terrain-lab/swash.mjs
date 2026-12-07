import {project} from '../corner/render.mjs';
import {WATER,field,shore,clamp,smooth,mix} from './model.mjs?v=beach-grade';
const frac=x=>x-Math.floor(x);
const hash=i=>frac(Math.sin(i*22.824+8.63)*35731.69);
const sea=(x,z)=>field('coast',x,z);
export function strandX(z){
 let a=shore(z)-1.9,b=shore(z)+.09;
 for(let j=0;j<21;j++){const m=(a+b)*.5;if(sea(m,z)<WATER)a=m;else b=m;}
 return (a+b)*.5;
}
export function pulse(t,along=0,jitter=0){
 const u=frac(t/3.65+along*.045+.074*Math.sin(along*.68)+jitter);
 const offshore=u<.69?mix(-1.34,.31,smooth(u/.69)):mix(.31,-.16,smooth((u-.69)/.31));
 const white=clamp(smooth((u-.30)/.27)*(1-smooth((u-.74)/.24)));
 const wet=smooth((u-.54)/.13)*(1-smooth((u-.85)/.16));
 const back=smooth((u-.70)/.18)*(1-smooth((u-.94)/.06));
 return {u,offshore,white,wet,back,energy:Math.sin(u*Math.PI)**1.6};
}
function beach(){
 const samples=[];
 for(let i=0;i<137;i++){
  const z=-13+i*.178,x=strandX(z),t=(strandX(z+.04)-strandX(z-.04))/.08,n=Math.hypot(1,t);
  samples.push({x,z,nx:1/n,nz:-t/n,dist:z,scale:1,jitter:0});
 }
 return samples;
}
function island(){
 const samples=[];
 // The exposed face of the island receives the breakers. The lee stays quiet.
 for(let i=0;i<=30;i++){
  const v=i/30,a=1.16+v*3.94,nx=Math.cos(a)*1.36,nz=Math.sin(a)*1.02,n=Math.hypot(nx,nz);
  let lo=.33,hi=1.77;
  for(let j=0;j<19;j++){
   const r=(lo+hi)*.5;
   if(sea(-5+nx*r,-.38+nz*r)>WATER)lo=r;else hi=r;
  }
  samples.push({x:-5+nx*lo,z:-.38+nz*lo,nx:-nx/n,nz:-nz/n,dist:v*4.4-2,scale:.46+.18*Math.sin(v*Math.PI),jitter:.28});
 }
 return samples;
}
const shores=[beach(),island()];
const rgba=(rgb,a)=>'rgba('+rgb+','+clamp(a).toFixed(3)+')';
export function paintSwash(ctx,cam,visible,p,t){
 const [px,py,pd]=p?project(cam,p.x,p.foot,p.z):[-100,-100,0];
 function screen(s,k){
  const x=s.x+s.nx*k,z=s.z+s.nz*k,y=Math.max(WATER,sea(x,z))+.025;
  if(!visible(cam,x,y,z))return null;
  const q=project(cam,x,y,z);
  // Keep rear waves behind Hizuki without hiding foam in front of the feet.
  if(Math.abs(q[0]-px)<17&&q[1]>py-63&&q[1]<py+3&&q[2]<pd+.048)return null;
  return q;
 }
 function fill(points,c){
  if(points.some(q=>q===null))return;
  ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(...points[0]);
  for(let i=1;i<points.length;i++)ctx.lineTo(...points[i]);
  ctx.closePath();ctx.fill();
 }
 function band(a,b,l,r,ll,rr,c){
  fill([screen(a,l),screen(a,r),screen(b,rr),screen(b,ll)],c);
 }
 for(const [kind,items] of shores.entries()){
  const frames=items.map((s,i)=>{
   const f=pulse(t,s.dist,s.jitter),edge=kind?smooth(i/5)*smooth((items.length-1-i)/5):1;
   const fingers=(.035*Math.sin(s.dist*9.8+t*1.65)+.012*Math.sin(s.dist*22.7-t*.42))*(.44+.56*f.white);
   return {s,f,edge,line:(f.offshore+fingers)*s.scale};
  });
  // A thin sheet stays on the sand after the crest retreats, then fades out.
  for(let i=1;i<frames.length;i++){
   const a=frames[i-1],b=frames[i],alpha=(a.f.wet+b.f.wet)*.5*Math.min(a.edge,b.edge);
   if(alpha<.034)continue;
   band(a.s,b.s,-.067,.28*a.s.scale,-.067,.28*b.s.scale,rgba('74,92,75',alpha*.31));
   const limit=Math.max(-.014,a.line),end=Math.max(-.014,b.line);
   band(a.s,b.s,-.048,limit,-.048,end,rgba('115,162,145',alpha*.24));
  }
  // A dark trough and a jade shoulder form before the wave breaks.
  for(let i=1;i<frames.length;i++){
   const a=frames[i-1],b=frames[i],alpha=(a.f.energy+b.f.energy)*.5*Math.min(a.edge,b.edge);
   if(alpha<.04||Math.abs(a.f.u-b.f.u)>.23)continue;
   const k=a.line,l=b.line,d=a.s.scale,m=b.s.scale;
   band(a.s,b.s,k-.31*d,k-.077*d,l-.31*m,l-.077*m,rgba('64,155,151',alpha*.25));
   band(a.s,b.s,k+.008,k+.16*d,l+.008,l+.16*m,rgba('25,89,107',alpha*.26*(1-a.f.back*.76)));
  }
  // Bright broken lip, translucent foam behind it, and little dots left after the break.
  for(let i=1;i<frames.length;i++){
   const a=frames[i-1],b=frames[i],alpha=(a.f.white+b.f.white)*.5*Math.min(a.edge,b.edge);
   if(alpha<.038||Math.abs(a.f.u-b.f.u)>.23)continue;
   const k=a.line,l=b.line,d=a.s.scale,m=b.s.scale;
   const ca=(.047+.061*hash(i+29*kind))*d,cb=(.047+.061*hash(i+1+29*kind))*m;
   const rag=.58+.38*hash(i+7);
   if(hash(i+77)<.89)band(a.s,b.s,k-.23*d,k-.023,l-.23*m,l-.023,rgba('173,221,209',alpha*.34*rag));
   if(hash(i+219)<.91)band(a.s,b.s,k-ca,k+.025*d,l-cb,l+.025*m,rgba('229,249,233',alpha*.86*rag));
   if(hash(i+71)<.59){
    const q=screen(a.s,k-(.12+.22*hash(i+455))*d);
    if(q){ctx.fillStyle=rgba('253,250,229',alpha*(.31+.35*hash(i+153)));ctx.fillRect(Math.floor(q[0]),Math.floor(q[1]),1+Math.floor(hash(i+33)*4),1+(hash(i+95)>.8?1:0));}
   }
  }
 }
}
