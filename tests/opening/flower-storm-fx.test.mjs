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
test('storm sprites avoid every protected ally rectangle while keeping an expressive gust',()=>{
 const guards=[
  {left:36,right:172,top:278,bottom:618},
  {left:116,right:254,top:285,bottom:644}
 ];
 const overlap=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
 for(const age of [-180,0,180,380]){
  const frame=fx.flowerStormLayout({age,points:[[305,387],[440,375]],source:[110,425],w:393,h:852,guards});
  assert.ok(frame.strokes.length>0,'at least one brush arc remains');
  assert.ok(frame.petals.filter(p=>p.alpha>.1).length>=8,'visible petals remain');
  for(const [sprites,aspect] of [[frame.strokes,.42],[frame.petals,1]]){
   for(const p of sprites.filter(p=>p.alpha>0)){
    const w=p.size*(p.flip??1)/2,h=p.size*aspect/2,c=Math.abs(Math.cos(p.angle)),s=Math.abs(Math.sin(p.angle));
    const rx=w*c+h*s,ry=w*s+h*c,b={left:p.x-rx,right:p.x+rx,top:p.y-ry,bottom:p.y+ry};
    assert.ok(!guards.some(g=>overlap(b,g)),JSON.stringify({p,b,guards}));
   }
  }
 }
});
