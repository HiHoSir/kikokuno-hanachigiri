import assert from 'node:assert/strict';
import {test} from 'node:test';
import {FLOW_SHEETS,FLOW_LANES,fallPulse,SPRINGS_FLOW_GLSL} from '../prototypes/current/dist/world-study/springs-flow.mjs';

test('each surge follows the water downstream and stays inside the actual drop',()=>{
 for(const sheet of FLOW_SHEETS){
  for(const [i,lane] of FLOW_LANES.entries()){
   const z=u=>sheet.start+(sheet.end-sheet.start)*u;
   for(const t of [.4,1.1,2.9]){
    assert.ok(Math.abs(fallPulse(sheet,z(.25),t,i)-fallPulse(sheet,z(.66),t+.41/lane.speed,i))<1e-9);
   }
   assert.equal(fallPulse(sheet,z(-.5),1,i),0);
   assert.equal(fallPulse(sheet,z(1.5),1,i),0);
  }
 }
 assert.match(SPRINGS_FLOW_GLSL,/clock-u\/speed/);
});

test('water streaks have independent timing and no repetition at the previous interval',()=>{
 const sheet=FLOW_SHEETS[0],z=(sheet.end+sheet.start)*.5;
 assert.ok(new Set(FLOW_LANES.map(l=>l.speed)).size>=3);
 let differs=0,unpaired=0,independent=0,bright=0;
 for(let i=0;i<100;i++){
  const t=i*.09,p=fallPulse(sheet,z,t,0);
  if(Math.abs(p-fallPulse(sheet,z,t+1.35,0))>.16)differs++;
  if(Math.abs(p-fallPulse(sheet,z,t,1))>.20)unpaired++;
  if(Math.abs(p-fallPulse(FLOW_SHEETS[1],(FLOW_SHEETS[1].end+FLOW_SHEETS[1].start)/2,t,0))>.20)independent++;
  if(p>.65)bright++;
 }
 assert.ok(differs>28&&unpaired>25&&independent>25&&bright>8,{differs,unpaired,independent,bright});
});
