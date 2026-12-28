import test from 'node:test';
import assert from 'node:assert/strict';
import * as saves from '../../game/suspend.mjs';
import {OVERLAND_START} from '../../game/overland.mjs';
import {FIELD_SPAWN} from '../../game/northeast-field.mjs';
const point=(zone,p)=>({zone,x:p.x,z:p.z,face:[0,-1],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:true});
const disk=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)}};
const world=point('world',OVERLAND_START),hill=point('field',FIELD_SPAWN);
test('three independent slots retain legacy slot 1 bytes and record versus suspend separation',()=>{
 const d=disk();const legacy=JSON.stringify({...world,version:1});
 d.setItem(saves.RECORD_KEY,legacy);
 assert.ok(saves.writeRecord(d,{...world,money:32},2));
 assert.ok(saves.writeSuspend(d,{...hill,money:57},false,2));
 assert.ok(saves.writeSuspend(d,{...hill,money:90},false,3));
 assert.equal(d.getItem(saves.RECORD_KEY),legacy);
 assert.deepEqual(saves.loadRecord(d,1),world);
 assert.equal(saves.loadRecord(d,2).money,32);
 assert.equal(saves.loadSuspend(d,false,2).money,57);
 assert.equal(saves.loadSuspend(d,false,3).money,90);
 assert.equal(saves.loadSuspend(d,false,1),null);
 assert.equal(saves.loadRecord(d,3),null);
});
test('slot 2/3 records must obey record location rules, invalid IDs never alias the legacy slot',()=>{
 const d=disk();
 assert.equal(saves.writeRecord(d,hill,2),false);
 assert.equal(saves.writeRecord(d,world,0),false);
 assert.equal(saves.writeSuspend(d,hill,false,4),false);
 assert.equal(saves.loadRecord(d),null);
 assert.equal(saves.loadRecord(d,0),null);
});
test('slot listing distinguishes empty, valid, corrupt, future and inaccessible data without writes',()=>{
 const d=disk();d.setItem(saves.RECORD_KEY,JSON.stringify({...world,version:1}));
 d.setItem(saves.saveKey('record',2),'{');
 d.setItem(saves.saveKey('suspend',3),JSON.stringify({...hill,version:99}));
 const rows=saves.listSaveSlots(d);
 assert.deepEqual(rows.map(r=>[r.record.status,r.suspend.status]),[['valid','empty'],['invalid','empty'],['empty','unsupported']]);
 assert.equal(rows[0].record.state.zone,'world');
 assert.equal(d.getItem(saves.saveKey('record',2)),'{');
 assert.equal(saves.listSaveSlots({getItem(){throw Error('SecurityError')}})[0].record.status,'unavailable');
});
test('unknown save version is protected and quota failure retains existing snapshot',()=>{
 const d=disk(),key=saves.saveKey('record',2),future=JSON.stringify({...world,version:99});
 d.setItem(key,future);
 assert.equal(saves.writeRecord(d,world,2),false);
 assert.equal(d.getItem(key),future);
 assert.ok(saves.writeSuspend(d,hill,false,3));
 const before=d.getItem(saves.saveKey('suspend',3));
 assert.equal(saves.writeSuspend({...d,setItem(){throw Error('QuotaExceededError')}},{...hill,money:500},false,3),false);
 assert.equal(d.getItem(saves.saveKey('suspend',3)),before);
});
test('new save summaries include a timestamp without changing the loaded checkpoint object',()=>{
 const d=disk();const before=Date.now();assert.ok(saves.writeRecord(d,world,2));
 const entry=saves.listSaveSlots(d)[1].record;
 assert.ok(Number.isFinite(entry.savedAt)&&entry.savedAt>=before&&entry.savedAt<=Date.now());
 assert.deepEqual(saves.loadRecord(d,2),world);
 d.setItem(saves.RECORD_KEY,JSON.stringify({...world,version:1}));
 assert.equal(saves.listSaveSlots(d)[0].record.savedAt,undefined);
});
