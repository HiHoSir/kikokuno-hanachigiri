// Approved structure, 2026-12-23. X east, Z south; every passage can be
// traversed in both directions. Art, collision, light and props use this data.
const route=(id,width,points)=>Object.freeze({id,width,points:Object.freeze(points.map(Object.freeze))});
export const CLAY_APPROACH=route('entry',2.65,[[0,26],[0,21],[-.5,17]]);
export const CLAY_ROUTES=Object.freeze([
 route('west-mining',2.65,[[-.5,17],[-4,16],[-8,13],[-11,10],[-12,5],[-11,1],[-8,-2],[-7,-7],[-9,-10],[-7,-13],[-4,-15],[-3,-18],[0,-20]]),
 route('central',2.55,[[-.5,17],[0,12],[2,9],[1,5],[-2,1],[-1,-3],[1,-6],[0,-10],[-3,-13],[-4,-15],[-3,-18],[0,-20]]),
 route('east-water',2.6,[[-.5,17],[5,16],[9,13],[10,10],[9,6],[11,2],[10,-2],[7,-5],[8,-9],[7,-12],[4,-15],[3,-18],[0,-20]])
]);
export const CLAY_LINKS=Object.freeze([
 route('mine-link',2.3,[[-12,5],[-8,4],[-5,6],[1,5]]),
 route('water-link',2.3,[[1,-6],[4,-4.7],[7,-5]]),
 route('upper-link',2.2,[[-7,-7],[-4,-8.8],[0,-10]])
]);
const alcoves=[route('old-workings',2.0,[[-11,10],[-13,12],[-15,12]]),route('spring-bank',2.5,[[10,10],[12,9],[12,7]])];
const rooms=[
 [0,-19.9,7.7,8.4],[-.65,-11.7,4.2,3.8],[-14.5,12.9,3.45,3.55],[13,7,4.8,4.7],[-10.0,-1,3.0,2.9],[8,-9,2.8,2.5],[-.5,17,3.5,2.8]
];
const paths=[CLAY_APPROACH,...CLAY_ROUTES,...CLAY_LINKS,...alcoves];
const segments=paths.flatMap(p=>p.points.slice(1).map(([u,v],i)=>{
 const [x,z]=p.points[i],dx=u-x,dz=v-z;return {x,z,dx,dz,inv:1/(dx*dx+dz*dz),w:p.width};
}));
const clamp=t=>Math.min(1,Math.max(0,t));
const smooth=(a,b,t)=>{const k=clamp((t-a)/(b-a));return k*k*(3-2*k);};
const ellipse=(x,z,a,b,w,d)=>Math.min(w,d)*(1-Math.hypot((x-a)/w,(z-b)/d));
export const CLAY_SPRING=Object.freeze({x:13.35,z:6.85,rx:2.25,rz:2.55,y:.17});
// A separate shallow wet edge and a real deeper basin. Walking uses the same shape.
export function springRadius(x,z){
 const p=CLAY_SPRING,u=(x-p.x)/p.rx,v=(z-p.z)/p.rz,a=Math.atan2(v,u);
 return Math.hypot(u,v)/(1+.068*Math.sin(a*3+.4)+.043*Math.cos(a*5));
}
export function clayRim(x,z){
 let path=Infinity,rim=-Infinity;
 for(const s of segments){
  const t=clamp(((x-s.x)*s.dx+(z-s.z)*s.dz)*s.inv),d=Math.hypot(x-s.x-t*s.dx,z-s.z-t*s.dz);
  path=Math.min(path,d);rim=Math.max(rim,s.w-d);
 }
 for(const [a,b,w,d] of rooms)rim=Math.max(rim,ellipse(x,z,a,b,w,d));
 // Organic large-scale roughness without cutting through navigable centre lines.
 rim+=.24*Math.sin(x*1.34+z*.61)+.16*Math.cos(x*.77-z*1.58)+.09*Math.sin(z*3.4+x*.44);
 return {rim:Math.min(rim,z+27.0),path};
}
export function clayTerrain(x,z){
 const {rim,path}=clayRim(x,z);
 // Strong ledges and asymmetric faces; the exterior remains solid rock.
 const massif=6.25+.52*Math.sin(z*.42)+.44*Math.cos(x*.68)+.30*Math.sin(x*1.33+z*.94);
 const hill=1-smooth(-.9,1.18,rim);
 const shelf=.64*Math.sin(x*2.25+z*.62)+.46*Math.cos(x*1.4-z*2.6);
 const wall=Math.max(0,hill*(massif+shelf*smooth(.03,.65,hill)));
 const pool=springRadius(x,z),basin=.92*(1-smooth(.35,1.15,pool));
 const floor=.25+.075*Math.sin(x*.42+z*.38)+.052*Math.cos(z*.65-x*.28)+.30*smooth(9,25,z)+.12*smooth(0,-19,z);
 return {y:floor+wall-basin,path,wall,clay:.72+.24*Math.sin(x*.67+z*.42),crack:0,rim,pool};
}
// Torch fixtures are derived from the route's actual edge, not placed in rock.
const lampSeeds=[[-1.6,22],[1.4,17],[-6.8,15],[-11.8,10],[-13.45,5],[-9.8,1],[-7.6,-5],[-10.45,-10],[-2,12],[2.8,8],[2.5,4],[-1.8,-3],[2.4,-7],[1.4,-12],[5.8,15],[10.3,12],[8.0,8],[10.8,3],[9.3,-3],[9,-9],[6.2,-14],[-4.8,-18],[5.6,-19]];
export const CLAY_TORCHES=Object.freeze(lampSeeds.map(([x,z])=>{
 let best=null,cost=Infinity;
 // Choose a wall foot at a shallow elevation and avoid the walking centre.
 for(let dz=-1.4;dz<=1.41;dz+=.25)for(let dx=-1.4;dx<=1.41;dx+=.25){
  const X=x+dx,Z=z+dz,t=clayTerrain(X,Z);
  if(t.pool<1.26||t.wall>.65||t.rim>1.8)continue;
  const score=Math.hypot(dx,dz)*.8+Math.abs(t.rim-1.15)*1.4;
  if(score<cost){cost=score;best={x:X,z:Z};}
 }
 return Object.freeze(best??{x,z});
}));
export function clayLight(x,z){
 let light=0;
 for(const l of CLAY_TORCHES){const d=(x-l.x)**2+(z-l.z)**2;light=Math.max(light,Math.exp(-d/4.0));}
 // Keep the distant rock cool, even if a torch is in another corridor.
 return light;
}
