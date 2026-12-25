import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {buildEarthScene} from '../../game/earth-scene.mjs';
import {buildNorthEastField} from '../../game/northeast-field-scene.mjs';
import {buildOverland} from '../../game/overland-scene.mjs';
import {buildLakeside} from '../../game/lakeside-scene.mjs';

test('local earth, foothill and lakeside horizons use continuous shared ranges; broad world uses only real terrain',()=>{
 const cases=[['earth',(s)=>buildEarthScene(s,'earth',false,true)],['field',buildNorthEastField],['world',buildOverland],['lake',buildLakeside]];
 for(const [zone,build] of cases){
  const scene=new T.Scene();
  build(scene,false,true,false);
  const ranges=scene.children.filter(o=>o.userData.naturalRidges===true);
  if(zone==='world'){assert.equal(ranges.length,0,'the shared broad field must not render decorative mountains');continue;}
  assert.equal(ranges.length,1,zone+' must use shared contiguous mountain ridges');
  const m=ranges[0],p=m.geometry.getAttribute('position');
  assert.ok(p.count/3<18000,zone+' distant geometry budget');
  assert.ok(p.array.every(Number.isFinite),zone+' finite vertices');
  assert.ok(m.userData.ranges.length>=3);
  for(const {samples} of m.userData.ranges){
   assert.ok(samples.length>=31,'long connected crest');
   const hs=samples.map(p=>p[1]);
   assert.ok(Math.max(...hs)-Math.min(...hs)>4,'varied elevation');
   assert.ok(hs.some((v,i)=>i>1&&i<hs.length-2&&v>hs[i-1]&&v>hs[i+1]),'distinct crest');
   assert.ok(hs.some((v,i)=>i>1&&i<hs.length-2&&v<hs[i-1]&&v<hs[i+1]),'valley/saddle');
   assert.ok(samples.every((v,i)=>!i||Math.hypot(v[0]-samples[i-1][0],v[2]-samples[i-1][2])>0.1),'no collapsed cone tips');
  }
  assert.equal(m.userData.surface,undefined,'not part of playable terrain');
 }
});

test('each horizon is deterministic and small enough for the distant draw budget, with an unaffected empty area',async()=>{
 const {mountNaturalRidges,NATURAL_RIDGE_AREAS}=await import('../../game/natural-ridges.mjs');
 for(const area of NATURAL_RIDGE_AREAS){
  const a=mountNaturalRidges(new T.Scene(),area),b=mountNaturalRidges(new T.Scene(),area);
  assert.deepEqual(a.geometry.attributes.position.array,b.geometry.attributes.position.array,area);
  assert.ok(a.geometry.attributes.position.count/3<18000);
  assert.ok(a.userData.ranges.length>=3);
 }
 assert.equal(mountNaturalRidges(new T.Scene(),'clay'),null);
 assert.equal(mountNaturalRidges(new T.Scene(),'island'),null);
});
