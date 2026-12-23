import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {buildLakeside} from '../../game/lakeside-scene.mjs';
import {MIZUCHI_LOOK,MIZUCHI_POOL,streamY,WATER,lakeWaterLevel} from '../../game/lakeside.mjs';

test('lake, creek, pool and spring use animated water of the Sawane family, preserve the water level and update even before the boss reveal',()=>{
 const scene=new T.Scene();
 Object.assign(scene.userData,{naturePolish:true,sawaneRegional:true,natureCraft:true,natureScenery:true});
 const stage=buildLakeside(scene,true,true,false);
 const meshes=[];
 scene.traverse(o=>{if(o.userData.natureWater)meshes.push(o)});
 assert.deepEqual(new Set(meshes.map(o=>o.userData.natureWater.kind)),new Set(['lake','brook','pool']));
 const spring=scene.getObjectByName('mizuchi-pool-spring');
 for(const mesh of [...meshes,spring]){
  assert.ok(mesh.material.isShaderMaterial,mesh.name||mesh.userData.natureWater.kind);
  assert.equal(mesh.material.userData.waterFamily,'sawane');
  assert.ok(Number.isFinite(mesh.material.uniforms.clock.value));
 }
 const hero={...MIZUCHI_LOOK},cam=new T.PerspectiveCamera();
 stage.update(3,false,cam,hero,'helped',3,null,3,false,false);
 stage.updateMizuchi(3,hero,0,false,Infinity);
 for(const mesh of [...meshes,spring])assert.equal(mesh.material.uniforms.clock.value,3);
 const lake=meshes.find(o=>o.userData.natureWater.kind==='lake');
 const pool=meshes.find(o=>o.userData.natureWater.kind==='pool');
 const depth=pool.geometry.getAttribute('waterDepth');
 assert.equal(depth.count,pool.geometry.getAttribute('position').count);
 assert.ok(Math.max(...depth.array)>.75&&Math.min(...depth.array)<.1);
 const before=Array.from(pool.geometry.getAttribute('position').array);
 stage.update(4,false,cam,hero,'helped',4,null,4,false,true);
 stage.updateMizuchi(4,hero,0,false,Infinity);
 assert.equal(lake.position.y,lakeWaterLevel(true)-WATER);
 assert.equal(pool.material.uniforms.restored.value,1);
 const after=pool.geometry.getAttribute('position').array;
 for(let i=0;i<after.length;i+=3){
  assert.equal(after[i],before[i]);assert.equal(after[i+2],before[i+2]);
  assert.ok(Math.abs(after[i+1]-before[i+1]-(streamY(before[i],true)-streamY(before[i],false)))<1e-5);
 }
 const splash=scene.getObjectByName('mizuchi-spring-spray');
 assert.ok(splash?.geometry.getAttribute('position').count>72);
 assert.ok(Array.from(splash.geometry.getAttribute('position').array).every(Number.isFinite));
 assert.ok(MIZUCHI_POOL.r>0);
});
