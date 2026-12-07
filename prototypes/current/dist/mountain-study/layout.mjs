import {project,W,H,OX,OY,S} from '../corner/render.mjs?v=lens1';
import {cameras} from '../webgl/camera.mjs?v=lens1';
import {diskHits,supportsDisk,BODY_RADIUS} from '../contact.mjs';
export const CAM='mountainVillage',LOW=.90,MIDDLE=2,UPPER=2.91,WATER=-2.55;
export const clamp=t=>Math.max(0,Math.min(1,t)),mix=(a,b,t)=>a+(b-a)*t;
export const smooth=v=>{v=clamp(v);return v*v*(3-2*v);};
export const stairs=[
 {id:'lower',along:'z',cross:2.45,front:2.23,back:.34,half:.82,n:8,y:LOW,top:MIDDLE},
 {id:'upper',along:'x',cross:.14,front:.12,back:-1.28,half:.65,n:7,y:MIDDLE,top:UPPER},
];
export const townEdges={insideX:-5.78,backZ:-4.34,lowerRight:4.10,middleRight:4.54,upperRight:.14,upperRear:-1.02,cornerX:1.42,middleLip:.34,midApron:1.24};
export const frontEdge=x=>6.25+2.45*Math.exp(-(((x+1.52)/.77)**2))-.27*Math.max(0,x+.4)+.12*Math.cos(x*2.1);
export const valleyEdge=z=>4.38+.19*Math.cos(z*1.5)-.19*smooth((z-4.6)/2);
export function stream(z){return [5.83+.54*Math.sin(z*.45-.19)+.21*Math.sin(z*.98),.48+.27*smooth((z+4)/9)];}
export const stairCoords=(a,cross,along)=>a.along==='z'?[cross,along]:[along,cross];
export function stairDepth(a,x,z){return a.along==='z'?[x,z]:[z,x];}
export const stairRun=a=>(a.front-a.back)/a.n;
export const stairCenter=(a,t)=>stairCoords(a,a.cross,mix(a.front,a.back,t));
export function baseHeight(x,z){
 const e=townEdges;
 if(x<e.insideX||x>valleyEdge(z)||z<e.backZ||z>frontEdge(x))return null;
 if(x<=stairs[1].back&&z<=e.midApron||z<=e.upperRear&&x<e.upperRight)return UPPER;
 if(z<=e.middleLip||x<=e.cornerX&&z<=e.midApron)return MIDDLE;
 return LOW;
}
export function support(x,z){
 const base=baseHeight(x,z);if(base===null)return null;
 for(const a of stairs){
  const [u,v]=stairDepth(a,x,z);
  if(v>=a.back&&v<a.front&&Math.abs(u-a.cross)<=a.half){
   if(base>a.y&&!(a.id==='upper'&&base===MIDDLE))continue;
   return a.y+(a.top-a.y)/a.n*Math.min(a.n-1,Math.floor((a.front-v)/stairRun(a)+1e-8));
  }
 }
 return base;
}
function house(id,x,z,w,l,y){return {id,x,z,w,l,y,x0:x-w/2,x1:x+w/2,z0:z-l,z1:z};}
export const houses=[house('inn',-1.58,4.39,3.34,1.47,LOW),house('store',3.31,-.88,1.91,1.45,MIDDLE),house('bell',-2.95,.34,1.62,1.08,UPPER),house('lookout',-.89,-1.14,1.82,1.0,UPPER)];
export const maple=[[-4.27,.01,UPPER,2.73],[-3.71,5.70,LOW,2.46],[1.24,2.28,LOW,1.31]];
export const markers={entry:[-1.42,7.43],middle:[1.03,-.48],lookout:[-2.56,.87]};
export const route=[markers.entry,[-1.51,6.50],[-1.32,5.47],[-.23,5.14],[.74,4.51],[1.89,3.05],[2.45,2.57],[2.45,1.49],[2.45,.59],[2.45,-.25],markers.middle,[.39,.14],[-.35,.14],[-.95,.14],[-1.70,.36],[-1.91,.72],markers.lookout];
export const storeSpur=[[2.45,-.25],[3.29,-.32]];
const solids=[...houses.map(h=>({x0:h.x0-.07,x1:h.x1+.07,z0:h.z0-.07,z1:h.z1+.07})),...maple.map(([x,z])=>({x0:x-.16,x1:x+.16,z0:z-.16,z1:z+.16}))];
export function canStand(x,z){
 const h=support(x,z);if(h===null)return false;
 const [sx,sy]=project(CAM,x,h,z);if(sx<21||sx>W-21||sy<53||sy>H-10)return false;
 for(const a of stairs){
  const [u,v]=stairDepth(a,x,z);
  if(v>=a.back-.04&&v<=a.front+.04&&Math.abs(Math.abs(u-a.cross)-a.half-.07)<.075+BODY_RADIUS-.021)return false;
 }
 return supportsDisk(BODY_RADIUS+.012,(a,b)=>{const y=support(x+a,z+b);return y!==null&&Math.abs(y-h)<.290;})&&!solids.some(r=>diskHits(r,x,z));
}
export function player([x,z]){
 if(!canStand(x,z))throw Error('通れない地点 '+[x,z]);
 return {x,z,foot:support(x,z),dir:4,dist:0,moving:false};
}
export function step(p,dx,dz){
 const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.028));let moved=false;
 const go=(a,b)=>{
  if(!a&&!b||!canStand(p.x+a,p.z+b))return false;
  const h=support(p.x+a,p.z+b);if(Math.abs(h-p.foot)>.151)return false;
  p.x+=a;p.z+=b;p.dist+=Math.hypot(a,b);p.foot=h;p.dir=(Math.round(Math.atan2(a,b)/(Math.PI/4))+8)%8;moved=true;return true;
 };
 for(let i=0;i<n;i++)if(!go(dx/n,dz/n)&&dx&&dz){go(dx/n,0);go(0,dz/n);}
 return p.moving=moved;
}
export function place(p){
 for(const a of stairs){
  const [u,v]=stairDepth(a,p.x,p.z);
  if(Math.abs(u-a.cross)<a.half&&v<a.front&&v>a.back)return a.id==='lower'?'下の石段':'上の石段';
 }
 return p.foot>=UPPER?'鐘楼の段':p.foot>=MIDDLE?'蔵の段':'宿の段';
}
const artData={
 entry:[158,395,'入口',[8,-21]],
 inn:[208,318,'宿',[5,-25]],lowerFoot:[398,299,'下の石段・下',[6,9]],lowerHead:[443,225,'下の石段・上',[6,5]],
 store:[489,203,'蔵',[8,-15]],upperFoot:[325,197,'上の石段・下',[4,8]],upperHead:[303,144,'上の石段・上',[4,-21]],bell:[216,134,'鐘楼',[-42,-19]],
};
export function atHeight(u,v,y){
 const c=cameras[CAM],h=(u-OX-c.offset[0])/S,g=((OY+c.offset[1]-v)/S-c.up[1]*y)/Math.sin(c.pitch*Math.PI/180);
 return [c.right[0]*h+c.right[2]*g,c.right[2]*h-c.right[0]*g];
}
export const datum=Object.entries(artData).map(([id,[u,v,title,offset]])=>{
 let world,h;
 if(id==='entry'){world=markers.entry;h=LOW;}
 else if(['inn','store','bell'].includes(id)){const a=houses.find(a=>a.id===id);world=[a.x,a.z];h=a.y;}
 else{const a=stairs[id.startsWith('lower')?0:1],t=id.endsWith('Foot')?0:1;world=stairCenter(a,t);h=t?a.top:a.y;}
 return {id,title,offset,image:[u,v],world:[world[0],h,world[1]],backProjection:atHeight(u,v,h)};
});
export function distance(path,x,z){
 let d=1e3;
 for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i],u=b[0]-a[0],v=b[1]-a[1],t=clamp(((x-a[0])*u+(z-a[1])*v)/(u*u+v*v));
  d=Math.min(d,Math.hypot(x-a[0]-t*u,z-a[1]-t*v));
 }
 return d;
}
