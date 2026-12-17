import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {dispatch,start} from '../../prototypes/combat-lab/dist/state.mjs';
import {archiveTiming,decodeCombatClip,sampleCombatClip,fieldCombatShot,fieldCombatWeight,motionForBattle} from '../../game/field-combat-plan.mjs';
import {ENEMIES,OPENING_HERO} from '../../game/opening-encounters.mjs';

test('opening battle uses the reviewed model bank and authored phase cues, without altering combat-lab defaults',()=>{
 const bank=fs.readFileSync(new URL('../../authoring/hizuki-c2/2026-12-17/combat/katana-combat.bin',import.meta.url));
 const b=decodeCombatClip(bank.buffer.slice(bank.byteOffset,bank.byteOffset+bank.byteLength),12454);
 assert.equal(b.count,61);assert.throws(()=>decodeCombatClip(bank.buffer.slice(bank.byteOffset,bank.byteOffset+bank.byteLength),11315));
 const data=new Float32Array(b.width),clip={firstFrame:0,count:b.count,seconds:1.54};
 assert.equal(sampleCombatClip(b,clip,1.54,data).previous,60);
 const open=dispatch(start(),{type:'encounter',setup:{vitals:{hp:42,mp:15},hero:OPENING_HERO,enemy:ENEMIES.frog,timing:archiveTiming}},0);
 const tick=(s,t)=>dispatch(s,{type:'tick'},t);
 assert.equal(tick(open,1479).mode,'enter');
 let s=dispatch(tick(open,1480),{type:'action',value:'attack'},1600);
 assert.equal(motionForBattle(s.mode,s.acted),'katana');
 assert.equal(tick(s,1600+archiveTiming.attack.impact-1).enemy,10);
 assert.equal(tick(s,1600+archiveTiming.attack.impact).enemy,4);
 assert.equal(tick(s,1600+archiveTiming.attack.length).mode,'enemy');
});
test('battle shot faces the pair on the original camera side and blends exactly back to field',()=>{
 const hero={x:0,z:0,y:0},foe={x:1.35,z:0,y:.12},base={eye:[-1,2,4],focus:[2,1,-3],fov:46};
 for(const aspect of [.46,1.8]){
  const pose=(mode,progress)=>fieldCombatShot({base,hero,foe,aspect,mode,progress,height:()=>0});
  assert.deepEqual(pose('enter',0),base);
  assert.deepEqual(pose('leave',1),base);
  const b=pose('ready',1);assert.ok(b.eye[2]>0);assert.ok(b.focus[0]>hero.x&&b.focus[0]<foe.x);
  assert.ok(b.focus[1]>.35&&b.focus[1]<1.1);assert.ok(b.eye[1]>1.65);
 }
});

test('enter and return use the old bamboo easing without a blackout',()=>{
 assert.equal(fieldCombatWeight('enter',0),0);
 assert.ok(fieldCombatWeight('enter',.3)>0);
 assert.equal(fieldCombatWeight('leave',1),0);
 assert.equal(fieldCombatWeight('enter',.3,true),1);
});

test('guarded travel keeps the upper silhouette intact and reaches the exact authored poses at its endpoints',async()=>{
 const {composeGuardedStep}=await import('../../game/field-combat-plan.mjs');
 assert.equal(typeof composeGuardedStep,'function','the battle needs a guarded stride, not an exploration walk');
 const start=Float32Array.of(0,.04,0, 0,.72,.2, 0,1.2,0);
 const end=Float32Array.of(0,.07,0, .2,.91,.25, 0,1.22,0);
 const walk=Float32Array.of(0,.14,.40, .32,.68,.1, 0,1.2,0),mean=Float32Array.of(0,.04,.1,0,.72,.2,0,1.2,0);
 const out=new Float32Array(start.length);
 const sample=(pose,stride)=>composeGuardedStep(out,start,end,walk,mean,pose,stride);
 sample(0,0);assert.deepEqual(out,start);
 sample(0,1);assert.deepEqual(out.slice(3),start.slice(3));assert.ok(out[2]>.2);
 sample(1,0);assert.deepEqual(out,end);
});

test('the command shot sees Hizuki from the front quarter, not the encounter shoulder',async()=>{
 const {fieldCommandShot}=await import('../../game/field-combat-plan.mjs');
 assert.equal(typeof fieldCommandShot,'function');
 const hero={x:0,z:0,y:0},foe={x:3.7,z:0,y:0},wide={eye:[-3,1.8,2],focus:[1.7,.6,0],fov:48};
 for(const aspect of [.46,1.9]){
  const shot=fieldCommandShot({hero,foe,wide,aspect,height:()=>0,blocked:(_,z)=>z>1});
  assert.ok(shot.eye[0]>0&&shot.eye[2]<0);
  assert.ok(shot.focus[1]>.86);
 }
});
