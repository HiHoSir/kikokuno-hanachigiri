import {A,B,C,D,xy,pitch} from '../inn-study/space.mjs';
import {box} from '../inn-study/architecture.mjs';
import {face,line,walnut,edge} from '../tea-study/props.mjs';

// Opening y is the inside wall plane. Both reveals, the glazing, and the
// patch of ground seen through them use the same world projection.
export const wallDepth=9;
export const paneCorners=(o,y=o.y)=>[[o.x,y,o.z],[o.x+o.w,y,o.z],[o.x+o.w,y,o.z+o.h],[o.x,y,o.z+o.h]];
export function wallSections(o,x,y,w,height){
 const R=o.x+o.w,T=o.z+o.h;
 return [[x,y,o.x-x,wallDepth,0,height],[R,y,x+w-R,wallDepth,0,height],
  [o.x,y,o.w,wallDepth,0,o.z],[o.x,y,o.w,wallDepth,T,height]];
}
export function visibleGround(x,y,z,target){
 const k=(z-target)*Math.cos(pitch)/Math.sin(pitch);
 return [x+C*k,y-A*k,target];
}
const rand=i=>{const n=Math.sin(i*267.001+8)*45621;return n-Math.floor(n);};
function clip(c,points){
 c.beginPath();c.moveTo(...xy(...points[0]));for(const u of points.slice(1))c.lineTo(...xy(...u));
 c.closePath();c.clip();
}
function beyond(c,o,kind){
 const s=o.y-wallDepth,z=kind==='sea'?-12:0;
 const [x,y]=visibleGround(o.x,s,o.z+o.h,z),far=y-14,front=s+2,l=x-24,r=o.x+o.w+22;
 const tone=c.createLinearGradient(...xy(l,far,z),...xy(l,front,z));
 tone.addColorStop(0,kind==='sea'?'#496b6e':'#798260');
 tone.addColorStop(.6,kind==='sea'?'#698f8a':'#99a072');
 tone.addColorStop(1,kind==='sea'?'#729990':'#a99b72');
 const corners=[[l,far,z],[r,far,z],[r,front,z],[l,front,z]];
 face(c,corners,tone);
 for(let i=0;i<140;i++){
  const a=l+rand(i+44)*(r-l),b=far+rand(i+501)*(front-far);
  if(kind==='sea'){
   const span=3+rand(i+250)*13;
   line(c,[[a,b,z],[a+span,b+.12,z]],i%3?'#b4cab468':'#2f535974',i%2?.43:.62);
  }else {
   line(c,[[a,b,z],[a+1.4,b+.2,z+(i%3)*.9]],i%2?'#ced19279':'#5f705c83',.68);
  }
 }
}
export function drawPane(c,o,kind){
 const x=o.x,y=o.y,w=o.w,z=o.z,h=o.h, outer=y-wallDepth, frame=y+.6;
 face(c,paneCorners(o),'#5e4e3b');
 c.save();
 clip(c,paneCorners(o,y));
 if(kind==='paper'){
  // Translucent paper is a plane inside the reveal, not a distant landscape.
  const paperY=y-3,paper=c.createLinearGradient(...xy(x,paperY,z+h),...xy(x,paperY,z));
  paper.addColorStop(0,'#ecdbb2');paper.addColorStop(1,'#b5a884');
  face(c,paneCorners(o,paperY),paper);
 }else{
  clip(c,paneCorners(o,outer));
  beyond(c,o,kind);
 }
 c.restore();
 // Common sill plane, side jambs, then top lintel; all grid members terminate
 // inside the frame, with their front faces on the same y plane.
 const trim=kind==='sea'?['#795e48','#574839','#ac8a64']:edge;
 face(c,[[x,outer,z],[x+w,outer,z],[x+w,y,z],[x,y,z]],'#9a7c58');
 face(c,[[x+w,outer,z],[x+w,y,z],[x+w,y,z+h],[x+w,outer,z+h]],'#615444');
 for(let i=1;i<o.rows;i++){
  const a=z+i*h/o.rows;
  box(c,x+.55,frame-1,w-1.1,1.25,a-.40,a+.40,walnut);
 }
 for(let i=1;i<o.cols;i++){
  const a=x+i*w/o.cols,b=i===o.cols/2?1.18:.63;
  box(c,a-b*.5,frame-1,b,1.48,z+.65,z+h-.65,walnut);
 }
 for(const a of [x-1,x+w-1.3])box(c,a,y-1.8,2.3,4,z,z+h,trim);
 for(const a of [z,z+h])box(c,x-2.3,y-2,w+4.6,5,a-1,a+1.15,trim);
}
export function planeEllipse(c,x,y,z,rx,ry,fill,rotation=0){
 const [u,v]=xy(x,y,z);
 c.save();c.transform(A,B,C,D,u,v);
 c.beginPath();c.ellipse(0,0,rx,ry,rotation,0,Math.PI*2);c.fillStyle=fill;c.fill();
 c.restore();
}
