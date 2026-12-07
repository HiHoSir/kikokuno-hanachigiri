import {project,W,H,S,OX,OY} from '../corner/render.mjs?v=pass1';
import {cameras} from '../webgl/camera.mjs?v=pass1';
import {BODY_RADIUS,supportsDisk} from '../contact.mjs';
export const CAM='cloudPass';
export const minZ=-2.73,maxZ=8.55;
export const clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t;
export const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
const bands=[
 [-3.2,2.77,-.35],[-1.76,2.77,.21],[-1.31,2.77,1.17],[-.84,2.77,2.13],[-.35,2.77,2.48],
 [.32,2.77,2.57],[.86,2.65,2.34],[1.40,2.045,1.91],[2.00,1.83,.81],[2.83,1.55,.20],
 [3.90,1.27,-.33],[5.15,.80,-.54],[6.82,.20,-.63],[8.57,-.21,-.44],
];
function band(z,k,curve=false){
 let i=bands.findIndex(a=>a[0]>z);
 if(i===0)return bands[0][k];if(i<0)return bands.at(-1)[k];
 const a=bands[i-1],b=bands[i],t=clamp((z-a[0])/(b[0]-a[0]));
 return mix(a[k],b[k],curve?t*.72+smooth(t)*.28:t);
}
export const edge=z=>band(z,2,true);
export const left=z=>-5.80-.71*smooth((z+1)/7)+.13*Math.sin(z*.56);
export const ground=(x,z)=>band(z,1)+.44*smooth((-x-1.27)/2.68)*smooth((2.05-z)/1.70);
export const check={entry:[-1.66,6.82],middle:[-1.06,1.62],lookout:[.93,.28],far:[-3.77,.15]};
export const markers={entry:check.entry,middle:check.middle,lookout:check.lookout,far:[-3.34,.61]};
export const route=[check.entry,[-1.51,5.90],[-1.44,5.15],[-1.33,4.20],[-1.28,3.67],[-1.10,2.83],[-1.01,2.01],check.middle,[-.84,1.10],[-.47,.66],[.18,.44],check.lookout];
export const farRoute=[[-.47,.66],[-.96,.55],[-1.31,.42],[-2.19,.34],[-2.81,.24],check.far];
export const cairn={x:-2.00,z:2.85,r:.24};
export const outcrop=[
 {x:-1.99,z:1.52,s:.48,h:1.37},{x:-2.50,z:1.61,s:.52,h:1.30},{x:-2.14,z:2.16,s:.36,h:.75},
 {x:-3.36,z:1.78,s:.58,h:1.64},{x:-4.03,z:1.29,s:.47,h:1.13},
 {x:-2.39,z:-.69,s:.66,h:1.48},{x:-2.94,z:-.83,s:.60,h:1.38},{x:-3.54,z:-1.19,s:.62,h:1.52},
 {x:-.40,z:4.11,s:.30,h:.50},{x:-.48,z:5.60,s:.30,h:.63},
];
export const trees=[
 {x:-.98,z:-.71,h:2.04,r:.17,lean:true},
 {x:-4.50,z:5.21,h:4.23,r:.35,lean:true},{x:-5.20,z:3.12,h:3.31,r:.22},
 {x:-4.33,z:.74,h:2.72,r:.19},{x:-4.71,z:-.46,h:2.61,r:.20},
 {x:-5.03,z:-1.21,h:2.97,r:.24},{x:-4.25,z:-2.04,h:2.44,r:.19},{x:-2.98,z:-2.30,h:2.45,r:.18},
 {x:-3.63,z:4.02,h:2.02,r:.19},
];
export const railA=[.82,-1.25],railB=[1.91,-.94];
const blocked=[cairn,...trees,...outcrop.map(a=>({...a,r:a.s*.63}))];
export function distanceTo(a,b,x,z){
 const u=b[0]-a[0],v=b[1]-a[1],n=u*u+v*v,t=n?clamp(((x-a[0])*u+(z-a[1])*v)/n):0;
 return Math.hypot(x-a[0]-t*u,z-a[1]-t*v);
}
export function distancePath(path,x,z){
 return Math.min(...path.slice(1).map((v,i)=>distanceTo(path[i],v,x,z)));
}
export function support(x,z){
 if(z<minZ||z>maxZ||x<left(z)||x>edge(z))return null;
 return ground(x,z);
}
export function canStand(x,z){
 const y=support(x,z);if(y===null||x<-4.58||z<-1.98||z>7.64)return false;
 const [sx,sy]=project(CAM,x,y,z);
 if(sx<25||sx>W-23||sy<50||sy>H-11)return false;
 if(distanceTo(railA,railB,x,z)<BODY_RADIUS+.069)return false;
 if(blocked.some(a=>Math.hypot(x-a.x,z-a.z)<a.r+BODY_RADIUS))return false;
 return supportsDisk(BODY_RADIUS+.035,(a,b)=>support(x+a,z+b)!==null);
}
export function player([x,z]){
 if(!canStand(x,z))throw Error('通れない地点 '+[x,z]);
 return {x,z,foot:ground(x,z),dir:4,dist:0,moving:false};
}
export function step(p,dx,dz){
 let moved=false;
 function go(a,b){
  if(!a&&!b||!canStand(p.x+a,p.z+b))return false;
  p.x+=a;p.z+=b;p.foot=ground(p.x,p.z);p.dist+=Math.hypot(a,b);p.dir=(Math.round(Math.atan2(a,b)/(Math.PI/4))+8)%8;moved=true;return true;
 }
 const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.025));
 for(let i=0;i<n;i++)if(!go(dx/n,dz/n)&&dx&&dz){go(dx/n,0);go(0,dz/n);}
 return p.moving=moved;
}
export const place=p=>p.x>.15&&p.z<1.35?'雲海の見晴らし台':p.x<-2.30&&p.z<1.10?'尾根の松林':p.z>3.08?'峠の登り坂':p.z>2.15?'積み石の道':'岩肩の曲がり';
export function fromImage(u,v,y){
 const c=cameras[CAM],a=(u-OX)/S,b=((OY-v)/S-y*c.up[1])/Math.sin(c.pitch*Math.PI/180);
 return [a*c.right[0]+b*c.right[2],a*c.right[2]-b*c.right[0]];
}
export const datum=[
 ['entry','入口',[138,380],check.entry,[5,-22]],
 ['cairn','積み石',[199,244],[cairn.x,cairn.z],[-43,-16]],
 ['bend','岩肩',[264,202],check.middle,[6,10]],
 ['lookout','見晴らし台',[359,173],check.lookout,[5,11]],
 ['farTrail','奥の松林',[175,108],check.far,[7,-19]],
].map(([id,title,image,[x,z],offset])=>({id,title,image,offset,world:[x,ground(x,z),z],reprojected:fromImage(...image,ground(x,z))}));
