import {islandWalkable} from './hanagasumino-return.mjs?v=mizuchiBoss1';
import {equipmentValid,equipmentCopy} from './equipment.mjs?v=lakeArmory1';
import {heroGrowth,MAX_HEART} from './hero-growth.mjs?v=mizuchiBoss1';
import {OPENING_ITEMS} from './field-commands.mjs?v=mizuchiBoss1';
import {MAX_MONEY} from './lake-economy.mjs?v=mizuchiBoss1';
import {SAVED_ENCOUNTER_IDS} from './opening-encounters.mjs?v=mizuchiBoss1';
import {canWalk} from './world.mjs?v=sawaneGarden1';
import {fieldWalkable} from './northeast-field.mjs?v=ford1';
import {overlandWalkable} from './overland.mjs?v=valley26';
import {LAKE_ROOM_PLOTS,walkable as lakesideWalkable} from './lakeside.mjs?v=mizuchiBoss1';

import {validLakeClues} from './lake-clues.mjs?v=mizuchiBoss1';
import {innCheckpoint} from './inn-checkpoint.mjs?v=lakeFade1';

export const SUSPEND_KEY='hanachigiri:story:suspend';
export const RECORD_KEY='hanachigiri:story:record';
export function canRecordAt(zone,room=null){
 return ((zone==='world'||zone==='island')&&room===null)||(zone==='lake'&&room==='inn');
}
const rooms=new Set(LAKE_ROOM_PLOTS.map(({id})=>id));
const checks=new Map([['valley',canWalk],['field',fieldWalkable],['world',overlandWalkable],['lake',lakesideWalkable],['island',islandWalkable]]);
const changedHouses=LAKE_ROOM_PLOTS.filter(p=>p.id==='home'||p.id==='gear');
function validate(record,restore=false,garden=false){
 if(!record||record.version!==1)return null;
 const {zone,face,gateStory,thanked,teaState,stoneSeen,lakeClues,mizuchiSeen,mizuchiResolved,combatVitals,handled,heart,money,equipment,lastInn,rescueLoss,interior}=record;
 let {x,z}=record;
 const walkable=zone==='lake'?(x,z)=>lakesideWalkable(x,z,.16,mizuchiResolved):zone==='valley'?(x,z)=>canWalk(x,z,.16,garden):checks.get(zone);
 if(!walkable||!Number.isFinite(x)||!Number.isFinite(z))return null;
 // Older saves can occupy ground that now belongs to the moved house.
 if(restore&&zone==='lake'){const house=changedHouses.find(p=>Math.abs(x-p.x)<p.w/2+.12&&Math.abs(z-p.z)<p.d/2+.12);
  if(house){x=house.door.x;z=house.door.z+.075;}
 }
 if(restore&&zone==='valley'&&!garden&&!walkable(x,z)&&canWalk(x,z,.16,true)){z=-8.42;if(!walkable(x,z)){x=1;z=-8.10;}}
 if(!walkable(x,z)){
  if(!restore||zone!=='field'||combatVitals!==undefined||!fieldWalkable(x,z,.16,false))return null;
  const oldX=x,oldZ=z;
  for(let d=.10;d<=2.5&&!walkable(x,z);d+=.10){
   for(let i=0;i<16;i++){
    const angle=i*Math.PI/8,xx=oldX+d*Math.cos(angle),zz=oldZ+d*Math.sin(angle);
    if(walkable(xx,zz)){x=xx;z=zz;break;}
   }
  }
  if(!walkable(x,z))return null;
 }
 if(!Array.isArray(face)||face.length!==2||!face.every(Number.isFinite)||Math.abs(Math.hypot(...face)-1)>.01)return null;
 if(!['unmet','asked','helped'].includes(gateStory)||!['ready','invited','heard','examined'].includes(teaState))return null;
 if(typeof thanked!=='boolean'||typeof stoneSeen!=='boolean')return null;
 if(lakeClues!==undefined&&!validLakeClues(lakeClues))return null;
 if(mizuchiSeen!==undefined&&typeof mizuchiSeen!=='boolean')return null;
 if(mizuchiResolved!==undefined&&typeof mizuchiResolved!=='boolean')return null;
 if(mizuchiResolved&&(!mizuchiSeen||!handled?.includes('mizuchi-boss')))return null;
 if(handled?.includes('mizuchi-boss')&&!mizuchiResolved)return null;
 if(zone==='island'&&!mizuchiResolved)return null;
 if(gateStory!=='helped'&&(thanked||teaState!=='ready'))return null;
 if(heart!==undefined&&(!Number.isSafeInteger(heart)||heart<0||heart>MAX_HEART))return null;
 if(money!==undefined&&(!Number.isSafeInteger(money)||money<0||money>MAX_MONEY))return null;
 if(equipment!==undefined&&!equipmentValid(equipment))return null;
 const inn=innCheckpoint(lastInn);
 if(lastInn!==undefined&&!inn)return null;
 if(rescueLoss!==undefined&&(!Number.isSafeInteger(rescueLoss)||rescueLoss<0||rescueLoss>Math.floor(MAX_MONEY/4)
     ||!inn||zone!==inn.zone||x!==inn.x||z!==inn.z))return null;
 if(interior!==undefined&&(
  zone!=='lake'||rescueLoss!==undefined||!rooms.has(interior?.id)||
  ![interior.x,interior.z,interior.heading].every(Number.isFinite)||
  Math.abs(interior.x)>10000||Math.abs(interior.z)>10000
 ))return null;
 const limits=heroGrowth(heart);
 if(combatVitals!==undefined&&(!Number.isInteger(combatVitals?.hp)||combatVitals.hp<1||combatVitals.hp>limits.hp||!Number.isInteger(combatVitals.mp)||combatVitals.mp<0||combatVitals.mp>limits.mp))return null;
 if(combatVitals?.items!==undefined&&(!Number.isInteger(combatVitals.items)||combatVitals.items<0||combatVitals.items>OPENING_ITEMS))return null;
 if(handled!==undefined&&(!Array.isArray(handled)||handled.some(id=>!SAVED_ENCOUNTER_IDS.includes(id))||new Set(handled).size!==handled.length))return null;
 return {zone,x,z,face:[...face],gateStory,thanked,teaState,stoneSeen,...(lakeClues?{lakeClues}:{}),...(mizuchiSeen?{mizuchiSeen}:{}),...(mizuchiResolved?{mizuchiResolved}:{}),...(heart!==undefined?{heart}:{}),...(money!==undefined?{money}:{}),...(equipment!==undefined?{equipment:equipmentCopy(equipment)}:{}),...(combatVitals?{combatVitals:{...combatVitals}}:{}),...(inn?{lastInn}:{}),...(interior?{interior:{id:interior.id,x:interior.x,z:interior.z,heading:interior.heading}}:{}),...(rescueLoss!==undefined?{rescueLoss}:{}),...(handled?.length?{handled:[...handled]}:{})};
}
function read(storage,key,garden=false){
 try{
  const value=validate(JSON.parse(storage.getItem(key)),true,garden);
  return value&&(key!==RECORD_KEY||canRecordAt(value.zone,value.interior?.id??null))?value:null;
 }catch{return null;}
}
function write(storage,key,state,garden=false){
 try{
  const value=validate({...state,version:1},false,garden);
  if(!value||(key===RECORD_KEY&&!canRecordAt(value.zone,value.interior?.id??null)))return false;
  storage.setItem(key,JSON.stringify({...value,version:1}));return true;
 }catch{return false;}
}
export const loadSuspend=(storage,garden)=>read(storage,SUSPEND_KEY,garden);
export const writeSuspend=(storage,state,garden)=>write(storage,SUSPEND_KEY,state,garden);
export const loadRecord=storage=>read(storage,RECORD_KEY);
export const writeRecord=(storage,state)=>write(storage,RECORD_KEY,state);
