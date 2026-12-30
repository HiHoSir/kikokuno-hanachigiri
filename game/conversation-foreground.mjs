// Keep the common foreground clearance system focused on conversation subjects.
// No additional targets during exploration or combat; no change to collision.
export function conversationForegroundTargets(scene,talk,partyRig,skirmish=false){
 if(!talk||skirmish)return [];
 const targets=[];
 const add=p=>{
  if(p&&Number.isFinite(p.x)&&Number.isFinite(p.z)&&!targets.some(q=>q.x===p.x&&q.z===p.z))targets.push(p);
 };
 if(partyRig?.root.visible&&partyRig.isReady())add(partyRig.root.position);
 const partner=scene.userData.npcFacing?.get(talk.npcId);
 if(partner?.enabled()&&partner.actor.visible)add(partner.position());
 return targets;
}
