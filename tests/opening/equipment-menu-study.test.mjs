import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createEquipmentTrial, candidates, preview, equip, currentStats} from '../../prototypes/current/dist/equipment-menu-study/equipment.mjs';
test('preview uses the real starting values and the prototype item bonuses without equipping',()=>{
 const state=createEquipmentTrial();
 assert.deepEqual(currentStats(state),{atk:14,def:9});
 assert.deepEqual(preview(state,'weapon','steel'),{atk:22,def:9});
 assert.equal(state.equipped.weapon,null);
});
test('equipment can be restored to the original gear and independent defense slots stack',()=>{
 let state=createEquipmentTrial();
 for(const [slot,id] of [['weapon','steel'],['armor','indigo'],['hands','guard']])state=equip(state,slot,id);
 assert.deepEqual(currentStats(state),{atk:22,def:18});
 const restored=equip(state,'weapon',null);
 assert.deepEqual(currentStats(restored),{atk:14,def:18});
 assert.equal(state.equipped.weapon,'steel');
});
test('items not owned or in a different slot cannot show a comparison or be equipped',()=>{
 const state=createEquipmentTrial(['guard']);
 assert.deepEqual(candidates(state,'armor').map(item=>item.id),[null]);
 assert.equal(preview(state,'armor','guard'),null);
 assert.equal(equip(state,'weapon','steel'),null);
 assert.equal(equip(state,'constructor',null),null);
});
