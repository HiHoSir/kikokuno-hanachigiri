import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {advanceRide,rideFrame,SHIKIGAMI_OUTLINE,RIDE,shikigamiCurl,rideTerrain} from '../../game/shirotae-ride.mjs';
import {battleMotionFor,WHITE_MOTION_KEYS,releaseAnchor} from '../../game/shirotae-battle-motion.mjs';
test('fast ride grows before rising, lowers before dismissing, reverses without a discontinuity and stops at context boundaries',()=>{
 let s=advanceRide(null,{fast:true,speed:2.8,dt:.1});let p=rideFrame(s,0,false);
 assert.ok(p.growth>0&&p.growth<1);assert.equal(p.lift,0);
 for(let i=0;i<8;i++)s=advanceRide(s,{fast:true,speed:2.8,dt:.1});
 p=rideFrame(s,0,false);assert.equal(p.growth,1);assert.equal(p.lift,RIDE.height);
 assert.ok(rideFrame(s,.2,false).lift>p.lift);assert.equal(rideFrame(s,.2,true).lift,RIDE.height);
 s=advanceRide(s,{fast:false,speed:1.4,dt:.1});assert.equal(rideFrame(s,0,true).growth,1);assert.ok(rideFrame(s,0,true).lift<RIDE.height);
 const before=s.level;s=advanceRide(s,{fast:true,speed:2.8,dt:.05});assert.ok(s.level>=before&&s.level<before+.08);
 s=advanceRide(s,{fast:false,speed:0,dt:.01,reset:true});assert.deepEqual(s,{level:0,wanted:false});assert.equal(rideFrame(s,0,false).visible,false);
});
test('paper has exact head arms legs silhouette, stable flat sole centre, no bob in reduced motion',()=>{
 assert.equal(SHIKIGAMI_OUTLINE.length,19);assert.deepEqual(SHIKIGAMI_OUTLINE[0],[-4,-16]);
 for(const x of [-.18,0,.18])for(const z of [-.20,0,.20])assert.equal(shikigamiCurl(x,z,2,1),0);
 assert.ok(Math.abs(shikigamiCurl(.65,.1,2,1))<.065);
 const source=readFileSync(new URL('../../prototypes/combat-lab/dist/motion-effects.mjs',import.meta.url),'utf8');assert.ok(source.includes(JSON.stringify(SHIKIGAMI_OUTLINE)));
 assert.equal(rideTerrain(()=>0,0,0,0).safe,true);assert.equal(rideTerrain(x=>x>.2?.5:0,0,0,0).safe,false);
});
test('battle clip choice and time keys retain existing timing; pin release anchor until next action',()=>{
 assert.equal(battleMotionFor({mode:'paper'}),'paper');assert.equal(battleMotionFor({mode:'spell',whiteArt:'whiteHeal'}),'heal');assert.equal(battleMotionFor({mode:'spell',whiteArt:'whiteWind'}),'wind');assert.equal(battleMotionFor({mode:'heroCast'}),null);
 assert.ok(WHITE_MOTION_KEYS.paper.includes(.800));assert.ok(WHITE_MOTION_KEYS.paper.includes(1.170));assert.equal(WHITE_MOTION_KEYS.paper.at(-1),2);assert.ok(WHITE_MOTION_KEYS.wind.includes(1.66));assert.equal(WHITE_MOTION_KEYS.heal.at(-1),2.44);
 const h1={x:1,y:2,z:3},h2={x:4,y:5,z:6},h3={x:7,y:8,z:9};
 let a=releaseAnchor(null,9,650,h1);assert.deepEqual(a.from,h1);a=releaseAnchor(a,9,800,h2);assert.deepEqual(a.from,h2);a=releaseAnchor(a,9,1050,h3);assert.deepEqual(a.from,h2);a=releaseAnchor(a,10,650,h3);assert.deepEqual(a.from,h3);
});
