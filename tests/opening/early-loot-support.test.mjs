import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {buildNorthEastField} from '../../game/northeast-field-scene.mjs';
import {FIELD_SPAWN,stepField} from '../../game/northeast-field.mjs';
import {claimLoot,LOOT,fieldLootTarget} from '../../game/exploration-loot.mjs';
import {OPENING_HERO,SAVED_ENCOUNTER_IDS} from '../../game/opening-encounters.mjs';
import {openingVitals} from '../../game/field-commands.mjs';
import {equipmentEmpty} from '../../game/equipment.mjs';
import {countItem} from '../../game/inventory.mjs';
import {writeSuspend,loadSuspend} from '../../game/suspend.mjs';

const fieldIds=['foothill-arrival-herbs','foothill-brook-money'];
const roomIds=['fish-net-money','farm-basket-dumplings'];
test('four modest new optional pickups grant exactly 42 ryo, 2 herbs and 2 dumplings once, including old saves',()=>{
 let r={handled:[],vitals:openingVitals(OPENING_HERO),equipment:equipmentEmpty(),money:0};
 for(const id of [...fieldIds,...roomIds]){
  assert.ok(SAVED_ENCOUNTER_IDS.includes(id),id);
  r=claimLoot(id,r.handled,r.vitals,r.equipment,r.money);assert.equal(r.status,'opened',id);
  const again=claimLoot(id,r.handled,r.vitals,r.equipment,r.money);
  assert.equal(again.status,'taken',id);
  assert.deepEqual(again.handled,r.handled);assert.equal(again.money,r.money);assert.deepEqual(again.vitals,r.vitals);
 }
 assert.equal(r.money,42);assert.equal(countItem(r.vitals,'bag','herb'),2);assert.equal(countItem(r.vitals,'bag','dumpling'),2);
 const storeMap=new Map(),store={getItem:k=>storeMap.get(k)??null,setItem:(k,v)=>storeMap.set(k,v)};
 const save={zone:'valley',x:-4.08,z:17.14,face:[0,1],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:false,combatVitals:r.vitals,equipment:r.equipment,handled:r.handled,money:r.money};
 assert.equal(writeSuspend(store,save),true);assert.deepEqual(loadSuspend(store).handled,r.handled);
});
test('both field caches have visible markers and reachable facing interactions in both terrain qualities',()=>{
 for(const soft of [true,false]){
  const stage=buildNorthEastField(new T.Scene(),soft,true),q=[{...FIELD_SPAWN}],seen=new Set(),found=new Set(),stride=.4;
  for(const id of fieldIds){assert.equal(LOOT[id]?.visible,true,id);assert.ok(LOOT[id].markerHeight>0,id);}
  for(let i=0;i<q.length&&found.size<fieldIds.length;i++){
   const p=q[i];
   for(const id of fieldIds){
    const l=LOOT[id],dx=l.x-p.x,dz=l.z-p.z,d=Math.hypot(dx,dz);
    if(d>.3&&d<1.8&&fieldLootTarget('field',p,[dx/d,dz/d],[])?.id===id){
     assert.notEqual(fieldLootTarget('field',p,[-dx/d,-dz/d],[])?.id,id);
     found.add(id);
    }
   }
   for(const [x,z] of [[1,0],[0,1],[-1,0],[0,-1]]){
    const k=Math.round((p.x-FIELD_SPAWN.x)/stride+x)+','+Math.round((p.z-FIELD_SPAWN.z)/stride+z);
    if(seen.has(k))continue;seen.add(k);const next={...p};if(stepField(next,x,z,stride,stage.obstacles)>stride-.008)q.push(next);
   }
  }
  assert.deepEqual([...found].sort(),[...fieldIds].sort(),String(soft));
 }
});
