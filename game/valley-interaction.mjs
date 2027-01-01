import {markedReach,preciseMarkedReach,markerNear} from './interaction-range.mjs?v=fieldAudit1';
import {foundations} from './foundation.mjs?v=walkAssist1';
import {SLUICE} from './sluice.mjs?v=valley17';
import {TEA,TRAIL_STONE,TEA_SEAT} from './valley-tea.mjs?v=oldRoadHint1';
import {sites,canWalk,terrain,step} from './world.mjs?v=walkAssist1';
import {gardenInspection} from './sawane-garden.mjs?v=sawaneGarden1';

// Horizontal world-space distance from the NPC's actual feet, shared by every NPC.
export const TALK_RADIUS=1.25;
const OBJECT_RADIUS=1.15;
const distance2=(p,x,z)=>(p.x-x)**2+(p.z-z)**2;
const farmer=Object.freeze({id:'farmer',label:'話す'}), host=Object.freeze({id:'host',label:'話す'});
const help=Object.freeze({id:'help-gate',label:'水門を開ける'}), water=Object.freeze({id:'water',label:'水門を調べる'});
const mirror=Object.freeze({id:'mirror',label:'鏡を調べる'});
const teaTray=Object.freeze({id:'tea',label:'お茶をいただく'});
const trailStone=Object.freeze({id:'trail-stone',label:'石を調べる'});
const mirrorSite=sites.find(s=>s.id==='mirror');
const roles={farmer,host};
const gateX=SLUICE.x-.31,gateSite={x:gateX,z:SLUICE.z,r:OBJECT_RADIUS};
const markerRadius=r=>r+1.25;
const mirrorLook={x:foundations.shrine.b.x,z:foundations.shrine.front+.31},gateLook={x:SLUICE.x+.55,z:SLUICE.z},teaLook={x:TEA.x-.115,z:TEA.z+.013};
const gateCanOpen=(story,state)=>story?state==='asked':state!=='helped';
const teaIsReady=(story,state,tea)=>story&&state==='helped'&&tea==='invited';

// A mark is a nearby visual cue, never permission to interact remotely.
// Hidden clues deliberately have no entry, even once the story makes them readable.
export function valleyMarkers(p,{story=false,state='unmet',tea='ready',visible=true}={}){
 if(!visible)return [];
 const near=(x,z,r)=>markerNear(p,{x,z},markerRadius(r));
 const ids=[];
 if(near(mirrorSite.x,mirrorSite.z,mirrorSite.r))ids.push('mirror');
 if((gateCanOpen(story,state)||state==='helped')&&near(gateX,SLUICE.z,OBJECT_RADIUS))ids.push('gate');
 if(teaIsReady(story,state,tea)&&near(TEA.x,TEA.z,TEA.r))ids.push('tea');
 return ids;
}

export function nearestTalk(p,cast){
 let nearest,limit=TALK_RADIUS**2;
 for(const [x,z,,role] of cast){
  const d=distance2(p,x,z);
  if(roles[role]&&d<=limit&&(!nearest||d<limit)){
   nearest=roles[role];limit=d;
  }
 }
 return nearest;
}

// Verify/plan the short automatic approach to the existing seat. Going via the stair
// avoids climbing over the tray or going through the farmhouse when starting farther away.
export function planTeaApproach(p,{cast=[],obstacles=null,garden=false,variant='ink'}={}){
 const seat={x:TEA_SEAT.x,z:TEA_SEAT.z},house=foundations.house;
 const entry={x:seat.x,z:house.treads[0].near+.12};
 const direct=Math.abs(p.x-seat.x)<.66||p.z<seat.z+.23;
 const routes=direct?[[seat],[entry,seat]]:[[entry,seat],[{x:entry.x,z:p.z},entry,seat]];
 for(const targets of routes){
  const q={x:p.x,z:p.z},path=[{...q}];let length=0,valid=true;
  for(const t of targets){
   const dx=t.x-q.x,dz=t.z-q.z,d=Math.hypot(dx,dz);
   if(d<.025)continue;
   const before={...q};
   step(q,dx/d,dz/d,d,variant,obstacles,cast,garden);
   if(Math.hypot(q.x-t.x,q.z-t.z)>.075){valid=false;break;}
   length+=Math.hypot(q.x-before.x,q.z-before.z);path.push({...q});
  }
  if(valid&&Math.hypot(q.x-seat.x,q.z-seat.z)<.075)return {path,length};
 }
 return null;
}
export function teaApproachPoint(route,progress){
 let remaining=Math.max(0,Math.min(1,progress))*route.length;
 for(let i=1;i<route.path.length;i++){
  const a=route.path[i-1],b=route.path[i],length=Math.hypot(b.x-a.x,b.z-a.z);
  if(remaining<=length){const u=remaining/(length||1);return {x:a.x+(b.x-a.x)*u,z:a.z+(b.z-a.z)*u};}
  remaining-=length;
 }
 return route.path.at(-1);
}

export function resolveValleyInteraction(p,{cast=[],story=false,state='unmet',tea='ready',garden=false,face,teaPath,clear}={}){
 if(!canWalk(p.x,p.z,.07,garden))return undefined;
 const person=nearestTalk(p,cast);
 const byBoard=markedReach(p,gateSite,markerRadius(OBJECT_RADIUS),face,OBJECT_RADIUS,gateLook,clear);
 if(byBoard&&gateCanOpen(story,state))return help;
 if(face&&byBoard&&state==='helped'&&(!person||preciseMarkedReach(p,gateSite,markerRadius(OBJECT_RADIUS),face,OBJECT_RADIUS,gateLook)))return water;
 // Talk remains omnidirectional in its original circle. A deliberately faced
 // marked object takes priority; merely walking near it does not steal dialogue.
 if(story&&state==='helped'&&teaIsReady(story,state,tea)){
  if(face&&markedReach(p,TEA,markerRadius(TEA.r),face,TEA.r,teaLook,clear)&&(!person||preciseMarkedReach(p,TEA,markerRadius(TEA.r),face,TEA.r,teaLook))){
   const route=teaPath?teaPath(p):planTeaApproach(p,{cast,garden});
   if(route)return {...teaTray,route};
  }
  if(!face&&!person&&p.x<=8.35&&p.z<TEA_SEAT.z+.33&&distance2(p,TEA.x,TEA.z)<=TEA.r**2)return teaTray;
 }
 if(person)return person;
 if(story&&state==='helped'&&(tea==='heard'||tea==='examined')&&distance2(p,TRAIL_STONE.x,TRAIL_STONE.z)<=TRAIL_STONE.r**2)return trailStone;
 if(byBoard&&state==='helped')return water;
 if(markedReach(p,mirrorSite,markerRadius(mirrorSite.r),face,mirrorSite.r,mirrorLook,clear))return mirror;
 if(garden&&terrain(p.x,p.z).type==='garden')return gardenInspection(p);
}
