// Fight FX for the single C2 attack. Trail follows the physical tip while the
// brush flecks are projected from a fixed point beside the foe at contact.
import * as T from './assets/three.mjs';
import {paintOchrePetal} from '../prototypes/combat-lab/dist/motion-effects.mjs?v=rigleap4';
const clamp=(x,min=0,max=1)=>Math.max(min,Math.min(max,x));
const smooth=x=>{const t=clamp(x);return t*t*(3-2*t);};
const lerp=(x,y,t)=>x+(y-x)*t;
export function leapBrushCue({elapsed,impact,hit,close=true,reduced=false}){
 const age=elapsed-impact;
 return {age,slash:reduced?0:smooth((age+93)/48)*(1-smooth((age-12)/93)),
  hit:(!hit||!close||age<0)?0:(reduced?.41:1)*smooth((age+10)/31)*(1-smooth((age-24)/(reduced?65:107)))};
}
export const CRITICAL_BRUSH_MS=465;
export function criticalBrushCue({age,hit,critical,reduced=false}){
 if(!hit||!critical||age<0||age>=CRITICAL_BRUSH_MS)return null;
 const t=clamp(age/CRITICAL_BRUSH_MS);
 const opacity=(.61+.39*smooth(age/40))*(1-smooth((age-138)/(CRITICAL_BRUSH_MS-138)));
 return {opacity:opacity*(reduced?.78:1),spread:reduced?.44:1-(1-t)**2,drift:reduced?0:t};
}
export const criticalContact=(foe,face)=>({x:foe.x-face[0]*.25,y:foe.y+foe.height*.63,z:foe.z-face[1]*.25});

