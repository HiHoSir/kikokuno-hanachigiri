import test from 'node:test';
import assert from 'node:assert/strict';
import {Texture,Box3,Vector3} from '../../game/assets/three.mjs';
import {buildInkWoodland} from '../../game/ink-world.mjs';

const forms=[[1.05,-11.6,4.5,true],[16.9,-6.6,6.3,false],[20.8,2,6,false],[-6,-23,4,true,true],[-8,14,5,false]];
const painted=(clearance=[])=>buildInkWoodland(forms,false,clearance,false,null,false,new Texture());
const crowns=forest=>forest.getObjectByName('sawane-painted-boughs');
test('painted boughs share one static cutout batch and do not change walk-blocking footprints',()=>{
 const normal=buildInkWoodland(forms,false),study=painted(),mesh=crowns(study);
 assert.deepEqual(study.userData.trunks,normal.userData.trunks);
 assert.deepEqual(study.userData.natureCanopies,normal.userData.natureCanopies);
 assert.ok(mesh);
 assert.equal(mesh.material.transparent,false);
 assert.equal(mesh.material.depthWrite,true);
 assert.ok(mesh.material.alphaTest>=.4);
 assert.ok(mesh.geometry.attributes.position.count/3<250);
 assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite));
 assert.ok(mesh.geometry.attributes.uv.array.every(n=>n>0&&n<1));
 assert.equal(crowns(normal),undefined);
});
test('painted trees keep a clearance check for nearby eaves and distant trees stay low detail',()=>{
 const box=new Box3(new Vector3(2.58,.8,-12.6),new Vector3(2.74,5,-11.2));
 const a=painted(), b=painted([box]);
 assert.ok(crowns(a).geometry.attributes.position.count>crowns(b).geometry.attributes.position.count);
 assert.deepEqual(b.userData.trunks,buildInkWoodland(forms,false,[box]).userData.trunks);
 assert.ok(b.getObjectByName('maple-far-leaves'));
});
test('streamside cutouts stay anchored and within the trial download budget',async()=>{
 const {fitBankPlants,sawanePaintBudget}=await import('../../game/sawane-painted.mjs');
 const {statSync}=await import('node:fs');
 const source=Array.from({length:54},(_,i)=>({kind:i%2===0?'fern':'susuki',x:i,y:2,z:2,h:.5,seed:i}));
 const cutouts=fitBankPlants(source,new Texture());
 const points=cutouts.geometry.attributes.position;
 assert.equal(Math.min(...Array.from({length:points.count},(_,i)=>points.getY(i))),2);
 assert.ok(points.count/6<=2*sawanePaintBudget.herbs);
 assert.equal(fitBankPlants([],new Texture()),null);
 const total=['sawane-bank-plants','sawane-boughs'].reduce((n,file)=>n+statSync(new URL('../../game/assets/'+file+'.webp',import.meta.url)).size,0);
 assert.ok(total<=sawanePaintBudget.textureBytes,`budget: ${total}`);
});
test('the featured amber tree stays painted beside the actual farmhouse',async()=>{
 const {buildFarmhouse}=await import('../../game/architecture.mjs');
 const {foundations}=await import('../../game/foundation.mjs');
 const {woodlandNearHouse}=await import('../../game/ink-world.mjs');
 const roof=new Box3().setFromObject(buildFarmhouse(foundations.house));
 const spec=[[-13.9,16.1,7.4,true],[-14.7,11,5.9,true],[-15.4,15.2,8.3,false],[-18.3,14.5,7.6,false],
  [-13.6,19,7.9,false],[-17.8,3,6.4,false],woodlandNearHouse,[16.9,-6.6,6.3,false]];
 const study=buildInkWoodland(spec,false,[roof],false,null,false,new Texture());
 assert.ok(study.getObjectByName('amber-painted-trunk'));
 const points=crowns(study).geometry.attributes.position;
 for(let i=0;i<points.count;i++){
  const p=new Vector3().fromBufferAttribute(points,i);
  assert.ok(!roof.clone().expandByScalar(.31).containsPoint(p));
 }
});
