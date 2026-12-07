import {BODY_RADIUS,supportsDisk,diskHits} from '../contact.mjs';
export const Y=1.29, WATER=-.59, FALL_Z=-5.2, HEAD=3.55;
export const stair={z0:-4.26,z1:-7.76,n:15,top:3.70,half:.67};
export const stairX=z=>1.02+.44*Math.sin(Math.PI*Math.min(1,Math.max(0,(stair.z0-z)/(stair.z0-stair.z1))));
export const stairHeight=z=>Y+(stair.top-Y)*Math.max(0,Math.min(stair.n,Math.floor((stair.z0-z)/(stair.z0-stair.z1)*stair.n+1e-7)))/stair.n;
export const topSpot=[.27,-8.55];

export function fallingPoint(s,u){
 const band=Math.max(0,Math.min(1,s)),t=Math.max(0,Math.min(1,u));
 const width=.63-.12*Math.sin(t*Math.PI)+.28*t**4;
 return [waterCenter+(2*band-1)*width+.055*Math.sin(t*5.5),HEAD-(HEAD-WATER-.021)*(t*.40+t*t*.60),
   FALL_Z+.018+.16*t+.36*t*t+.105*Math.sin(band*19+2*t)*t];
}
export const rows=Object.freeze([
 [-12,-2.47,1.43],[-8,-2.05,1.37],[-5.2,-1.81,1.46],[-4.3,-1.82,1.57],[-3.35,-1.67,1.52],
 [-2.65,-1.90,1.64],[-1.74,-1.76,1.67],[-.72,-1.91,1.70],[-.10,-1.67,1.82],
 [.75,-1.42,1.74],[1.48,-1.36,1.93],[2.24,-1.21,1.92],[3.30,-1.37,2.22],
 [4.60,-1.59,2.51],[5.45,-1.70,2.61],[6.8,-1.87,2.74],[9,-2.23,2.48],[13,-2.5,2.63]
]);
export function river(z){
 let j=rows.findIndex(r=>r[0]>=z);
 if(j<=0)j=j===0?1:rows.length-1;
 const a=rows[j-1],b=rows[j],t=Math.max(0,Math.min(1,(z-a[0])/(b[0]-a[0])));
 const x=a[1]+(b[1]-a[1])*t,w=a[2]+(b[2]-a[2])*t;
 return {x,w,l:x-w,r:x+w};
}
export const waterCenter=river(FALL_Z).x;
export const bridge={x0:-4.58,x1:1.31,z0:-2.06,z1:-.65,y:Y};
export const start=[1.82,2.70];
export const stops={west:[-5.13,-1.34],bridge:[-1.62,-1.34],falls:[.99,-3.92],south:start,top:topSpot};
export const tour=[start,[1.83,1.4],[1.55,.28],[1.70,-1.34],stops.bridge,stops.west,[-5.04,-2.73],[-4.75,-3.74]];
export const climb=[[.99,-3.92],[stairX(-4.30),-4.30],...[ -5.06,-5.92,-6.75,-7.36,-7.84].map(z=>[stairX(z),z]),[.83,-8.23],topSpot];
export const trees=[
 [-6.8,-4.8,3.2],[-7.3,-2.8,3.0],[-5.54,-4.56,2.35],[-7.8,.1,3.2],[-7.4,2.8,2.83],[-8.05,4.5,2.89],
 [3.94,-6.18,2.9],[3.34,-5.98,2.31],[3.91,-3.96,3.72],[5.28,-3.73,3.1],[6.15,-2.17,3.52],
 [4.86,-1.88,3.15],[6.5,.30,3.8],[4.91,.31,3.35],[5.88,1.78,3.01],[5.02,2.08,2.63],[6.82,3.2,2.56],
 [5.3,4.05,2.8],[6.17,4.35,3.15],[-6.5,5.35,2.35],[-6.9,6.0,3.07],
];
export function edges(z,side){const r=river(z);return side<0?r.l:r.r;}
export function pathWidth(z,side){return (side<0?2.76:2.9)+.18*Math.cos(z*1.13+.2*side);}
export const outerHeight=(z,side)=>Y+.64+.39*Math.cos(z*.69+.65*side);
export function onBridge(x,z){return x>=bridge.x0&&x<=bridge.x1&&z>=bridge.z0+.078&&z<=bridge.z1-.078;}
function isLand(x,z){
 if(z<-4.73||z>4.72)return false;
 const {l,r}=river(z);
 return (x<=l&&x>=l-pathWidth(z,-1))||(x>=r&&x<=r+pathWidth(z,1));
}
export function support(x,z){
 if(z<stair.z0&&z>=stair.z1&&Math.abs(x-stairX(z))<=stair.half)return stairHeight(z);
 if(z<stair.z1&&z>=-11.65&&x>=river(z).r+.05&&x<=3.55)return stair.top;
 return onBridge(x,z)||isLand(x,z)?Y:null;
}
const posts=[bridge.x0+.14,-3.18,-1.56,-.14,bridge.x1-.15];
export const bridgePosts=posts.flatMap(x=>[bridge.z0+.06,bridge.z1-.06].map(z=>({x,z})));
const solids=[
 ...bridgePosts.map(({x,z})=>({x0:x-.065,x1:x+.065,z0:z-.065,z1:z+.065})),
 ...[bridge.z0+.055,bridge.z1-.055].map(z=>({x0:bridge.x0,x1:bridge.x1,z0:z-.026,z1:z+.026})),
 ...trees.map(([x,z])=>({x0:x-.11,x1:x+.11,z0:z-.11,z1:z+.11})),
];
export function canStand(x,z){
 const h=support(x,z);return h!==null&&supportsDisk(BODY_RADIUS+.035,(dx,dz)=>{const k=support(x+dx,z+dz);return k!==null&&Math.abs(h-k)<.35;})&&!solids.some(b=>diskHits(b,x,z));
}
export function player(x,z){if(!canStand(x,z))throw Error('unsafe spawn '+x+','+z);return {x,z,foot:support(x,z),dist:0,moving:false,dir:0};}
export function step(p,dx,dz){
 let moved=false;
 const push=(a,b)=>{
  if(a*a+b*b<1e-10||!canStand(p.x+a,p.z+b))return false;
  const h=support(p.x+a,p.z+b);if(Math.abs(h-p.foot)>.22)return false;
  p.x+=a;p.z+=b;p.foot=h;p.dist+=Math.hypot(a,b);p.dir=(Math.round(Math.atan2(a,b)/(Math.PI/4))+8)%8;
  moved=true;return true;
 };
 const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.024)),x=dx/n,z=dz/n;
 for(let i=0;i<n;i++)if(!push(x,z)&&x&&z){push(x,0);push(0,z);}
 p.moving=moved;return moved;
}
export function place(p){return p.z<stair.z1?'滝口の岩棚':p.z<stair.z0&&p.foot>Y?'岩段の登り道':onBridge(p.x,p.z)?'木橋':p.x<river(p.z).x?'西岸':'東岸';}
