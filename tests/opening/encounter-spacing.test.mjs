import test from 'node:test';
import assert from 'node:assert/strict';
import {BROOK_FORD,fieldBrook,fieldWalkable} from '../../game/northeast-field.mjs';
import {ENCOUNTERS,findEncounter} from '../../game/opening-encounters.mjs';
import {archiveTiming,meleeApproach,heroMeleeAdvance,battleStepKind} from '../../game/field-combat-plan.mjs';

test('three ordinary battles can begin at the wider 3.5 metre mark, but not from the wrong direction or mid-brook',()=>{
 for(const e of ENCOUNTERS){
  const p={x:e.x-3.5,z:e.z};
  assert.equal(findEncounter(e.zone,p,.05,1,0,[])?.id,e.id);
  assert.equal(findEncounter(e.zone,{x:e.x-4.2,z:e.z},.05,1,0,[]),null);
  assert.equal(findEncounter(e.zone,p,.05,-1,0,[]),null);
 }
 const p={x:BROOK_FORD.x,z:BROOK_FORD.z};
 assert.ok(fieldBrook(p.x,p.z).shallow);
 assert.equal(findEncounter('field',p,.1,1,0,[]),null);
 const c=ENCOUNTERS.find(e=>e.enemy==='crab');
 assert.ok(fieldWalkable(c.x,c.z)&&!fieldBrook(c.x,c.z).wet);
});
test('the expanded opening distance stays open until a real movement phase and returns to zero afterwards',()=>{
 const a=archiveTiming.attack,gap=3.65;
 assert.equal(heroMeleeAdvance('ready',100,gap),0);
 assert.equal(heroMeleeAdvance('attack',0,gap),0);
 assert.equal(heroMeleeAdvance('attack',a.length,gap),0);
 assert.equal(battleStepKind('attack',a.pre-10),'advance');
 assert.equal(battleStepKind('attack',a.impact),'');
 assert.equal(battleStepKind('attack',a.pre+a.clip+10),'retreat');
 assert.equal(battleStepKind('guard',300),'');
 assert.equal(heroMeleeAdvance('attack',a.impact,gap,.52),.52);
 const remaining=gap-meleeApproach('attack',a.impact,gap)-heroMeleeAdvance('attack',a.impact,gap);
 assert.ok(remaining>=1.36&&remaining<1.65,remaining);
});
