// The visual trickles and damp rock pigment use the same small downhill
// centre lines on the west bank. These do not open a walkable water surface.
import {fieldBrook} from './northeast-field.mjs?v=lakeInteriorFix1';
export const FOOTHILL_SEEP_SITES=Object.freeze([[-5.8,1.85],[-3.35,1.7]].map(Object.freeze));
export function foothillSeepPoint(z,start,u){
 const Z=z+.10*u+.07*Math.sin(u*5),r=start*(1-u)+.45*u,b=fieldBrook(0,Z);
 return {x:b.center-r,z:Z,halfWidth:.008+.052*Math.sin(Math.PI*Math.pow(u,.65))+.022*u};
}
export const FOOTHILL_SEEP_PATHS=Object.freeze(FOOTHILL_SEEP_SITES.map(([z,start])=>Object.freeze(
 Array.from({length:21},(_,i)=>Object.freeze(foothillSeepPoint(z,start,i/20))))));
export function foothillSeepDistance(x,z){
 if(x<-13||x>-6||z<-7||z>-2)return Infinity;
 let best=Infinity;
 for(const path of FOOTHILL_SEEP_PATHS)for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i],dx=b.x-a.x,dz=b.z-a.z;
  const k=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz)));
  const d=Math.hypot(x-a.x-dx*k,z-a.z-dz*k)-(a.halfWidth+(b.halfWidth-a.halfWidth)*k);
  best=Math.min(best,d);
 }
 return best;
}
