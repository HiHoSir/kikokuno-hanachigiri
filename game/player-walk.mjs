// Input-only assistance. Existing authored terrain and scripted motion retain
// their collision margins. This radius is 44.7% of Hizuki's neutral mesh width.
export const PLAYER_FOOT_RADIUS=.13;
export const MAX_CORNER_NUDGE=PLAYER_FOOT_RADIUS*.5;
export const NPC_PASS_DELAY=.65;
export function createNpcPassage(){
 let zone=null,id=null,elapsed=0,dt=0,seen=null;
 const reset=()=>{zone=null;id=null;elapsed=0;dt=0;seen=null;};
 return {reset,begin(nextZone,seconds){
  if(zone!==nextZone){reset();zone=nextZone;}
  dt=Math.max(0,Math.min(.1,seconds));seen=null;
 },note(target){
  const pass=target===id&&elapsed+1e-8>=NPC_PASS_DELAY;
  // Preserve the ongoing contact instead of letting a second NPC steal it.
  if(seen===null||target===id)seen=target;
  return pass;
 },finish(){
  if(seen===null){id=null;elapsed=0;}
  else if(id!==seen){id=seen;elapsed=dt;}
  else elapsed+=dt;
 }};
}
export const playerObstaclePolicy=(contact=null)=>({footRadius:PLAYER_FOOT_RADIUS,npcContact:target=>contact?.note(target)??false});
export function playerObstacleIndex(index,policy){
 return index?{size:index.size,blocks:(ax,az,x,z,r=.16)=>index.blocks(ax,az,x,z,r,policy)}:index;
}
// Every attempted offset is evaluated using the existing region walker,
// including its sweep and slope constraints. A trial must clear an actual
// corner AND make forward progress; a solid wall can never accumulate drift.
export function walkWithAssist(p,u,v,length,move,trialMove=move){
 const mag=Math.hypot(u,v);if(!mag||!Number.isFinite(length)||length<=0)return 0;
 u/=mag;v/=mag;
 const start={x:p.x,z:p.z},travel=move(p,u,v,length);
 const progress=(p.x-start.x)*u+(p.z-start.z)*v;
 if(progress>=length*.12||travel>length*.20||length-travel<.018)return travel;
 const budget=length-travel,max=Math.min(MAX_CORNER_NUDGE,budget*.45);
 if(max<.006)return travel;
 let best=null;
 for(const side of [-1,1])for(const nudge of [max*.5,max]){
  const q={x:p.x,z:p.z},sideU=-v*side,sideV=u*side;
  const lateral=trialMove(q,sideU,sideV,nudge);
  if(lateral<nudge-.001||Math.abs((q.x-p.x)*sideU+(q.z-p.z)*sideV-nudge)>.002)continue;
  const before={...q},remaining=budget-lateral,forward=trialMove(q,u,v,remaining);
  const advance=(q.x-before.x)*u+(q.z-before.z)*v;
  const shift=Math.abs((q.x-p.x)*sideU+(q.z-p.z)*sideV);
  if(advance<remaining*.82||shift>MAX_CORNER_NUDGE+.001||lateral+forward>budget+1e-6)continue;
  if(!best||advance>best.advance)best={q,advance,distance:lateral+forward};
 }
 if(!best)return travel;
 p.x=best.q.x;p.z=best.q.z;
 return travel+best.distance;
}
