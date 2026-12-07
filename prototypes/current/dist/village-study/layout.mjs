import {W,H,project,S,OX,OY} from '../corner/render.mjs';
import {BODY_RADIUS,diskHits,supportsDisk} from '../contact.mjs';
import {cameras} from '../webgl/camera.mjs';
export const CAM='angled',LOW=.97,HIGH=2.07,WATER=-.56;
const {right,up}=cameras[CAM];
export const mix=(a,b,t)=>a+(b-a)*t;
export const clamp=t=>Math.max(0,Math.min(1,t));
export const referenceAnchors=Object.freeze({
 entry:[55,349,LOW],westDoor:[152,266,LOW],bridge:[326,268,LOW],
 stairFoot:[420,212,LOW],stairHead:[455,141,HIGH],flowers:[444,97,HIGH],
 highDoor:[534,96,HIGH],eastDoor:[550,209,LOW],sakura:[44,282,LOW],
});
export function fromScreen([px,py,y]){
 const h=(px-OX)/S,v=((OY-py)/S-up[1]*y)*2;
 return [right[0]*h+right[2]*v,right[2]*h-right[0]*v];
}
export const anchors=Object.fromEntries(Object.entries(referenceAnchors).map(([k,v])=>[k,fromScreen(v)]));
const bridgeMid=anchors.bridge;
export const bridge={x0:bridgeMid[0]-1.79,x1:bridgeMid[0]+1.79,z0:bridgeMid[1]-.65,z1:bridgeMid[1]+.65,y:LOW};
// One metric orthogonal frame for the east bank architecture. Do not interpolate
// stair X to chase a pixel anchor: that skews each tread and each side wall.
export const GRID_ANGLE=48*Math.PI/180;
const gC=Math.cos(GRID_ANGLE),gS=Math.sin(GRID_ANGLE);
export const toGrid=(x,z)=>[gC*x+gS*z,-gS*x+gC*z];
export const fromGrid=(u,v)=>[gC*u-gS*v,gS*u+gC*v];
export const terrace=Object.freeze({lip:-2.96,returnX:2.75,returnZ:-4.57});
export const upperGrid=(u,v)=>v<=terrace.returnZ||v<=terrace.lip&&u<=terrace.returnX;
export const bankHeight=(side,x,z)=>side>0&&upperGrid(...toGrid(x,z))?HIGH:LOW;
export const stair=Object.freeze({u:1.55,front:-1.29,back:terrace.lip,half:.87,curb:.14,n:8});
export const stairPoint=v=>fromGrid(stair.u,v);
export const rise=(HIGH-LOW)/stair.n;
export const stepLength=(stair.front-stair.back)/stair.n;
const riverPlan=[[325,48,WATER],[276,107,WATER],[245,150,WATER],[275,204,WATER]];
const riverPts=riverPlan.map(fromScreen);
const waterRows=[[-19,6.55,2.7],[-12,4.70,1.68],...[0,1,2,3].map((i)=>[riverPts[i][1],riverPts[i][0],[1.54,1.42,1.62,1.45][i]]),[-2.20,-.35,1.50],[-.56,-.76,1.49],[.95,-.84,1.53],[2.55,-.81,1.54],[3.7,.38,1.58],[5.08,1.33,1.91],[7.0,2.23,2.72],[11,3.93,3.18],[17,5.55,3.90],[26,8.29,4.35]];
export const rows=waterRows;
export function river(z){
 let i=rows.findIndex(p=>p[0]>=z);if(i<1)i=i===0?1:rows.length-1;
 const a=rows[i-1],b=rows[i],t=clamp((z-a[0])/(b[0]-a[0])),u=t*t*(3-2*t);
 const x=mix(a[1],b[1],.63*t+.37*u),w=mix(a[2],b[2],t);
 return {x,w,l:x-w,r:x+w};
}
function house(anchor,y,w,l,{rotate=false,offset=[0,0]}={}){
 const map=rotate?fromGrid:(u,v)=>[u,v],unmap=rotate?toGrid:(u,v)=>[u,v];
 const [u,v]=unmap(...anchors[anchor]).map((p,i)=>p+offset[i]),[x,z]=map(u,v);
 return {anchor,x,z,y,u,v,u0:u-w/2,u1:u+w/2,v0:v-l,v1:v,w,l,map,unmap};
}
export const houses=[house('westDoor',LOW,3.02,1.76),house('eastDoor',LOW,2.16,1.43,{rotate:true,offset:[.13,.16]}),house('highDoor',HIGH,2.62,1.69,{rotate:true,offset:[.13,-.15]})];
const [fx,fz]=anchors.flowers;
export const planter={x0:fx-.66,x1:fx+.66,z0:fz-.40,z1:fz+.39};
export const treePositions=[
 {x:anchors.sakura[0]+.52,z:anchors.sakura[1]+.20,y:LOW,sz:2.92,r:.15,sakura:true},
 {x:-7.86,z:-3.50,y:LOW,sz:3.38,r:.24},{x:-4.77,z:-5.79,y:LOW,sz:3.58,r:.23},
 {x:2.09,z:-4.64,y:HIGH,sz:2.90,r:.18},{x:5.97,z:3.11,y:LOW,sz:2.75,r:.20},{x:8.17,z:-3.39,y:HIGH,sz:3.35,r:.22},
 {x:-5.57,z:5.84,y:LOW,sz:2.71,r:.18},
];
export const markers={
 entry:[-7.38,2.71],west:[-4.39,.71],bridge:[bridgeMid[0],bridgeMid[1]],
 stairs:stairPoint(-.96),top:stairPoint(-3.42),door:fromGrid(2.37,-4.98),east:fromGrid(4.10,-2.22)
};
export const route=[markers.entry,[-6.06,2.49],[-4.53,2.15],[-3.39,1.76],markers.bridge,[1.25,1.72],fromGrid(1.59,-.25),markers.stairs,
 stairPoint(-1.62),stairPoint(-2.34),markers.top,fromGrid(1.59,-4.19),markers.door];
