import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../../game/forest-dungeon-story.mjs';
import {walkForestLocal} from '../../game/forest-dungeon-layout.mjs';
import {buildForestLocal} from '../../game/forest-dungeon-scene.mjs';
import * as T from '../../game/assets/three.mjs';
const seen=[...S.FOREST_DISCOVERY_IDS,S.FOREST_TESTIMONY_FLAG];
const won=S.advanceForestChapter(seen,'anger-victory');
test('every possible final observation gives the relevant next objective once',()=>{
 const observations=['forest-dense-observe','forest-gap-observe','forest-work-observe'];
 for(let i=0;i<observations.length;i++){
  const old=S.FOREST_DISCOVERY_IDS.filter((_,j)=>j!==i),beat=S.forestLocalStory(observations[i],old);
  assert.ok(beat.pages.at(-1)[1].includes('集落')&&beat.pages.at(-1)[1].includes('木こり'));
  assert.ok(!S.forestLocalStory(observations[i],[...old,beat.flag]).pages.some(p=>p[1].includes('集落')));
 }
});
test('victory starts automatic reconciliation, old intermediate flags resume precisely, and nothing runs before victory or after contract',()=>{
 let handled=won;
 for(const [stage,action] of [['woodcutter','woodcutter-agreement'],['boundary','boundary-renewed'],['contract','contract']]){
  const step=S.forestContinuationStep(handled);assert.equal(step.stage,stage);assert.equal(step.beat.action,action);assert.ok(step.beat.pages.length>1);
  assert.ok(step.target&&Number.isFinite(step.target.x));const next=S.advanceForestChapter(handled,action);
  assert.equal(S.advanceForestChapter(next,action),next);handled=next;
 }
 assert.equal(S.forestContinuationStep(seen),null);assert.equal(S.forestContinuationStep(handled),null);
 assert.equal(S.forestContinuationStep([]),null);
});
test('the cinematic route uses the actual walker and stage obstacles around an occupied forester and boundary in both directions',()=>{
 const scene=new T.Scene(),stage=buildForestLocal(scene,'forest-sanctum',true);stage.setHandled(won);
 const walk=(p,u,v,len)=>walkForestLocal('forest-sanctum',p,u,v,len,stage.obstacles);
 assert.ok(S.planForestStoryWalk({x:7,z:-2},S.forestContinuationStep(won).target,walk),'old save east of shrine can go around its rock');
 let p={x:0,z:5.1},handled=won;
 for(const event of ['woodcutter-agreement','boundary-renewed','contract']){
  const step=S.forestContinuationStep(handled),route=S.planForestStoryWalk(p,step.target,walk);assert.ok(route?.length);
  for(const q of route){const len=Math.hypot(q.x-p.x,q.z-p.z);if(len<.001)continue;assert.ok(walk(p,(q.x-p.x)/len,(q.z-p.z)/len,len)>=len-.02);assert.ok(Math.hypot(p.x-q.x,p.z-q.z)<.025);}
  assert.ok(Math.hypot(p.x-step.target.x,p.z-step.target.z)<.025);
  handled=S.advanceForestChapter(handled,event);stage.setHandled(handled);
 }
});
test('boundary approach, raise, and return expose completion rather than trusting wall-clock delays',()=>{
 const scene=new T.Scene(),stage=buildForestLocal(scene,'forest-sanctum',true);stage.setHandled(won);
 stage.forestBoundaryCue('approach',false);
 assert.equal(stage.forestForesterAtRest(),false);
 for(let t=1;t<=2.9;t+=.1)stage.update(t);
 assert.equal(stage.forestForesterAtRest(),true);
 const p=stage.forestForesterPosition();assert.ok(Math.hypot(p.x+4.7,p.z-2.75)<.025);
 stage.forestBoundaryCue('raise',false);assert.equal(stage.forestBoundaryRaised(),false);
 for(let t=3;t<=4.8;t+=.1)stage.update(t);assert.equal(stage.forestBoundaryRaised(),true);
 stage.forestBoundaryCue('return',false);assert.equal(stage.forestForesterAtRest(),false);
 for(let t=4.9;t<=6.8;t+=.1)stage.update(t);
 assert.equal(stage.forestForesterAtRest(),true);assert.deepEqual(stage.forestForesterPosition(),{x:-3.1,z:3.7});
 stage.forestBoundaryCue('approach',true);assert.equal(stage.forestForesterAtRest(),true);assert.deepEqual(stage.forestForesterPosition(),{x:-4.7,z:2.75});
});
