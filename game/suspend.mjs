import {canWalk} from './world.mjs?v=valley20';
import {fieldWalkable} from './northeast-field.mjs?v=valley24';
import {overlandWalkable} from './overland.mjs?v=valley26';
import {walkable as lakesideWalkable} from './lakeside.mjs?v=valley34';

export const SUSPEND_KEY='hanachigiri:story:suspend';
const checks=new Map([['valley',canWalk],['field',fieldWalkable],['world',overlandWalkable],['lake',lakesideWalkable]]);
function validate(record){
 if(!record||record.version!==1)return null;
 const {zone,x,z,face,gateStory,thanked,teaState,stoneSeen}=record;
 const walkable=checks.get(zone);
 if(!walkable||!Number.isFinite(x)||!Number.isFinite(z)||!walkable(x,z))return null;
 if(!Array.isArray(face)||face.length!==2||!face.every(Number.isFinite)||Math.abs(Math.hypot(...face)-1)>.01)return null;
 if(!['unmet','asked','helped'].includes(gateStory)||!['ready','invited','heard','examined'].includes(teaState))return null;
 if(typeof thanked!=='boolean'||typeof stoneSeen!=='boolean')return null;
 if(gateStory!=='helped'&&(thanked||teaState!=='ready'))return null;
 return {zone,x,z,face:[...face],gateStory,thanked,teaState,stoneSeen};
}
export function loadSuspend(storage){
 try{return validate(JSON.parse(storage.getItem(SUSPEND_KEY)));}catch{return null;}
}
export function writeSuspend(storage,state){
 try{
  const value=validate({...state,version:1});
  if(!value)return false;
  storage.setItem(SUSPEND_KEY,JSON.stringify({...value,version:1}));return true;
 }catch{return false;}
}
