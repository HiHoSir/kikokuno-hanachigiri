import test from 'node:test';
import assert from 'node:assert/strict';
import {ITEM_DEFS,grantItemTo,useRecoveryItem,itemDescription,canUseItem,countItem,itemsForRegion} from '../../game/inventory.mjs';
import {fieldRecovery} from '../../game/field-recovery.mjs';
import {commandGroup} from '../../game/field-commands.mjs';
test('higher HP consumables retain their percentage tiers of the recipient maximum',()=>{
 const values={medicine:50,fineMedicine:75,divineMedicine:100};
 for(const [id,pct] of Object.entries(values)){
  assert.equal(ITEM_DEFS[id].hpPercent,pct);
  assert.match(itemDescription(id),new RegExp(pct+'%'));
  assert.equal(commandGroup[id],'items');
  for(const max of [42,81,276]){
   const v=grantItemTo({hp:1,mp:0,items:0},'shirotae',id);
   const r=useRecoveryItem(v,{hp:max,mp:24},id,'shirotae');
   assert.equal(r.hp,Math.min(max,1+Math.ceil(max*pct/100)));
   assert.equal(countItem(r,'shirotae',id),0);
   assert.equal(canUseItem({...v,hp:max},{hp:max,mp:24},id,'shirotae'),false);
   assert.equal(fieldRecovery(id,{hp:max,mp:24},v,'shirotae').hp,r.hp);
  }
 }
});
test('top healing items are not available in early shops',()=>{
 assert.ok(itemsForRegion('lake').some(([id])=>id==='herb'));
 assert.ok(!itemsForRegion('lake').some(([id])=>id==='medicine'));
 assert.ok(itemsForRegion('bridge-village').some(([id])=>id==='medicine'));
 for(const region of ['lake','earth','bridge-village','east-port']){
  assert.ok(!itemsForRegion(region).some(([id])=>['fineMedicine','divineMedicine'].includes(id)));
 }
});

test('early herb and dumpling restore fixed 30 and 50 HP at any rank, consume once and never overfill',()=>{
 for(const [id,amount] of [['herb',30],['dumpling',50]]){
  assert.match(itemDescription(id),new RegExp('体力 '+amount+' 回復'));
  assert.doesNotMatch(itemDescription(id),/%/);
  for(const max of [42,54,81,276]){
   const hero={hp:max,mp:15},v=grantItemTo({hp:1,mp:5,items:0},'hizuki',id);
   const healed=useRecoveryItem(v,hero,id);
   assert.equal(healed.hp,Math.min(max,1+amount),id);
   assert.equal(healed.mp,5);
   assert.equal(countItem(healed,'hizuki',id),0);
   assert.equal(fieldRecovery(id,hero,v).hp,healed.hp);
   assert.equal(useRecoveryItem({...v,hp:max-2},hero,id).hp,max);
   assert.equal(useRecoveryItem({...v,hp:max},hero,id),null);
  }
 }
});

test('rank three with affordable lake gear and prepared items can win the first boss without criticals or evasions',async()=>{
 const {start,dispatch}=await import('../../game/runtime/combat-lab/state.mjs');
 const {ENEMIES}=await import('../../game/opening-encounters.mjs');
 const {heroGrowth}=await import('../../game/hero-growth.mjs');
 const {equipmentEmpty,ensureStarterGear,grantEquipment,selectEquipment,equippedActor}=await import('../../game/equipment.mjs');
 let gear=ensureStarterGear(equipmentEmpty(),'hizuki');
 for(const [id,slot] of [['plainBlade','weapon'],['cottonWear','armor'],['cottonBrace','hands']])
  gear=selectEquipment(grantEquipment(gear,id),slot,id,'hizuki');
 const hero=equippedActor(heroGrowth(64),gear,'hizuki');
 assert.equal(hero.level,3);
 for(let seed=1;seed<=5;seed++){
  let r=seed;const roll=()=>((r=Math.imul(r,1664525)+1013904223|0)>>>0)/2**32;
  let v=grantItemTo({hp:hero.hp,mp:hero.mp,items:0},'hizuki','dumpling',6);
  v=grantItemTo(v,'hizuki','herb',2);
  let t=0,s=dispatch(start(),{type:'encounter',setup:{hero,enemy:ENEMIES.mizuchi,vitals:v,rollEnemyAction:roll,rollCritical:()=>false,rollEvasion:()=>false}},t);
  for(let i=0;i<200&&!['win','lose'].includes(s.mode);i++){
   t+=3000;
   if(s.mode==='ready'){
    const value=s.hizuki<=28&&countItem(s,'hizuki','dumpling')?'itemH':s.hizuki<=24&&countItem(s,'hizuki','herb')?'item:herb':s.hizuki<=23&&s.mp>=5?'heroCast':'attack';
    s=dispatch(s,{type:'action',value},t);
   }else s=dispatch(s,{type:'tick'},t);
  }
  assert.equal(s.mode,'win','seed '+seed);
  assert.ok(s.hizuki>0);
  assert.ok(countItem(s,'hizuki','dumpling')<6);
 }
});
