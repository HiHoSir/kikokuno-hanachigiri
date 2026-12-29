import test from 'node:test';
import assert from 'node:assert/strict';
import {ITEM_DEFS,grantItemTo,useRecoveryItem,itemDescription,canUseItem,countItem,itemsForRegion} from '../../game/inventory.mjs';
import {fieldRecovery} from '../../game/field-recovery.mjs';
import {commandGroup} from '../../game/field-commands.mjs';
test('HP consumables heal five percentage tiers of the recipient maximum, not the caster or missing HP',()=>{
 const values={herb:20,dumpling:35,medicine:50,fineMedicine:75,divineMedicine:100};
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
