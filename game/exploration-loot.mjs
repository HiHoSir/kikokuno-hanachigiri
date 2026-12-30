import {MOON_SHELL_NAME,shellDiscoverable} from './moon-shells.mjs?v=bambooFlask1';
import {LOOT} from './loot-locations.mjs?v=woodworkVillage1';
import {grantItem,ITEM_DEFS} from './inventory.mjs?v=gearExplore1';
import {grantEquipment,GEAR_GOODS} from './equipment.mjs?v=woodworkVillage1';
export {LOOT};
export function claimLoot(id,handled,vitals,equipment,money){
 const l=LOOT[id],r={handled,vitals,equipment,money,status:'taken',notice:'中は空っぽだ。'};
 if(!l)return {...r,status:'invalid',notice:'何もない。'};
 if(l.kind==='description')return {...r,status:'description',notice:l.text};
 if(handled.includes(id))return r;
 if(l.kind==='collectible'){if(!shellDiscoverable(id,handled))return {...r,status:'invalid',notice:'何もない。'};return {...r,handled:[...handled,id],status:'opened',notice:MOON_SHELL_NAME+'を手に入れた。'};}
 if(l.kind==='item'){
  const next=grantItem(vitals,l.item,l.amount);
  if(!next)return {...r,status:'full',notice:'ふくろがいっぱいだ。'};
  return {...r,handled:[...handled,id],vitals:next,status:'opened',notice:ITEM_DEFS[l.item].name+'を'+l.amount+'個手に入れた。ふくろに入れた。'};
 }
 if(l.kind==='gear'){
  const next=grantEquipment(equipment,l.gear);
  return {...r,handled:[...handled,id],equipment:next??equipment,status:'opened',notice:next?GEAR_GOODS.find(g=>g.id===l.gear).name+'を手に入れた。':'すでに持っている。'};
 }
 const gain=Math.min(99999-money,l.amount);
 return {...r,handled:[...handled,id],money:money+gain,status:'opened',notice:gain+'両を手に入れた。'};
}
export function fieldLootTarget(zone,p,face,handled=[]){
 for(const [id,l] of Object.entries(LOOT)){
  if(zone!==l.zone||l.room||!Number.isFinite(l.x)||(handled.includes(id)&&!l.reinspect))continue;
  if(l.kind==='collectible'&&!shellDiscoverable(id,handled))continue;
  const dx=l.x-p.x,dz=l.z-p.z,d=Math.hypot(dx,dz);
  if(d<(l.visible?1.8:1.45)&&(!face||d<.25||(dx*face[0]+dz*face[1])/d>.25))return {id,label:'調べる',hiddenLoot:true,visibleLoot:Boolean(l.visible)};
 }
 return null;
}
export function roomLootTarget(plan,p,heading,zone='lake',instanceId=plan.id){
 let best=null,range=.72;
 for(const [id,l] of Object.entries(LOOT)){
  if(l.room!==instanceId||l.zone!==zone||(l.template??l.room)!==plan.id)continue;
  const prop=plan.props.find(([kind])=>kind===l.prop);if(!prop)continue;
  const [,x,z,w,d,y]=prop;
  // Compare the nearest surface, not the invisible fixture center.
  const X=Math.max(x,Math.min(x+w,p.x)),Z=Math.max(z,Math.min(z+d,p.z));
  const dx=X-p.x,dz=Z-p.z,dist=Math.hypot(dx,dz),m=dist*plan.scale;
  if(m>range||Math.abs(plan.level(p.x,p.z)-y)*plan.scale>.17)continue;
  if(Number.isFinite(heading)&&dist>3&&(dx*Math.sin(heading)+dz*Math.cos(heading))/dist<.18)continue;
  best={lootId:id,title:l.title,label:'調べる',detail:l.text,x:x+w/2,z:z+d/2};range=m;
 }
 return best;
}
