// Ordinary visible markers use proximity, not a required character bearing.
// Precise item discovery retains its own original bearing and radius.
export const MARK_REACH=Object.freeze({foothill:2.5,lake:2.35,earth:2.55,world:4,shrine:2.35,island:2.35});
export const markerNear=(p,target,range)=>Math.hypot(p.x-target.x,p.z-target.z)<=range+1e-6;
export function facingTarget(p,face,target){
 const dx=target.x-p.x,dz=target.z-p.z,d=Math.hypot(dx,dz);
 if(d<.22)return true;
 const f=Math.hypot(face?.[0]??0,face?.[1]??0);
 return f>.001&&(dx*face[0]+dz*face[1])/(d*f)>=.34; // about 70 degrees either side
}
export function preciseMarkedReach(p,target,range,face,legacy=target.r??range,look=target){
 // Callers without a bearing are geometry/prototype checks; keep their original close reach.
 return face?markerNear(p,target,range)&&facingTarget(p,face,look):markerNear(p,target,legacy);
}

// Clear the short newly enabled line of reach, leaving only the target's own
// final footprint untouched. Sample the obstacle index (which checks points,
// not a swept segment); this cannot activate through an intervening wall.
export function unobstructedInteraction(p,target,obstacles,clearEnd=.35){
 const dx=target.x-p.x,dz=target.z-p.z,d=Math.hypot(dx,dz);
 if(!obstacles?.blocks||d<.01)return true;
 const length=Math.max(0,d-clearEnd),n=Math.ceil(length/.12);
 for(let i=1;i<=n;i++){
  const t=length*i/n/d;
  if(obstacles.blocks(p.x,p.z,p.x+dx*t,p.z+dz*t,.06))return false;
 }
 return true;
}
export function markedReach(p,target,range,face,legacy=target.r??range,look=target,clear){
 // Bearing-less geometry/prototype checks retain their original close reach.
 // Preserve deliberate front-facing inspection; a new rear/side interaction
 // must also have an unoccluded nearby line to the existing anchor.
 if(!face)return markerNear(p,target,legacy);
 return markerNear(p,target,range)&&(facingTarget(p,face,look)||!clear||clear(p,target));
}
