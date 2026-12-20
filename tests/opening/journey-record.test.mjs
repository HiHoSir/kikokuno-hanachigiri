import test from 'node:test';
import assert from 'node:assert/strict';
import * as saves from '../../game/suspend.mjs';
import {OVERLAND_START} from '../../game/overland.mjs';
import {FIELD_SPAWN} from '../../game/northeast-field.mjs';
import {innCheckpoint,LAKE_INN} from '../../game/inn-checkpoint.mjs';
import {roomArrival} from '../../prototypes/current/dist/lake-interior-3d/live-room.mjs';
const point=(zone,p)=>({zone,x:p.x,z:p.z,face:[0,-1],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:true});
const disk=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)}};
test('field records and suspend snapshots remain independent; local maps do not qualify for records',()=>{
 assert.equal(typeof saves.writeRecord,'function');
 const d=disk(),world=point('world',OVERLAND_START),hill=point('field',FIELD_SPAWN);
 assert.equal(saves.writeRecord(d,world),true);
 assert.equal(saves.writeSuspend(d,hill),true);
 assert.equal(saves.writeRecord(d,hill),false);
 assert.deepEqual(saves.loadRecord(d),world);
 assert.deepEqual(saves.loadSuspend(d),hill);
});
test('inn can record without a prior stay; other indoor rooms can only suspend',()=>{
 const d=disk(),base=point('lake',innCheckpoint(LAKE_INN));
 const inn={...base,interior:{id:'inn',x:25,z:40,heading:1}};
 const tea={...base,interior:{id:'tea',x:25,z:40,heading:1}};
 assert.equal(saves.canRecordAt('lake','inn'),true);
 assert.equal(saves.canRecordAt('lake',null),false);
 assert.equal(saves.writeRecord(d,inn),true);
 assert.deepEqual(saves.loadRecord(d),inn);
 assert.equal(saves.writeRecord(d,tea),false);
 assert.equal(saves.writeSuspend(d,tea),true);
 assert.deepEqual(saves.loadSuspend(d),tea);
});
test('restoring a room uses the saved spot when still traversable, or the usual entrance',()=>{
 const plan={id:'inn',spawn:[5,6],clear:(x,z)=>x===25&&z===40};
 assert.deepEqual(roomArrival(plan,{bridge:{interior:{id:'inn',x:25,z:40,heading:1}}}),[25,40]);
 assert.deepEqual(roomArrival(plan,{bridge:{interior:{id:'inn',x:26,z:40,heading:1}}}),[5,6]);
});
