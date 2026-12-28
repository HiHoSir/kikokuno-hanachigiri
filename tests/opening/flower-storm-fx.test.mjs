import test from 'node:test';
import assert from 'node:assert/strict';
import * as fx from '../../game/flower-storm-fx.mjs';
const base={mode:'heroCast',heroArt:'flowerStorm',enemy:80,enemies:[{hp:80},{hp:0}],acted:false};
test('the effect exists only within the cast window and uses living or actually hit slots',()=>{
 assert.equal(fx.flowerStormCue(base,-451),null);
 assert.deepEqual(fx.flowerStormCue(base,-300).indices,[0]);
 assert.deepEqual(fx.flowerStormCue({...base,acted:true,hitEnemyIndices:[0,1]},0).indices,[0,1]);
 assert.equal(fx.flowerStormCue({...base,heroArt:'flowerBlade'},0),null);
 assert.equal(fx.flowerStormCue(base,560),null);
 assert.deepEqual(fx.flowerStormCue({...base,enemies:undefined},0).indices,[0]);
});
test('the spell uses a finite shared sprite budget and a readable reduced motion cue',()=>{
 for(const [w,h] of [[393,852],[852,393]]){
  const input={age:0,points:[[w*.25,h*.4],[w*.6,h*.34]],source:[w*.5,h*.7],w,h};
  const frame=fx.flowerStormLayout(input);
  assert.equal(frame.petals.length,48);assert.equal(frame.strokes.length,3);
  assert.ok([...frame.petals,...frame.strokes].every(p=>[p.x,p.y,p.size,p.angle,p.alpha].every(Number.isFinite)&&p.alpha>=0&&p.alpha<=1));
  const reduced=fx.flowerStormLayout({...input,reduced:true});
  assert.equal(reduced.petals.length,12);assert.equal(reduced.strokes.length,1);
  assert.notDeepEqual(fx.flowerStormLayout({...input,age:220}),frame);
  assert.deepEqual(fx.flowerStormLayout({...input,age:560}),{petals:[],strokes:[]});
 }
});
test('offscreen opponent positions keep the visible gust inside the viewport without changing the camera',()=>{
 const out=fx.flowerStormLayout({age:0,points:[[500,430],[999,430]],source:[150,600],w:393,h:852});
 assert.ok(out.strokes.every(p=>p.x>=393*.2&&p.x<=393*.78));
 assert.ok(out.petals.some(p=>p.x>0&&p.x<393&&p.y>0&&p.y<852));
});
