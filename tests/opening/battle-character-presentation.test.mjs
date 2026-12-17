import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as plan from '../../game/field-combat-plan.mjs';
import * as cel from '../../game/character-cel.mjs';
const fromArchive=name=>fs.readFileSync(new URL('../../authoring/hizuki-c2/2026-12-17/combat/'+name,import.meta.url));
test('every waiting and defensive sword pose takes body and prop from the same approved two-hand frame',()=>{
 const anchor=plan.battleGripAnchor;
 assert.deepEqual(anchor,{clip:'katana',seconds:0});
 const track=JSON.parse(fromArchive('katana-track.json'))[0];
 assert.ok(track.handRotR && track.handRotL && track.gripR && track.gripL);
 for(const mode of ['ready','guard']){
  const v=new Float32Array([0,0,0,0,.76,0,0,1.25,0]);
  const y=plan.battleGripLift(mode,mode==='ready'?.45:.46);
  plan.displaceBattleGrip(v,y);
  assert.equal(v[1],0);
  assert.ok(Math.abs((v[4]-.76)-y)<1e-6);
  assert.ok(Math.abs((v[7]-1.25)-y)<1e-6);
 }
 assert.equal(plan.battleGripLift('ready',.45,true),0);
});
test('battle face light adds a warm fill without relighting exploration heroes or companions',()=>{
 assert.equal(cel.heroBattleFill(false),0);
 assert.ok(cel.heroBattleFill(true)>.4);
});

test('a defending foe never steps in on the player’s turn and only recedes after impact',()=>{
 const hero={x:1,z:-2};
 for(const foe of [{x:4,z:1},{x:-4,z:-5},{x:1,z:2}]){
  const base=Math.hypot(foe.x-hero.x,foe.z-hero.z),cue=plan.archiveTiming.attack.impact;
  const shot=(elapsed,acted=true,clearance=.9)=>plan.fieldEnemyReaction({mode:'attack',elapsed,acted,hero,foe,clearance});
  for(const t of [0,cue-150,cue-1,cue]){
   const p=shot(t);assert.deepEqual({x:p.x,z:p.z},foe);
  }
  const next=shot(cue+150);
  assert.ok(Math.hypot(next.x-hero.x,next.z-hero.z)>base+.45);
  const closed=shot(cue+185,true,.1);
  assert.ok(Math.abs(Math.hypot(closed.x-hero.x,closed.z-hero.z)-base-.1)<1e-9);
  assert.deepEqual({...shot(cue+150,false),offset:0},{...foe,offset:0});
  for(let t=cue;t<=plan.archiveTiming.attack.length;t+=35)assert.ok(shot(t).offset>=0);
 }
});

test('attack animation gives more time to anticipation without changing the authored impact frame',()=>{
 const clip=plan.archiveTiming.attack.clip/1000;
 const cue=(plan.archiveTiming.attack.impact-plan.archiveTiming.attack.pre)/1000;
 assert.equal(plan.expressiveAttackTime(0,clip),0);
 assert.equal(plan.expressiveAttackTime(cue,clip),cue);
 assert.equal(plan.expressiveAttackTime(clip,clip),clip);
 assert.ok(plan.expressiveAttackTime(cue*.72,clip)<cue*.64);
 assert.ok(plan.expressiveAttackTime(cue+(clip-cue)*.35,clip)>cue+(clip-cue)*.42);
 let last=-1;
 for(let t=0;t<=clip;t+=.008){
  const pose=plan.expressiveAttackTime(t,clip);assert.ok(pose>=last&&pose<=clip);last=pose;
 }
});
