import test from 'node:test';
import assert from 'node:assert/strict';
import * as ui from '../../game/save-slot-ui.mjs';
const row=(slot,record='empty',suspend='empty')=>({slot,record:{status:record},suspend:{status:suspend}});
test('title loads only valid slots and one valid slot directly',()=>{
 const rows=[row(1,'valid','invalid'),row(2,'empty','valid'),row(3,'unsupported','valid')];
 assert.deepEqual(ui.slotChoices(rows,'record-load').map(r=>r.slot),[1]);
 assert.deepEqual(ui.slotChoices(rows,'suspend-load').map(r=>r.slot),[2,3]);
 assert.equal(ui.directSlot(rows,'record-load'),1);
 assert.equal(ui.directSlot(rows,'suspend-load'),null);
});
test('new journey uses only completely empty slots when available; protected slots cannot start a journey or receive a record',()=>{
 const rows=[row(1,'valid','empty'),row(2,'empty','empty'),row(3,'unsupported','empty')];
 assert.deepEqual(ui.slotChoices(rows,'new').map(r=>r.slot),[1,2]);
 assert.equal(ui.directSlot(rows,'new'),2);
 assert.deepEqual(ui.slotChoices(rows,'record-save').map(r=>r.slot),[1,2]);
 assert.equal(ui.directSlot([row(1,'valid'),row(2,'valid'),row(3,'valid')],'new'),null);
});
test('record and new-start choices warn before occupying either existing save in another slot',()=>{
 assert.equal(ui.requiresSlotConfirmation(row(1),'record-save'),false);
 assert.equal(ui.requiresSlotConfirmation(row(1,'valid'),'record-save'),true);
 assert.equal(ui.requiresSlotConfirmation(row(1,'empty','valid'),'record-save'),true);
 assert.equal(ui.requiresSlotConfirmation(row(1,'valid'),'new'),true);
 assert.equal(ui.requiresSlotConfirmation(row(1,'valid'),'record-load'),false);
});
