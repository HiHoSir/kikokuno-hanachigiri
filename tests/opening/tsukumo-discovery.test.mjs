import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../../game/equipment.mjs';
import {equipmentPageView} from '../../game/equipment-menu.mjs';
import {OPENING_HERO} from '../../game/opening-encounters.mjs';
const party=[{id:'hizuki',name:'緋月',base:OPENING_HERO}];
const units={weapon:'会心率4%',armor:'獲得心5%増',hands:'通常レアドロップ率1.15倍',feet:'緋月の走行速度10%増'};
function state(parts){
 let e=E.equipmentEmpty();
 for(const slot of parts){e=E.grantEquipment(e,E.TSUKUMO_PARTS[slot]);e=E.selectEquipment(e,slot,E.TSUKUMO_PARTS[slot]);}
 return e;
}
test('the four unique pieces explain individual powers but never spoil the set effect',()=>{
 for(const [slot,id] of Object.entries(E.TSUKUMO_PARTS)){
  const item=E.GEAR_GOODS.find(x=>x.id===id);
  assert.ok(item.description.includes(units[slot]));
  assert.doesNotMatch(item.description,/契り|追い撃ち|セット|4部位|20%/);
  const view=equipmentPageView(state([slot]),party,{actor:'hizuki',slot,id});
  assert.equal(view.selectedEffect,item.description);
  assert.ok(!Object.hasOwn(view,'setCount'),'no partial set counter is passed to the equipment UI');
 }
});
test('even fully equipped, set activation remains a gameplay discovery instead of an equipment hint',()=>{
 const e=state(Object.keys(E.TSUKUMO_PARTS));
 const view=equipmentPageView(e,party,{actor:'hizuki',slot:'feet',id:E.TSUKUMO_PARTS.feet});
 assert.doesNotMatch(view.selectedEffect,/契り|追い撃ち|セット|4部位|20%/);
 assert.ok(!Object.hasOwn(view,'setCount'));
 assert.equal(E.equippedActor(OPENING_HERO,e).extraAttackChance,.20);
 assert.equal(E.equipmentRunMultiplier(e,true),1.10);
});
