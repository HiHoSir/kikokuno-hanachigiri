import test from 'node:test';
import assert from 'node:assert/strict';
import {regionalGroundSample} from '../../game/sawane-regional-art.mjs';
import {fieldTerrain,fieldBrook} from '../../game/northeast-field.mjs';
test('damp ground follows the actual brook surface and falls away gradually on dry land',()=>{
 const z=-3.8,b=fieldBrook(0,z),points=[];
 for(let x=b.center+b.width;x<b.center+b.width+1.3;x+=.025){
  const t=fieldTerrain(x,z),above=t.y-b.y;
  if(above>=.025&&above<.12)points.push({x,t});
 }
 assert.ok(points.length,'there is an exposed damp bank');
 const {x,t}=points[0];
 const sample=regionalGroundSample('field',x,z);
 assert.ok(sample.dampBank>.6);
 assert.equal(regionalGroundSample('field',b.center+4,z).dampBank,0);
 assert.equal(regionalGroundSample('field',b.center,-20).dampBank,0);
 assert.ok(sample.rgb.every(Number.isFinite));
 assert.ok(sample.mix>.1,'the low exposed bank has visible damp earth');
});
test('spring runoff shares its damp footprint with the actual seep layout',async()=>{
 const {FOOTHILL_SEEP_PATHS}=await import('../../game/foothill-spring-layout.mjs');
 for(const path of FOOTHILL_SEEP_PATHS){
  const {x,z}=path[0];
  assert.ok(regionalGroundSample('field',x,z).dampBank>.65,'wet earth immediately next to spring');
  assert.equal(regionalGroundSample('field',x,z-.7).dampBank,0,'dry beyond tiny seep');
 }
});
