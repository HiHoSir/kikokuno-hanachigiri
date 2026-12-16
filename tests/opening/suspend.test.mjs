import {test} from 'node:test';
import assert from 'node:assert/strict';
import {SUSPEND_KEY,loadSuspend,writeSuspend} from '../../game/suspend.mjs';
import {spawn} from '../../game/world.mjs';
import {FIELD_SPAWN} from '../../game/northeast-field.mjs';
import {LOCAL_START,OVERLAND_START} from '../../game/overland.mjs';

const store=()=>{const items=new Map();return {getItem:k=>items.get(k)??null,setItem:(k,v)=>items.set(k,v)};};
const make=(zone,p)=>({zone,x:p.x,z:p.z,face:[.6,-.8],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:true});
test('a manual suspend restores location, facing and story in every map and can be loaded again',()=>{
 const disk=store();
 for(const [zone,p] of [['valley',spawn],['field',FIELD_SPAWN],['world',OVERLAND_START],['lake',LOCAL_START]]){
  const slot=make(zone,p);
  assert.equal(writeSuspend(disk,slot),true);
  assert.deepEqual(loadSuspend(disk),slot);
  assert.deepEqual(loadSuspend(disk),slot);
 }
});
test('empty, malformed, incompatible or unwalkable records cannot be resumed',()=>{
 const disk=store();
 assert.equal(loadSuspend(disk),null);
 const good={...make('lake',LOCAL_START),version:1};
 for(const value of ['{',JSON.stringify({...good,version:2}),JSON.stringify({...good,zone:'elsewhere'}),
  JSON.stringify({...good,x:14,z:-28}),JSON.stringify({...good,x:null}),JSON.stringify({...good,face:[0,0]}),
  JSON.stringify({...good,teaState:'bad'})]){
  disk.setItem(SUSPEND_KEY,value);
  assert.equal(loadSuspend(disk),null);
 }
});
test('a failed suspend does not overwrite the previous checkpoint; denied storage is handled',()=>{
 const disk=store(),original=make('valley',spawn);
 assert.equal(writeSuspend(disk,original),true);
 assert.equal(writeSuspend(disk,{...original,x:Infinity}),false);
 assert.deepEqual(loadSuspend(disk),original);
 const denied={getItem(){throw Error('SecurityError');},setItem(){throw Error('QuotaExceededError');}};
 assert.equal(loadSuspend(denied),null);
 assert.equal(writeSuspend(denied,original),false);
});
