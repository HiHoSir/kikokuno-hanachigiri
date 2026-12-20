import test from 'node:test';
import assert from 'node:assert/strict';
import {createInnMorning,INN_MORNING} from '../../game/inn-morning.mjs';

test('a paid stay fades to black, cues one crow, then wakes before the fade in',async()=>{
 const log=[],complete=[];
 const stay=createInnMorning({
  pay:()=>{log.push('pay');return {stayed:true};},
  phase:s=>log.push(s),crow:delay=>log.push(['crow',delay]),
  pause:ms=>new Promise(resolve=>{log.push(ms);complete.push(resolve);})
 });
 const turn=stay.run(()=>log.push('wake'));
 assert.equal(stay.busy,true);
 assert.equal((await stay.run()).stayed,false);
 assert.deepEqual(log,['pay','out',['crow',INN_MORNING.fade+INN_MORNING.quiet],INN_MORNING.fade+INN_MORNING.quiet+INN_MORNING.crowLead]);
 complete.shift()();await Promise.resolve();await Promise.resolve();
 assert.deepEqual(log.slice(-3),['wake','in',INN_MORNING.fade]);
 complete.shift()();assert.equal((await turn).stayed,true);
 assert.equal(log.at(-1),null);assert.equal(stay.busy,false);
});

test('a refused stay stays in the service dialogue and never triggers any morning effects',async()=>{
 const reject={stayed:false,notice:'お代が足りない'};
 const fail=()=>assert.fail('unpaid stay triggered a morning effect');
 const stay=createInnMorning({pay:()=>reject,phase:fail,crow:fail,pause:fail});
 assert.equal(await stay.run(fail),reject);
 assert.equal(stay.busy,false);
});
