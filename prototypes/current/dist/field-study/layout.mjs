import {project,W,H} from '../corner/render.mjs?v=field1';
import {BODY_RADIUS,diskHits,supportsDisk} from '../contact.mjs';
export const CAM='fieldMap',WATER=-.25,BANK=.90;
export const clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t;
export const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
export const rows=[[-21,6.3,.65],[-10,6.05,.56],[-7,5.63,.64],[-5.30,4.96,.72],[-3.45,4.17,.82],[-2.15,3.73,.79],[-.80,3.22,.77],[.29,3.04,.83],[1.32,3.83,1.07],[2.45,5.22,1.49],[3.62,6.75,1.83],[5.20,8.50,2.23],[10,11.1,2.63],[23,16.2,3.02]];
export function river(z){
 let j=rows.findIndex(a=>a[0]>z);
 if(j===0)j=1;else if(j<0)j=rows.length-1;
 const a=rows[j-1],b=rows[j],t=clamp((z-a[0])/(b[0]-a[0])),u=.70*t+.30*smooth(t);
 const x=mix(a[1],b[1],u),w=mix(a[2],b[2],t);
 return {x,w,l:x-w,r:x+w};
}
export function waterLevel(z){return WATER+.56*smooth((-z-.93)/1.4)+.56*smooth((-z-2.29)/.77)+.65*smooth((-z-3.47)/.95);}
export function shelf(x,z){
 const north=2.78*smooth((-z-.63)/4.38),village=.28*smooth((-x-1.45)/2.34)*(1-.80*smooth((z-.64)/2.2)),
  east=.17*smooth((x-3.80)/1.65)*smooth((-z-.7)/2.8),
  roll=.025*Math.sin(x*2.8+z*1.1)*Math.sin(z*1.75),sand=.14*smooth((x-4.8)/1.16)*smooth((z-.15)/1.04);
 return BANK+(x<river(z).x?north+village:east-sand+waterLevel(z)-WATER)+roll;
}
export const bridge={x0:1.94,x1:4.35,z0:-.095,z1:.714,y:.927};
export const rail=[bridge.z0+.043,bridge.z1-.041].map(z=>({x0:bridge.x0+.068,x1:bridge.x1-.064,z0:z-.037,z1:z+.037}));
const home=(x,z,w,l)=>({x,z,w,l,y:shelf(x,z),x0:x-w/2,x1:x+w/2,z0:z-l,z1:z});
export const houses=[home(-4.68,-.34,.95,.72),home(-3.54,-.60,.94,.67),home(-5.11,.53,.82,.63)];
export const trees=[
 [-5.62,-.05,.93],[-4.98,1.06,.77],[-5.82,-.85,1.40],[-6.12,2.26,1.61],
 [-3.06,2.03,1.34],[-3.59,2.61,1.51],[-2.72,3.81,1.31],[-3.23,4.83,1.55],[-2.13,5.21,1.09],
 [-.55,4.70,.99],[1.95,4.71,1.30],[2.21,3.92,1.16],[2.91,4.72,1.58],
 [1.25,-.23,1.03],[1.88,-1.01,1.10],[1.86,-2.19,1.16],
 [-2.66,-1.21,1.12],[-3.05,-2.43,1.32],[-1.25,-3.33,1.18],[-1.9,-4.48,1.25],[1.53,-4.76,1.22],
 [5.00,-1.10,1.30],[5.64,-.90,1.16],[6.23,-.52,.91],[6.72,.18,.77],[6.80,1.43,1.12],
 [6.87,-3.20,1.25],[5.66,-3.00,1.12],[-5.92,-3.25,1.13],[-5.28,-4.37,1.24],
].map(([x,z,h],i)=>({x,z,h,y:shelf(x,z),r:h*.092,pink:i===1||i===24}));
export const obstacles=[
 {x:-1.53,z:-1.36,r:.38,h:.63},{x:-1.57,z:-2.27,r:.50,h:.72},{x:-1.75,z:-3.06,r:.52,h:1.12},
 {x:1.55,z:-2.68,r:.53,h:.81},{x:1.81,z:-3.15,r:.66,h:1.12},{x:1.40,z:-3.75,r:.49,h:.82},
 {x:1.86,z:2.32,r:.35,h:.39},{x:-3.7,z:1.53,r:.27,h:.21},{x:6.32,z:1.60,r:.30,h:.23},
];
export const ridges=[{x:-3.22,z:-3.12,w:1.44,d:1.95},{x:1.87,z:-3.88,w:1.27,d:1.44},{x:-5.20,z:-2.17,w:1.12,d:1.75},{x:5.96,z:-4.22,w:1.56,d:1.50}];
export const marks={entry:[.24,5.44],fork:[-.32,.85],village:[-4.15,.21],pass:[.36,-2.96],bridge:[3.06,.31],bank:[5.82,.99]};
export const trunk=[marks.entry,[.12,4.05],[.01,2.71],[-.26,1.57],marks.fork];
export const branches={
 village:[marks.fork,[-1.23,.72],[-2.27,.49],[-3.17,.43],marks.village],
 pass:[marks.fork,[-.51,.23],[-.73,-.49],[-.57,-1.01],[.18,-1.57],[.51,-2.06],[-.37,-2.45],[.02,-2.75],marks.pass],
 bank:[marks.fork,[.61,.46],[1.52,.29],[2.05,.31],marks.bridge,[4.16,.31],[4.73,.37],[5.31,.61],marks.bank],
};
export const names={village:'山里の入口',pass:'峠口の高台',bank:'川辺の砂地'};
export const ref=[
 ['entry','入口',[304,396],[5,-22]],['fork','分かれ道',[311,256],[6,11]],['village','山里',[150,202],[-32,-20]],
 ['pass','峠口',[367,94],[8,-15]],['bridge','木橋',[460,256],[-29,-22]],['bank','川辺',[573,297],[6,12]],
];
export function dist(a,b,x,z){
 const u=b[0]-a[0],v=b[1]-a[1],t=clamp(((x-a[0])*u+(z-a[1])*v)/Math.max(.0001,u*u+v*v));
 return Math.hypot(x-a[0]-u*t,z-a[1]-v*t);
}
export function pathDist(path,x,z){
 let d=99;for(let i=1;i<path.length;i++)d=Math.min(d,dist(path[i-1],path[i],x,z));return d;
}
export const nearestRoad=(x,z)=>Math.min(pathDist(trunk,x,z),...Object.values(branches).map(a=>pathDist(a,x,z)));
export const onBridge=(x,z)=>x>=bridge.x0&&x<=bridge.x1&&z>=bridge.z0&&z<=bridge.z1;
export function support(x,z){
 if(onBridge(x,z))return bridge.y;
 const r=river(z);if(x>r.l&&x<r.r)return null;
 return shelf(x,z);
}
export function canStand(x,z){
 const y=support(x,z);if(y===null||x< -6.18||x>7.0||z< -3.76||z>5.94)return false;
 const [a,b]=project(CAM,x,y,z);
 if(a<22||a>W-24||b<62||b>H-10)return false;
 if((x>river(z).r)&&z<-.13&&x<4.7)return false;
 if(nearestRoad(x,z)>.75&&ridges.some(t=>Math.hypot((x-t.x)/t.w,(z-t.z)/t.d)<1.03))return false;
 if([...rail,...houses].some(h=>diskHits(h,x,z)))return false;
 if(trees.some(t=>Math.hypot(t.x-x,t.z-z)<t.r+BODY_RADIUS)||obstacles.some(t=>Math.hypot(t.x-x,t.z-z)<t.r+BODY_RADIUS))return false;
 return supportsDisk(BODY_RADIUS+.023,(a,b)=>{const h=support(x+a,z+b);return h!==null&&Math.abs(h-y)<.325;});
}
export function player([x,z]){
 if(!canStand(x,z))throw Error('通れない地点 '+[x,z]);
 return {x,z,foot:support(x,z),dir:4,dist:0,moving:false};
}
export function step(p,dx,dz){
 let moved=false;const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.027));
 const go=(a,b)=>{
  if(!a&&!b||!canStand(p.x+a,p.z+b))return false;
  const y=support(p.x+a,p.z+b);if(Math.abs(y-p.foot)>.155)return false;
  p.x+=a;p.z+=b;p.foot=y;p.dist+=Math.hypot(a,b);p.dir=(Math.round(Math.atan2(a,b)/(Math.PI/4))+8)%8;moved=true;return true;
 };
 for(let i=0;i<n;i++)if(!go(dx/n,dz/n)&&dx&&dz){go(dx/n,0);go(0,dz/n);}
 return p.moving=moved;
}
export function place(p){
 if(onBridge(p.x,p.z))return '木橋';
 for(const k of ['village','pass','bank'])if(Math.hypot(p.x-marks[k][0],p.z-marks[k][1])<.78)return names[k];
 if(Math.hypot(p.x-marks.fork[0],p.z-marks.fork[1])<.43)return '三つの道の分かれ目';
 if(p.x>river(p.z).r)return '対岸の小径';
 if(p.z<-.55)return '峠へ登る坂';
 return '花渡りの草原';
}
