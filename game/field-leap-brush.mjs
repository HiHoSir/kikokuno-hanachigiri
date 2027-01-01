// Fight FX for the single C2 attack. Trail follows the physical tip while the
// brush flecks are projected from a fixed point beside the foe at contact.
import * as T from './assets/three.mjs';
import {dialogueSubjectBounds} from './dialogue-ui.mjs?v=battleCameraOriginal1';
import {createFlowerStormPainter} from './flower-storm-fx.mjs?v=flowerStorm2';
import {paintOchrePetal,drawMotionEffect} from './runtime/combat-lab/motion-effects.mjs?v=partyPolish1';
const clamp=(x,min=0,max=1)=>Math.max(min,Math.min(max,x));
const smooth=x=>{const t=clamp(x);return t*t*(3-2*t);};
const lerp=(x,y,t)=>x+(y-x)*t;
export function leapBrushCue({elapsed,impact,hit,close=true,reduced=false}){
 const age=elapsed-impact;
 return {age,slash:reduced?0:smooth((age+93)/48)*(1-smooth((age-12)/93)),
  hit:(!hit||!close||age<0)?0:(reduced?.41:1)*smooth((age+10)/31)*(1-smooth((age-24)/(reduced?65:107)))};
}
export const CRITICAL_BRUSH_MS=210;
export function criticalBrushCue({age,hit,critical,reduced=false}){
 if(!hit||!critical||age<0||age>=CRITICAL_BRUSH_MS)return null;
 const opacity=(1-smooth((age-50)/(CRITICAL_BRUSH_MS-50)))*(reduced?.78:1);
 return {opacity,reduced};
}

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
// One continuous, cream-colored cut with an ochre edge and a matte keyline.
function paintCritical(ctx,points,size,cue){
 const w=size*(cue.reduced?.18:.29),a=cue.opacity;
 stroke(ctx,points,'#6f4935',a,w+size*.045);
 stroke(ctx,points,'#bb754a',a,w);
 stroke(ctx,points,'#fff0b9',a,w*.76);
}

export const artEffectColor=(kind,tint)=>['heal','ally-heal'].includes(kind)?'#d6f7b5':['guard','charge'].includes(kind)?'#ffdfa1':kind==='ally-spell'?(tint??'#ffd2e7'):'#c4eaff';
export function createLeapBrush(canvas){
 const ctx=canvas.getContext('2d'),v=new T.Vector3(),paintStorm=createFlowerStormPainter();
 let last=false;
 return {paint(frame,camera){
  if(!ctx)return false;
  const cue=frame?.cue,hit=cue?.hit>0&&frame?.contact;
  const critical=frame?.criticalCue&&frame?.criticalTips?.length>=3;
  if(!cue||(!hit&&!critical&&cue.slash<=0&&!frame?.art&&!frame?.paper&&!frame?.storm&&!frame?.windBlade)){
   if(last){canvas.hidden=true;last=false;if(canvas.dataset.stormGuards)delete canvas.dataset.stormGuards;}
   return false;
  }
  canvas.hidden=false;last=true;
  const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight),ratio=Math.min(globalThis.devicePixelRatio??1,1.5);
  if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);}
  ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);
  camera.updateMatrixWorld();
  const project=p=>{v.set(p.x,p.y,p.z).project(camera);return [(v.x*.5+.5)*w,(.5-v.y*.5)*h];};
  const size=clamp(Math.min(w,h)*.082,19,39);
  if(cue.slash>0&&!critical){
   const points=frame.tips.map(project);
   // Matte ink keyline reads on the light field without brightening the scene.
   stroke(ctx,points,'#685742',cue.slash*.56,size*.101);
   stroke(ctx,points,frame.swordTint??'#fff0c4',cue.slash*.83,size*.073);
  }
  if(critical){
   paintCritical(ctx,frame.criticalTips.map(project),size,frame.criticalCue);
  }else if(hit){
   const [x,y]=project(frame.contact);
   ctx.save();spark(ctx,x,y,size*(frame.reduced?.80:1),cue,frame.reduced);ctx.restore();
  }
  // Use the original trial's paper silhouette, hand-to-foe trajectory and
  // timing. The shared impact brush handles contact exactly once.
  if(frame.paper?.from&&frame.paper?.to){
   drawMotionEffect(ctx,'paper',frame.paper.age,project(frame.paper.from),project(frame.paper.to),frame.reduced,{tint:frame.paper.tint,scale:clamp(size/31,.82,1.15),noGlow:true,skipImpact:true});
  }
  if(frame.windBlade){
   const q=frame.windBlade,[x,y]=project(q.position),a=project(q.source),b=project(q.target),heading=Math.atan2(b[1]-a[1],b[0]-a[0]);
   ctx.save();ctx.translate(x,y);ctx.rotate(heading);const r=size*(.72+.20*q.progress);
   // A tapered crescent cut moving across the scene, not a glowing laser.
   ctx.globalAlpha=q.opacity*.88;ctx.fillStyle='#315e63';ctx.beginPath();ctx.moveTo(-r*.54,-r);ctx.quadraticCurveTo(r*.98,0,-r*.54,r);ctx.quadraticCurveTo(r*.20,0,-r*.54,-r);ctx.fill();
   ctx.fillStyle=frame.swordTint??'#e4ffff';ctx.beginPath();ctx.moveTo(-r*.45,-r*.90);ctx.quadraticCurveTo(r*.77,0,-r*.45,r*.90);ctx.quadraticCurveTo(r*.25,0,-r*.45,-r*.90);ctx.fill();
   ctx.restore();
  }
  if(frame.storm){
   const guards=(frame.storm.allies??[]).map(p=>dialogueSubjectBounds(camera,p,{width:w,height:h},v)).filter(Boolean);
   paintStorm(ctx,{age:frame.storm.age,points:frame.storm.points.map(project),source:project(frame.storm.source),w,h,reduced:frame.reduced,guards});
   if(frame.storm.inspect)canvas.dataset.stormGuards=JSON.stringify(guards);
  }else if(canvas.dataset.stormGuards)delete canvas.dataset.stormGuards;
  if(frame.art){
   const [x,y]=project(frame.art.at),t=clamp(frame.art.age/560),heal=['heal','ally-heal'].includes(frame.art.kind),def=['guard','charge'].includes(frame.art.kind);
   const alpha=(1-t)*.88,r=size*(.55+t*1.25),color=artEffectColor(frame.art.kind,frame.art.tint);
   ctx.save();ctx.translate(x,y);ctx.globalAlpha=alpha;ctx.strokeStyle=color;ctx.lineWidth=2.2;ctx.beginPath();ctx.ellipse(0,0,r,r*.62,0,0,Math.PI*2);ctx.stroke();
   if(!frame.reduced){for(let i=0;i<12;i++){const a=i*Math.PI/6+t*1.4,px=Math.cos(a)*r,py=Math.sin(a)*r*.7-(heal?t*size:0);ctx.globalAlpha=alpha*(1-.04*(i%4));ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(px,py,2.3,4.2,a,0,Math.PI*2);ctx.fill();}}
   ctx.restore();
  }
  ctx.globalAlpha=1;
  return true;
 }};
}
