// Visible marker distance is the inspection distance when the actor faces it.
// A generous forward cone accommodates touch-stick rotation and diagonals.
export const MARK_REACH=Object.freeze({foothill:2.5,lake:2.35,earth:2.55,world:4,shrine:2.35,island:2.35});
export const markerNear=(p,target,range)=>Math.hypot(p.x-target.x,p.z-target.z)<=range+1e-6;
export function facingTarget(p,face,target){
 const dx=target.x-p.x,dz=target.z-p.z,d=Math.hypot(dx,dz);
 if(d<.22)return true;
 const f=Math.hypot(face?.[0]??0,face?.[1]??0);
 return f>.001&&(dx*face[0]+dz*face[1])/(d*f)>=.34; // about 70 degrees either side
}
export function markedReach(p,target,range,face,legacy=target.r??range,look=target){
 // Callers without a bearing are geometry/prototype checks; keep their original close reach.
 return face?markerNear(p,target,range)&&facingTarget(p,face,look):markerNear(p,target,legacy);
}
