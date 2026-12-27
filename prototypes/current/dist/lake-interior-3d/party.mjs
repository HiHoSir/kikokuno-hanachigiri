import {mountShirotae} from '../../../../game/tenyo-shirotae.mjs?v=shikigamiRide1';
import {createInteriorPartyTrail,partyCompanionIds} from '../../../../game/interior-party.mjs?v=interiorParty1';
import {toPlan,toWorld} from './plans.mjs?v=sawaneQuality1';
import {blocksResident} from './residents.mjs?v=partyPolish1';

// New party members register their approved field rig once here. The
// roster comes from the main game's shared character registry, not room IDs.
const models={shirotae:mountShirotae};
export function mountInteriorParty(scene,plan,residents,roster,contactShadow){
 const trail=createInteriorPartyTrail(),parts=[];
 const world=p=>{const [x,z]=toWorld(plan,p.x,p.z);return {x,z};};
 const room=p=>{const [x,z]=toPlan(plan,p.x,p.z);return {x,z};};
 const clear=p=>{const q=room(p);return plan.clear(q.x,q.z)&&!blocksResident(plan,residents,{x:Infinity,z:Infinity},q);};
 const height=p=>{const q=room(p);return plan.level(q.x,q.z)*plan.scale;};
 for(const id of partyCompanionIds(roster,Object.keys(models))){
  const rig=models[id](scene,()=>0,false,{party:true}),shadow=contactShadow();shadow.scale.set(.80,.61,1);
  rig.root.visible=false;shadow.visible=false;scene.add(shadow);parts.push({id,rig,shadow,last:null,yaw:Math.PI});
 }
 function reset(p,heading){
  if(!parts.length)return;
  trail.reset(world(p),heading,parts.length,clear);
  for(const part of parts){part.last=null;part.yaw=heading;part.rig.root.visible=false;part.shadow.visible=false;}
 }
 function update(p,heading,dt,time,qa=false){
  if(!parts.length)return [];
  const leader=world(p),occupied=[leader],debug=[];
  trail.push(leader);
  for(let i=0;i<parts.length;i++){
   const part=parts[i],q=trail.position(i+1);
   if(!q)continue;
   const dx=part.last?q.x-part.last.x:0,dz=part.last?q.z-part.last.z:0,d=Math.hypot(dx,dz);
   if(d>.0005)part.yaw=Math.atan2(dx,dz);else if(!part.last)part.yaw=heading;
   const floor=height(q),valid=clear(q),visible=valid&&occupied.every(o=>Math.hypot(o.x-q.x,o.z-q.z)>.20);
   part.rig.follow(q,floor,part.yaw,dt>0?d/dt:0,time,visible);
   part.shadow.position.set(q.x,floor+.028,q.z);part.shadow.visible=visible&&part.rig.isReady();
   if(visible)occupied.push(q);part.last=q;
   if(qa){const local=room(q);debug.push({id:part.id,x:local.x,z:local.z,height:floor,clear:valid,visible:part.rig.root.visible,ready:part.rig.isReady(),motion:part.rig.motion()});}
  }
  return debug;
 }
 return {reset,update,occlusionTargets:()=>parts.filter(p=>p.rig.root.visible).map(p=>p.rig.root.position)};
}