const TIP=[.047,0,.820]; // Center of the tip's leading mesh row, in prop space.
const P=new T.Vector3(),Q=new T.Quaternion(),R=new T.Quaternion();
export function readLeapTip(track,clip,seconds,out=new T.Vector3()){
 const f=clamp(seconds/clip.seconds)*(clip.count-1);
 const n=Math.floor(f)+clip.firstFrame,a=track[n],b=track[Math.min(n+1,clip.firstFrame+clip.count-1)],w=f-Math.floor(f);
 P.fromArray(a.pos);P.x=lerp(P.x,b.pos[0],w);P.y=lerp(P.y,b.pos[1],w);P.z=lerp(P.z,b.pos[2],w);
 Q.fromArray(a.rot).slerp(R.fromArray(b.rot),w);
 return out.fromArray(TIP).applyQuaternion(Q).add(P);
}
export function brushContact(tip,foe,face){
 if(!tip||!foe)return null;
 const fwd=(foe.x-tip.x)*face[0]+(foe.z-tip.z)*face[1];
 const coax=Math.abs((foe.x-tip.x)*face[1]-(foe.z-tip.z)*face[0]);
 if(fwd>.73||fwd<-.22||coax>.64||Math.abs(tip.y-foe.y-foe.height*.63)>.53)return null;
 const near=clamp(fwd*.60,.26,.54);
 return {x:foe.x-face[0]*near,y:foe.y+clamp(tip.y-foe.y,foe.height*.39,foe.height*.91),z:foe.z-face[1]*near};
}
function stroke(ctx,points,ink,alpha,size){
 if(points.length<3)return;
 // Filled silhouette gives a tapered brush with no round neon caps.
 ctx.fillStyle=ink;ctx.globalAlpha=alpha;ctx.beginPath();
 for(const side of [1,-1]){
  for(let k=0;k<points.length;k++){
   const i=side===1?k:points.length-1-k;
   const p=points[i],a=points[Math.max(i-1,0)],b=points[Math.min(i+1,points.length-1)];
   const dx=b[0]-a[0],dy=b[1]-a[1],n=Math.max(1,Math.hypot(dx,dy)),t=i/(points.length-1);
   const radius=(.075+.95*Math.sin(Math.PI*t)**.95)*size*(i%3===1?.89:1);
   const x=p[0]-side*dy/n*radius,y=p[1]+side*dx/n*radius;
   if(side===1&&k===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
  }
 }
 ctx.closePath();ctx.fill();
}
const glints=[[-2.71,1.02],[-1.89,.74],[-1.18,.93],[-.32,1.04],[.67,.74]];
function spark(ctx,x,y,s,cue,reduced){
 const t=clamp(cue.age/130),a=cue.hit;
 ctx.translate(x,y);
 ctx.rotate(.19);
 ctx.fillStyle='#876041';ctx.globalAlpha=.61*a;ctx.beginPath();
 ctx.moveTo(-.11*s,0);ctx.lineTo(-.29*s,-.36*s);ctx.lineTo(.045*s,-.16*s);
 ctx.lineTo(.36*s,-.29*s);ctx.lineTo(.16*s,.032*s);ctx.lineTo(.26*s,.17*s);
 ctx.lineTo(.012*s,.113*s);ctx.lineTo(-.21*s,.31*s);ctx.closePath();ctx.fill();
 ctx.fillStyle='#fff2c6';ctx.globalAlpha=a;ctx.beginPath();
 ctx.moveTo(-.09*s,0);ctx.lineTo(-.20*s,-.25*s);ctx.lineTo(.044*s,-.12*s);
 ctx.lineTo(.26*s,-.208*s);ctx.lineTo(.103*s,.026*s);ctx.lineTo(.183*s,.12*s);
 ctx.lineTo(0,.083*s);ctx.lineTo(-.14*s,.222*s);ctx.closePath();ctx.fill();
 if(reduced)return;
 ctx.globalAlpha=Math.min(1,a*.86)*(1-smooth(t*.72));
 glints.forEach(([angle,rad],i)=>{
  const d=(.13+t*.64)*s*rad,dx=Math.cos(angle)*d,dy=Math.sin(angle)*d*.76;
  paintOchrePetal(ctx,dx,dy,i,Math.max(.8,(.037+.017*(i%3))*s*(1-.40*t)),angle+1.52);
 });
}
// A loose shower of individual sakura petals, not a circular impact mark.
const petals=[
 [-3.04,1.66,.26,-1.22,0],[-2.73,1.98,.31,-.95,1],[-2.45,1.44,.23,-.51,0],
 [-2.10,1.88,.34,-.03,2],[-1.67,1.63,.26,.23,1],[-1.26,2.04,.32,.59,0],
 [-.93,1.22,.22,.86,1],[-.54,1.83,.32,1.25,2],[-.08,1.56,.25,1.62,0],
 [.40,1.92,.29,2.05,1],[.92,1.08,.21,2.43,0],[2.45,1.43,.28,-2.61,2]
];
export function criticalPetalLayout({spread,drift}){
 return [...petals.map(([a,r,s,t,c])=>[a,r,s*.56,t,c]),
  ...petals.map(([a,r,s,t,c],i)=>[a+.22+(i%4)*.052,r*(i%2?1.07:.74),s*.49,t+.37+i*.008,(c+1)%3])
 ].map(([angle,travel,size,turn,tint],i)=>{
  const d=.44+spread*travel;
  return {x:Math.cos(angle)*d+Math.sin(drift*4+i)*drift*.19,
   y:Math.sin(angle)*d*.84+drift*drift*.83,
   rotation:turn+drift*(i%2?-1.08:1.36),size,
   width:1-.35*Math.sin(drift*3.1+i*.89)**2,tint};
 });
}
const tips=['#fff0e7','#ffd8ce','#ffe5db'];
const bases=['#d46074','#b74c66','#df7980'];
function paintPetal(ctx,p,size,opacity){
 const s=p.size*size;
 ctx.save();ctx.translate(p.x*size,p.y*size);ctx.rotate(p.rotation);ctx.scale(p.width,1);
 ctx.globalAlpha=opacity;
 const gradient=ctx.createLinearGradient(0,-s*.88,0,s*.76);
 gradient.addColorStop(0,tips[p.tint]);gradient.addColorStop(.62,'#ef9ca3');gradient.addColorStop(1,bases[p.tint]);
 ctx.fillStyle=gradient;ctx.strokeStyle='#7e4250';ctx.lineWidth=Math.max(.44,s*.052);
 // Narrow attachment, broad lobes and a small, off-centre notch at the free edge.
 ctx.beginPath();ctx.moveTo(-.04*s,.81*s);
 ctx.bezierCurveTo(-.41*s,.51*s,-.65*s,.07*s,-.61*s,-.39*s);
 ctx.bezierCurveTo(-.58*s,-.79*s,-.35*s,-.97*s,-.13*s,-.83*s);
 ctx.quadraticCurveTo(-.04*s,-.77*s,.015*s,-.64*s);
 ctx.bezierCurveTo(.19*s,-.94*s,.51*s,-.90*s,.63*s,-.65*s);
 ctx.bezierCurveTo(.79*s,-.30*s,.54*s,.40*s,-.04*s,.81*s);
 ctx.closePath();ctx.fill();ctx.stroke();
 ctx.globalAlpha=opacity*.5;ctx.strokeStyle='#fff0e1';ctx.lineWidth=Math.max(.38,s*.041);
 ctx.beginPath();ctx.moveTo(-.04*s,.62*s);ctx.quadraticCurveTo(.08*s,.13*s,.21*s,-.27*s);ctx.stroke();
 ctx.restore();
}
function paintCritical(ctx,x,y,size,cue){
 ctx.save();ctx.translate(x,y);
 const petals=criticalPetalLayout(cue);
 petals.forEach(p=>paintPetal(ctx,p,size,cue.opacity));
 ctx.restore();
}

export function createLeapBrush(canvas){
 const ctx=canvas.getContext('2d'),v=new T.Vector3();
 let last=false;
 return {paint(frame,camera){
  if(!ctx)return false;
  const cue=frame?.cue,hit=cue?.hit>0&&frame?.contact;
  const critical=frame?.criticalCue&&frame?.criticalContact;
  if(!cue||(!hit&&!critical&&cue.slash<=0)){
   if(last){canvas.hidden=true;last=false;}
   return false;
  }
  canvas.hidden=false;last=true;
  const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight),ratio=Math.min(globalThis.devicePixelRatio??1,1.5);
  if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);}
  ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);
  camera.updateMatrixWorld();
  const project=p=>{v.set(p.x,p.y,p.z).project(camera);return [(v.x*.5+.5)*w,(.5-v.y*.5)*h];};
  const size=clamp(Math.min(w,h)*.082,19,39);
  if(cue.slash>0){
   const points=frame.tips.map(project);
   // Matte ink keyline reads on the light field without brightening the scene.
   stroke(ctx,points,'#685742',cue.slash*.56,size*.101);
   stroke(ctx,points,'#fff0c4',cue.slash*.83,size*.073);
  }
  if(critical){
   const [x,y]=project(frame.criticalContact);
   paintCritical(ctx,x,y,size,frame.criticalCue);
  }else if(hit){
   const [x,y]=project(frame.contact);
   ctx.save();spark(ctx,x,y,size*(frame.reduced?.80:1),cue,frame.reduced);ctx.restore();
  }
  ctx.globalAlpha=1;
  return true;
 }};
}
