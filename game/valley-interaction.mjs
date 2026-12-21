import {VALLEY_EXIT} from './valley-trail.mjs?v=valley20';
import {SLUICE} from './sluice.mjs?v=valley17';
import {TEA,TRAIL_STONE} from './valley-tea.mjs?v=valley20';
import {sites,canWalk,terrain} from './world.mjs?v=sawaneGarden1';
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
const exit=Object.freeze({id:'valley-exit',label:'古道を抜ける'});
const mirrorSite=sites.find(s=>s.id==='mirror');
const roles={farmer,host};
const gateX=SLUICE.x-.31;
const gateCanOpen=(story,state)=>story?state==='asked':state!=='helped';
const teaIsReady=(story,state,tea)=>story&&state==='helped'&&tea==='invited';

// A mark is a nearby visual cue, never permission to interact remotely.
// Hidden clues deliberately have no entry, even once the story makes them readable.
export function valleyMarkers(p,{story=false,state='unmet',tea='ready',visible=true}={}){
 if(!visible)return [];
 const near=(x,z,r)=>distance2(p,x,z)<=(r+1.25)**2;
 const ids=[];
 if(near(mirrorSite.x,mirrorSite.z,mirrorSite.r))ids.push('mirror');
 if((gateCanOpen(story,state)||state==='helped')&&near(gateX,SLUICE.z,OBJECT_RADIUS))ids.push('gate');
 if(teaIsReady(story,state,tea)&&near(TEA.x,TEA.z,TEA.r))ids.push('tea');
 if(story&&near(VALLEY_EXIT.x,VALLEY_EXIT.z,VALLEY_EXIT.r))ids.push('exit');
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

export function resolveValleyInteraction(p,{cast=[],story=false,state='unmet',tea='ready',garden=false}={}){
 if(!canWalk(p.x,p.z,.07,garden))return undefined;
 const person=nearestTalk(p,cast);
 // Tools have their own anchors. A gate prompt can never count as talking to an NPC.
 const byBoard=distance2(p,gateX,SLUICE.z)<=OBJECT_RADIUS**2;
 if(byBoard&&gateCanOpen(story,state))return help;
 if(person)return person;
 if(story&&state==='helped'){
  if(teaIsReady(story,state,tea)&&p.x<=8.35&&p.z< -7.81&&distance2(p,TEA.x,TEA.z)<=TEA.r**2)return teaTray;
  if((tea==='heard'||tea==='examined')&&distance2(p,TRAIL_STONE.x,TRAIL_STONE.z)<=TRAIL_STONE.r**2)return trailStone;
 }
 if(story&&distance2(p,VALLEY_EXIT.x,VALLEY_EXIT.z)<=VALLEY_EXIT.r**2)return exit;
 if(byBoard&&state==='helped')return water;
 if(distance2(p,mirrorSite.x,mirrorSite.z)<=mirrorSite.r**2)return mirror;
 if(garden&&terrain(p.x,p.z).type==='garden')return gardenInspection(p);
}
