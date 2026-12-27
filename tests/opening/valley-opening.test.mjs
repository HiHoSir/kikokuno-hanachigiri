import {test} from 'node:test';
import assert from 'node:assert/strict';
import {sampleOpening,openingDuration} from '../../game/opening.mjs';
import {fixedPose} from '../../game/fixed-view.mjs';
import {spawn,canWalk,shrine} from '../../game/world.mjs';
test('the opening reveals the valley, cuts to the mirror, and hands off at the exact playable camera',()=>{
 for(const aspect of [.46,1.5,2.2]){
  const phases=new Set();
  for(let t=0;t<=openingDuration;t+=.08){
   const shot=sampleOpening(t,aspect);
   assert.ok([...shot.eye,...shot.focus].every(Number.isFinite));
   assert.ok(shot.fade>=0&&shot.fade<=1);
   phases.add(shot.id);
  }
  assert.deepEqual([...phases],['brook','fields','mirror','arrival']);
  const end=sampleOpening(openingDuration+.5,aspect),play=fixedPose(spawn,aspect);
  assert.deepEqual(end.eye,play.eye);
  assert.deepEqual(end.focus,play.focus);
  assert.equal(end.finished,true);
  assert.equal(end.showHero,true);
  assert.equal(end.fade,0);
 }
});

test('Hizuki resolves at playable height on the ground directly in front of the mirror before taking a step',()=>{
 const frames=Array.from({length:2200},(_,i)=>sampleOpening(i*.01,1.7));
 assert.ok(frames.some(f=>f.line.includes('天妖の社の水上門')));
 const charge=frames.findIndex(f=>f.portal>.55&&!f.showHero);
 const resolve=frames.findIndex(f=>f.showHero&&f.arrival?.reveal>0&&f.arrival.reveal<1);
 const walking=frames.findIndex(f=>f.arrival?.walking);
 assert.ok(charge>=0&&resolve>charge&&walking>resolve);
 const f=frames[resolve].arrival;
 assert.equal(f.x,shrine.x);
 assert.ok(f.z>shrine.z+shrine.d/2&&f.z<shrine.z+1.85);
 assert.ok(canWalk(f.x,f.z));
 for(const shot of frames.slice(resolve,walking)){
  assert.equal(shot.arrival.x,f.x);assert.equal(shot.arrival.z,f.z);
 }
 assert.equal(frames[walking].arrival.reveal,1);
});

test('the intro walks at gameplay pace without clipping and hands over the exact final pose',()=>{
 let prev=null,distance=0, walking=0;
 for(let t=14.2;t<openingDuration+.1;t+=.01){
  const {arrival}=sampleOpening(t,1.7);
  assert.ok(canWalk(arrival.x,arrival.z));
  if(arrival.walking)walking++;
  if(prev){const step=Math.hypot(arrival.x-prev.x,arrival.z-prev.z);assert.ok(step<.013,step);distance+=step;}
  prev=arrival;
 }
 assert.ok(walking>260&&distance>3.3);
 assert.equal(prev.walking,false);assert.equal(prev.x,spawn.x);assert.equal(prev.z,spawn.z);
 assert.ok(Math.abs(prev.bearing-.43)<1e-8);
});

test('the story gate waits for the request and for the player to help',async()=>{
 const {sluiceBeat}=await import('../../game/sluice.mjs');
 const start=sluiceBeat('unmet');
 assert.equal(start.next,'asked');
 assert.match(start.lines.join(''),/水門/);
 assert.equal(start.liftsGate,false);
 const helped=sluiceBeat(start.next);
 assert.equal(helped.liftsGate,true);
 assert.equal(helped.next,'helped');
 assert.equal(sluiceBeat(helped.next).liftsGate,false);
});

test('a title choice made during asset loading is queued once rather than silently ignored',async()=>{
 const {createOpeningLaunchGate}=await import('../../game/opening.mjs');
 let ready=false,ran=0,confirmed=0;
 const gate=createOpeningLaunchGate(()=>ready,()=>confirmed++);
 assert.equal(gate.request(()=>ran++),'queued');assert.equal(ran,0);
 assert.equal(gate.request(()=>ran+=10),'pending');assert.equal(ran,0);
 assert.equal(gate.flush(),false);
 ready=true;assert.equal(gate.flush(),true);assert.equal(ran,1);assert.equal(confirmed,1);
 assert.equal(gate.flush(),false);
 assert.equal(gate.request(()=>ran++),'launched');assert.equal(ran,2);
});
