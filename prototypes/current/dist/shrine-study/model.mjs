import {BODY_RADIUS,diskHits,supportsDisk} from '../contact.mjs';
import {project} from '../corner/render.mjs?v=shrine-sanctum1';
export const CAM='shrineSanctum',WATER=0,DRY=.25;
// Preserve the scene's authored coordinates and physically lengthen depth.
export const DEPTH_STRETCH=1.60;
export const worldZ=z=>z*DEPTH_STRETCH;
export const groundZ=z=>z/DEPTH_STRETCH;
export const walkDistance=(x,z)=>Math.hypot(x,worldZ(z));
export const clamp=x=>Math.max(0,Math.min(1,x));
export const mix=(a,b,t)=>a+(b-a)*t;
export const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
export const gates=[
 {x:0,z:5.27,post:1.16,r:.199,base:DRY,span:2.08,height:2.84,inner:false},
 {x:0,z:-4.71,post:1.57,r:.26,base:.43,span:2.80,height:4.13,inner:true},
];
export const lights=[
 {x:-2.42,z:5.40,y:.44,k:1.03},{x:2.44,z:5.35,y:.42,k:1.04},
 {x:-1.93,z:1.39,y:.25,k:.88},{x:1.95,z:1.43,y:.25,k:.88},
 {x:-1.81,z:-.75,y:.19,k:.78},{x:1.83,z:-.72,y:.19,k:.78},
 {x:-1.46,z:-4.12,y:.34,k:.72},{x:1.46,z:-4.12,y:.34,k:.72},
 {x:-2.19,z:-5.01,y:.34,k:.53},{x:2.18,z:-4.99,y:.34,k:.53},
 {x:-3.94,z:-5.47,y:.48,k:.82},{x:3.84,z:-5.64,y:.52,k:.84},
 {x:-6.22,z:-8.68,y:.94,k:.79},{x:5.94,z:-9.31,y:1.05,k:.88},
 {x:-2.16,z:-.12,y:.28,k:.89},{x:2.14,z:-.14,y:.28,k:.89},
 {x:-2.24,z:-2.38,y:.36,k:.83},{x:2.23,z:-2.40,y:.36,k:.83},
];
export const falls=[
 {x:-5.48,z:-6.52,y:3.38,w:.61},{x:-3.89,z:-9.91,y:5.1,w:.55},
 {x:.40,z:-13.24,y:5.35,w:1.26},{x:5.41,z:-7.66,y:3.87,w:.66},
 {x:3.72,z:-11.68,y:4.62,w:.45},
];
export function halfShallows(z){return 1.22+.46*Math.exp(-((z-1.6)**2)*.095)+.24*smooth((z-3.45)/1.75)-.24*smooth((-z-2.0)/1.65)+.06*Math.sin(z*1.28)+.77*Math.exp(-((z+.95)**2)/.94);}
export function bankHalf(z){return 6.39+.43*Math.cos(z*.47+.56)+.18*Math.sin(z*1.9);}
export function shore(x){return 5.01-.51*smooth((Math.abs(x)-1.7)/2.2)+.16*Math.sin(x*2.1);}
export function dryY(x,z){return .25+.022*Math.max(0,z-5.65)+.12*smooth((Math.abs(x)-1.69)/1.8);}
export function bankY(x,z){
 const side=smooth((Math.abs(x)-bankHalf(z)+.18)/1.25)*1.44;
 const end=smooth((-z-12.0)/1.8)*1.8;
 return Math.max(side,end,.28)+.19*Math.sin(x*2.92+z*1.34)*Math.sin(z*1.80);
}
export const fallPoint=(f,u,v)=>[
 f.x+f.w*.12*Math.sin(v*1.72)+u*f.w*.5*(.94-.23*Math.sin(v*Math.PI)+.35*v**4+.07*Math.cos(u*5+v*6)),
 Math.max(WATER+.019,f.y*(1-v*v)*.99-.021*u*v),
 f.z-.15+Math.sin(v*Math.PI*.51)*(.32+.21*v)+Math.sin(u*7+v*5)*.035*v
];
export const checkpoints={entry:[0,6.64],shallows:[0,.46],court:[0,-.98],approach:[0,-3.03]};
export const route=[checkpoints.entry,[0,4.34],[.26,3.20],checkpoints.shallows,[-.20,.45],[.11,-.28],checkpoints.court,checkpoints.approach];
const solids=gates.flatMap(g=>[-1,1].map(s=>({x0:s*g.post-g.r-.08,x1:s*g.post+g.r+.08,z0:g.z-g.r-.08,z1:g.z+g.r+.08})));
export const WATER_GATE_STOP=-3.76;
// Keep the old map study's stop. Only the sequel intro opens the existing
// inner gate, and the extension stays between its two stone foundations.
export const WATER_GATE_CROSS=gates[1].z-.16;
export const introRoute=[...route,[0,-3.64],[0,-4.36],[0,WATER_GATE_CROSS-.11]];
export const atWaterGate=(from,to)=>from.z>WATER_GATE_CROSS&&to.z<=WATER_GATE_CROSS&&Math.abs(to.x)<.62;
export const support=(x,z,open=false)=>{
 if(z>7.12||z<(open?WATER_GATE_CROSS-.41:WATER_GATE_STOP))return null;
 if(z<WATER_GATE_STOP&&Math.abs(x)>=.68)return null;
 if(z>=shore(x))return Math.abs(x)<1.72?dryY(x,z):null;
 return Math.abs(x)<halfShallows(z)?-.060:null;
};
export function canStand(x,z,open=false){
 if(support(x,z,open)===null||solids.some(r=>diskHits(r,x,z)))return false;
 const [sx,sy]=project(CAM,x,support(x,z,open),worldZ(z));
 return sy>40&&sy<414&&sx>23&&sx<637&&supportsDisk(BODY_RADIUS,(a,b)=>support(x+a,z+b,open)!==null);
}
export function player(p,open=false){
 const [x,z]=p;
 if(!canStand(x,z,open))throw Error('不正な開始地点 '+p);
 return {x,z,foot:support(x,z,open),dir:4,dist:0,moving:false};
}
export function step(p,dx,dz,open=false){
 const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.034));let moved=false;
 function go(x,z){
  if(!x&&!z||!canStand(p.x+x,p.z+z,open))return false;
  p.x+=x;p.z+=z;p.dist+=walkDistance(x,z);p.foot=support(p.x,p.z,open);p.dir=(Math.round(Math.atan2(x,worldZ(z))/(Math.PI/4))+8)%8;
  moved=true;return true;
 }
 for(let i=0;i<n;i++)if(!go(dx/n,dz/n)&&dx&&dz){go(dx/n,0);go(0,dz/n);}
 return p.moving=moved;
}
export function place(p){return p.z>gates[0].z+.24?'杉の参道':p.z<-2.44?'水上門の手前':p.z<-.18?'水鏡の広間':p.foot<0?'灯籠の浅瀬':'手前の鳥居';}
