import test from 'node:test';
import assert from 'node:assert/strict';
import {leapBrushCue,brushContact,readLeapTip} from '../../game/field-leap-brush.mjs';
const impact=755;
const cue=(t,more={})=>leapBrushCue({elapsed:t,impact,hit:true,...more});
test('slash is short, hit burst has no anticipatory flash or false hit',()=>{
 assert.equal(cue(620).slash,0);assert.ok(cue(743).slash>.65);
 assert.equal(cue(754).hit,0);assert.ok(cue(780).hit>.65);
 assert.equal(cue(780,{hit:false}).hit,0);
 assert.equal(cue(780,{close:false}).hit,0);
 assert.equal(cue(780,{reduced:true}).slash,0);
 assert.ok(cue(780,{reduced:true}).hit>0 && cue(780,{reduced:true}).hit<.44);
 assert.deepEqual(cue(1000),{slash:0,hit:0,age:245});
});
test('contact is held on the near side of a reachable foe, not created for a gap',()=>{
 const foe={x:4,y:0,z:1,height:.69}, face=[1,0];
 const hit=brushContact({x:3.75,y:.43,z:.95},foe,face);
 assert.ok(hit.x>=3.65&&hit.x<4&&hit.y>.3&&hit.y<.6);
 assert.equal(brushContact({x:2,y:.43,z:.95},foe,face),null);
});
test('timed tip interpolates positions registered to the approved blade',()=>{
 const track=[{pos:[0,0,0],rot:[0,0,0,1]},{pos:[1,1,0],rot:[0,0,0,1]}];
 const x=readLeapTip(track,{count:2,firstFrame:0,seconds:1},.5);
 assert.ok(Math.abs(x.x-.547)<.0001 && x.y===.5 && x.z===.82);
});

test('critical seal only appears after confirmed contact, briefly, without motion in reduced mode',async()=>{
 const {criticalBrushCue,CRITICAL_BRUSH_MS}=await import('../../game/field-leap-brush.mjs');
 const t=(age,extra={})=>criticalBrushCue({age,hit:true,critical:true,...extra});
 assert.equal(t(-1),null);
 assert.equal(t(35,{hit:false}),null);
 assert.equal(t(35,{critical:false}),null);
 assert.equal(t(CRITICAL_BRUSH_MS),null);
 assert.ok(t(45).opacity>.7);
 assert.ok(t(140).spread>t(45).spread);
 assert.deepEqual(t(35,{reduced:true}).spread,t(140,{reduced:true}).spread);
});

test('critical petals fan outward individually and are still legible during follow-through',async()=>{
 const {criticalBrushCue,criticalPetalLayout}=await import('../../game/field-leap-brush.mjs');
 const at=age=>criticalBrushCue({age,hit:true,critical:true});
 const early=criticalPetalLayout(at(52)),late=criticalPetalLayout(at(270));
 assert.equal(early.length,24);
 assert.equal(new Set(early.map(({rotation})=>rotation)).size,24);
 assert.ok(late.some((p,i)=>Math.hypot(p.x,p.y)>Math.hypot(early[i].x,early[i].y)+.35));
 assert.ok(at(315).opacity>.35);
 assert.ok(early.every(p=>p.size>=.10&&p.size<=.20));
});
