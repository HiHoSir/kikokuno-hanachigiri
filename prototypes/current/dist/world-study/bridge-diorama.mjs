// A visual-only pass for the existing flower-meadow bridge.
// Atlas coordinates are shared with the collision model; the plank top stays fixed.
export const isFlowerBridge=(a,b)=>a[0]===32.60&&b[0]===34.32;
const clamp=(x)=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
const hash=i=>{const n=Math.sin(i*37.83+12.5)*43758.545;return n-Math.floor(n);};
const tint=(c,v)=>c.map(k=>Math.max(0,Math.min(255,k*v)));
export function bridgeSection(a,b,half,terrain){
 const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz),nx=-dz/length,nz=dx/length;
 const ha=terrain(...a)+.029,hb=terrain(...b)+.029;
 const point=(t,v,y)=>[a[0]+dx*t+nx*v,y,a[1]+dz*t+nz*v];
 const top=t=>ha+(hb-ha)*t;
 return {point,top,half,length,locate(x,z){
  const ax=x-a[0],az=z-a[1];return {t:(ax*dx+az*dz)/(length*length),lateral:ax*nx+az*nz};
 }};
}

export function emitBridgeDetails({quad,tri,terrain,walkable,pathInfo},f){
 const {point:p,top:h,half:w}=f;
 const co={timber:[141,91,56],end:[113,95,74],rail:[170,95,57],highlight:[212,145,84]};
 const slab=(a,b,l,r,lo,hi,c)=>{
  const at=(t,v,y)=>p(t,v,h(t)+y);
  quad(at(a,l,hi),at(b,l,hi),at(b,r,hi),at(a,r,hi),tint(c,1.12));
  for(const v of [l,r])quad(at(a,v,lo),at(b,v,lo),at(b,v,hi),at(a,v,hi),tint(c,v>0?.72:.86));
  quad(at(a,l,lo),at(a,r,lo),at(a,r,hi),at(a,l,hi),tint(c,.90));
  quad(at(b,l,lo),at(b,r,lo),at(b,r,hi),at(b,l,hi),tint(c,.81));
 };
 // Beveled side silhouettes and stone seats below the old rail and deck footprint.
 for(const s of [-1,1]){
  const v=s*(w-.028),lo=v-.041,hi=v+.041;
  slab(0,1,lo,hi,-.064,-.028,co.timber);
  slab(0,1,lo+.01,hi-.01,-.028,-.014,co.highlight);
  const cap=s*w;
  slab(.008,.992,cap-.025,cap+.025,.097,.105,co.rail);
  for(const t of [.045,.95])slab(t-.024,t+.025,cap-.027,cap+.027,.058,.105,co.highlight);
  for(const t of [.14,.87]){
   const a=t-.059,b=t+.059,left=v-.126,right=v+.126;
   slab(a,b,left,right,-.069,-.035,co.end);
   slab(a+.014,b-.012,left+.016,right-.012,-.096,-.069,[128,121,96]);
  }
 }
 // Broad planks and joints are painted onto the same walking surface.
 for(let i=0;i<13;i++){
  const a=i/13+.008,b=(i+1)/13-.008;
  const c=tint([190,138,85],.85+hash(i)*.24);
  const pp=(t,v)=>p(t,v,h(t)+.0007);
  quad(pp(a,-w+.037),pp(b,-w+.037),pp(b,w-.037),pp(a,w-.037),c);
  if(i%3===1)quad(pp(a+.014,-w+.084),pp(b-.007,-w+.095),pp(b-.007,-w+.13),pp(a+.014,-w+.116),tint(c,.76));
 }
 // A handful of shaped stones in the wet zone only. Walkable banks and bridge stay clear.
 let count=0;
 for(let i=0;i<100&&count<11;i++){
  const t=.20+hash(i+40)*.58,side=i%2?-1:1,v=side*(w+.12+hash(i+150)*.89);
  const [x,_,z]=p(t,v,0);
  if(walkable(x,z)||pathInfo(x,z).d<.52)continue;
  const r=.084+hash(i+510)*.155,height=.015+hash(i+770)*.022;
  if([-1,1].some(k=>walkable(x+r*k,z)||walkable(x,z+r*k)))continue;
  const y=terrain(x,z)-.003,col=tint([118,123,105],.83+hash(i+166)*.35),mid=[x+.02*r,y+height,z];
  const ring=Array.from({length:5},(_,j)=>{
   const t=j*Math.PI*2/5+i*.63;return [x+Math.cos(t)*r,y+.004,z+Math.sin(t)*r*.68];
  });
  ring.forEach((q,j)=>tri(q,ring[(j+1)%ring.length],mid,tint(col, j<2?.81:1.08)));
  count++;
 }
}

export function bridgeContact(f,x,y,z){
 const {t,lateral:v}=f.locate(x,z);
 if(t<-.18||t>1.18||v<-f.half-.25||v>f.half+.57)return 0;
 const clearance=f.top(clamp(t))-y;
 if(clearance<=.011)return 0;
 const length=smooth((t+.11)/.25)*smooth((1.11-t)/.25);
 // Soft cast shadow just downstream from the deck, consistent with the scene sun.
 const spread=f.half+.28;
 return .34*length*smooth(1-Math.abs(v-.14)/spread)*smooth((clearance-.011)/.036);
}