export const eastPath=[fromGrid(1.59,-.25),fromGrid(3.55,-1.05),markers.east];
export function inBridge(x,z){return x>=bridge.x0&&x<=bridge.x1&&z>=bridge.z0&&z<=bridge.z1;}
export function inStairs(x,z){
 const [u,v]=toGrid(x,z);
 return v>=stair.back&&v<stair.front&&Math.abs(u-stair.u)<=stair.half;
}
export function support(x,z){
 if(inBridge(x,z))return LOW;
 const r=river(z);
 if(x>r.l&&x<r.r)return null;
 if(x<=r.l)return LOW;
 const [u,v]=toGrid(x,z);
 if(upperGrid(u,v))return HIGH;
 if(inStairs(x,z))return LOW+Math.min(stair.n-1,Math.floor((stair.front-v)/stepLength+1e-8))*rise;
 return LOW;
}
export const rails=[bridge.z0+.025,bridge.z1-.025].map(z=>({x0:bridge.x0+.025,x1:bridge.x1-.025,z0:z-.045,z1:z+.045}));
const solids=[...rails,planter,...treePositions.map(t=>({x0:t.x-t.r,x1:t.x+t.r,z0:t.z-t.r,z1:t.z+t.r}))];
export function houseHit(h,x,z,margin=0){
 const [u,v]=h.unmap(x,z);
 return margin?u>h.u0-margin&&u<h.u1+margin&&v>h.v0-margin&&v<h.v1+margin:
 diskHits({x0:h.u0-.073,x1:h.u1+.075,z0:h.v0-.062,z1:h.v1+.094},u,v);
}
export function canStand(x,z){
 const h=support(x,z);if(h===null||x<-8.8||x>7.2||z<-5.1||z>5.8)return false;
 const [sx,sy]=project(CAM,x,h,z);if(sx<23||sx>W-22||sy<59||sy>H-10)return false;
 const [u,v]=toGrid(x,z),d=Math.abs(u-stair.u);
 if(v<stair.front+.10&&v>stair.back+.022&&Math.abs(d-stair.half-stair.curb*.5)<stair.curb*.5+BODY_RADIUS-.025)return false;
 return supportsDisk(BODY_RADIUS+.027,(a,b)=>{const k=support(x+a,z+b);return k!==null&&Math.abs(k-h)<.292;})&&!solids.some(r=>diskHits(r,x,z))&&!houses.some(r=>houseHit(r,x,z));
}
export function player([x,z]){if(!canStand(x,z))throw Error('blocked checkpoint '+[x,z]);return {x,z,foot:support(x,z),dir:0,dist:0,moving:false};}
export function step(p,dx,dz){
 let moved=false;
 function push(a,b){
  if(!a&&!b||!canStand(p.x+a,p.z+b))return false;
  const h=support(p.x+a,p.z+b);if(Math.abs(h-p.foot)>.166)return false;
  p.x+=a;p.z+=b;p.foot=h;p.dist+=Math.hypot(a,b);p.dir=(Math.round(Math.atan2(a,b)/(Math.PI/4))+8)%8;
  moved=true;return true;
 }
 const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.029));
 for(let i=0;i<n;i++)if(!push(dx/n,dz/n)&&dx&&dz){push(dx/n,0);push(0,dz/n);}
 p.moving=moved;return moved;
}
export function place(p){
 if(inBridge(p.x,p.z))return '朱の橋';
 if(inStairs(p.x,p.z))return '石段';
 return p.x<river(p.z).x?'川向こうの小径':p.foot>LOW+.90?'上段の広場':'下段の路地';
}
export function distance(path,x,z){
 let d=1e4;
 for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i],u=b[0]-a[0],v=b[1]-a[1],t=clamp(((x-a[0])*u+(z-a[1])*v)/(u*u+v*v));
  d=Math.min(d,Math.hypot(x-a[0]-t*u,z-a[1]-t*v));
 }
 return d;
}
