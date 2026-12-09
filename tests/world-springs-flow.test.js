import assert from 'node:assert/strict';
import {test} from 'node:test';
import {FLOW_PERIOD,FLOW_SHEETS,fallPulse,SPRINGS_FLOW_GLSL} from '../prototypes/current/dist/world-study/springs-flow.mjs';

test('readable water bands move downstream in both drops, not up the cliff',()=>{
 const peakAt=(sheet,t)=>{
  let v=-1,z=0;
  for(let i=0;i<=100;i++){
   const at=sheet.start+(sheet.end-sheet.start)*i/100,weight=fallPulse(sheet,at,t);
   if(weight>v){z=at;v=weight;}
  }
  return z;
 };
 assert.ok(FLOW_PERIOD>=1.1);
 for(const sheet of FLOW_SHEETS){
  const t=(.18-sheet.phase)*FLOW_PERIOD,u=(.67-sheet.phase)*FLOW_PERIOD;
  assert.ok(peakAt(sheet,u)>peakAt(sheet,t)+(sheet.end-sheet.start)*.32);
  assert.equal(fallPulse(sheet,sheet.start-.5,u),0);
  assert.equal(fallPulse(sheet,sheet.end+.5,u),0);
 }
 assert.match(SPRINGS_FLOW_GLSL,/u-clock\//);
});
