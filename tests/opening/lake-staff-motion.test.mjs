import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {staffMotion} from '../../prototypes/current/dist/lake-interior-3d/staff-motion.mjs';
import {greetingRow} from '../../prototypes/current/dist/inn-study/counter-facing.mjs';
const base=new URL('../../prototypes/current/dist/',import.meta.url);
const atlas=(p)=>JSON.parse(readFileSync(new URL(p,base)));
const clerk={x:124,z:81}, inn={x:149,z:274};
const catalog=[
 [atlas('tea-study/assets/tea-hostess-c2.json'),clerk,true],
 [atlas('inn-study/assets/nakai-c2-reception.json'),inn,false],
];
for(const [a,spot,approach] of catalog){
 const kind=approach?'tea':'inn', neutral=3;
 test(kind+' reuses left/right gaze, returns to neutral out of range and ignores people behind',()=>{
  const m=staffMotion(a,spot,approach);
  const follow=(x,z,t)=>{let state;for(let i=0;i<25;i++)state=m.update({x:spot.x+x,z:spot.z+z},t+i*.04,.04,false);return state.col};
  assert.equal(follow(-40,65,0)<neutral,true);
  assert.equal(follow(45,65,1)>neutral,true);
  assert.equal(follow(20,-10,2),neutral);
  assert.equal(follow(-45,220,3),neutral);
 });
 test(kind+' restores authored bow timing and facing without looping at the counter',()=>{
  const m=staffMotion(a,spot,approach), guest={x:spot.x+20,z:spot.z+52};
  const pose=m.update(guest,10,.016,true);
  assert.equal(pose.bowing,approach);
  m.greet(guest,10.05);
  const t0=approach?10:10.05;
  const frame=a.greeting[4];const elapsed=(a.greeting[3].until+frame.until)/2;
  const halfway=m.update(guest,t0+elapsed,.04,true);
  assert.equal(halfway.bowing,true);
  assert.equal(halfway.col,a.frames?.[frame.frame]??frame.frame);
  assert.equal(halfway.row,greetingRow(a,{x:spot.x,y:spot.z},{x:guest.x,y:guest.z}));
  const done=m.update(guest,t0+1.1,.04,true);
  assert.equal(done.bowing,false);assert.equal(done.row,0);
  assert.equal(m.update(guest,t0+3.6,.04,true).bowing,false);
  m.reset();
  assert.equal(m.update(guest,t0+4,.04,true).bowing,approach);
 });
}
