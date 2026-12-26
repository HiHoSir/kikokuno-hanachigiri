// One facing policy for every ordinary 3D NPC. Scene builders register their
// actor, unique story id and authored (or patrol) idle heading. No camera dependency.
export function npcFacingYaw(current,home,from,hero,active,dt=0,reduce=false){
 const dx=hero.x-from.x,dz=hero.z-from.z;
 const target=active&&Math.hypot(dx,dz)>1e-5?Math.atan2(dx,dz):home;
 const delta=Math.atan2(Math.sin(target-current),Math.cos(target-current));
 return current+delta*(reduce?1:1-Math.exp(-7*Math.max(0,Math.min(dt,.085))));
}
export function registerNpcFacing(scene,id,actor,home,{position=()=>actor.position,enabled=()=>true}={}){
 const rows=scene.userData.npcFacing??=new Map();
 rows.set(id,{actor,home,position,enabled});
}
export function updateNpcFacing(scene,hero,partner,dt,reduce=false){
 if(!hero)return;
 for(const [id,row] of scene.userData.npcFacing??[]){
  if(!row.enabled())continue;
  const {actor,home,position}=row;
  actor.rotation.y=npcFacingYaw(actor.rotation.y,typeof home==='function'?home():home,position(),hero,id===partner,dt,reduce);
 }
}
