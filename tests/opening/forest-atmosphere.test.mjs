import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {forestMiasmaTarget,forestMistSites,mountForestAtmosphere} from '../../game/forest-atmosphere.mjs';
import {toContinuousWorld} from '../../game/wind-field-model.mjs';
import {forestLocalRoad,forestLocalTerrain,FOREST_LOCAL_POINTS} from '../../game/forest-dungeon-layout.mjs';
import {futureIslandTerrain} from '../../game/world-island-outlines.mjs';
import {WEST_REGION_OFFSET} from '../../game/earth-journey.mjs';
const atlas={x:283,z:72},world=toContinuousWorld(atlas),done=['forest-contract'];
test('darkness is scoped to Shizukumori and the single saved contract flag',()=>{
 assert.ok(forestMiasmaTarget('world',world,[])>.85);
 assert.ok(forestMiasmaTarget('windfield',atlas,[])>.85);
 assert.equal(forestMiasmaTarget('world',{x:0,z:0},[]),0);
 assert.equal(forestMiasmaTarget('windfield',{x:211,z:60},[]),0);
 for(const zone of ['forest-dungeon','forest-sanctum','woodwork-village']){assert.ok(forestMiasmaTarget(zone,{x:0,z:0},[])>.6);assert.equal(forestMiasmaTarget(zone,{x:0,z:0},done),0);}
 assert.equal(forestMiasmaTarget('world',world,done),0);
 assert.equal(forestMiasmaTarget('east-port',{x:0,z:0},[]),0);
});
test('mist centers are grounded and bounded, not floating over water or the walking trail',()=>{
 const h=()=>2;
 for(const zone of ['world','windfield','forest-dungeon','forest-sanctum','woodwork-village']){
  const rows=forestMistSites(zone,h);assert.ok(rows.length>=8&&rows.length<=60,zone);
  for(const p of rows){assert.ok(p.y>2&&p.y<9);assert.ok(p.w>0&&p.h>0);
   if(zone==='world'||zone==='windfield'){const q=zone==='world'?{x:p.x+WEST_REGION_OFFSET.x,z:p.z+WEST_REGION_OFFSET.z}:p;assert.equal(futureIslandTerrain(q.x,q.z)?.outlineIsland,'forest');assert.ok(futureIslandTerrain(q.x,q.z).shore>1);}
   if(zone==='forest-dungeon'){const q=forestLocalTerrain(zone,p.x,p.z);assert.ok(q.road>2&&!q.water&&!q.bridge);}
  }
 }
});
test('cleansing restores original fog, disables the one non-shadow haze batch and works with saved flag',()=>{
 const scene=new T.Scene();scene.fog=new T.Fog(0xb7c8ab,21,65);const original=scene.fog.clone();
 const fx=mountForestAtmosphere(scene,'forest-dungeon',()=>2);assert.equal(fx.mesh.material.depthWrite,false);assert.equal(fx.mesh.castShadow,false);assert.ok(fx.mesh.userData.staticShadowDisabled);
 fx.setHandled([],true);fx.update(.1,1,FOREST_LOCAL_POINTS.dense,false);assert.ok(fx.mesh.visible);assert.ok(scene.fog.far<original.far);
 fx.setHandled(done,true);fx.update(.1,2,FOREST_LOCAL_POINTS.dense,false);assert.equal(fx.mesh.visible,false);assert.equal(scene.fog.color.getHex(),original.color.getHex());assert.equal(scene.fog.near,original.near);assert.equal(scene.fog.far,original.far);
});

test('local curse shades the actual nearby forest surfaces and sky without modifying shared source materials',()=>{
 const scene=new T.Scene();scene.fog=new T.Fog(0xb7c8ab,21,65);
 const shared=new T.MeshBasicMaterial({color:0xffffff}),ground=new T.Mesh(new T.PlaneGeometry(),shared);ground.userData.surface=true;scene.add(ground);
 const fx=mountForestAtmosphere(scene,'forest-sanctum',()=>2);assert.notEqual(ground.material,shared);
 const shader={uniforms:{},vertexShader:'#include <project_vertex>',fragmentShader:'#include <opaque_fragment>'};ground.material.onBeforeCompile(shader);
 assert.match(shader.fragmentShader,/forestSurfaceShade/);assert.equal(shader.uniforms.forestSurfaceShade.value,0);
 fx.setHandled([],true);fx.update(.1,1,FOREST_LOCAL_POINTS.contract,false);assert.ok(shader.uniforms.forestSurfaceShade.value>=.65);
 fx.setHandled(done,true);fx.update(.1,2,FOREST_LOCAL_POINTS.contract,false);assert.equal(shader.uniforms.forestSurfaceShade.value,0);
 assert.equal(shared.color.getHex(),0xffffff);
});

test('the chapter contract can be stored and restored through the actual save slots',async()=>{
 const {checkpoint}=await import('../../tools/party-qa-fixtures.mjs');const {writeSuspend,loadSuspend}=await import('../../game/suspend.mjs');
 const save=checkpoint('forest-sanctum',FOREST_LOCAL_POINTS.contract,2),bytes={};save.windFlags=31;save.innerVesselDock='forest';save.handled.push('wind-tengu','woodwork-intro','forest-dense-seen','forest-gap-seen','forest-history-seen','forest-anger-quelled','forest-woodcutter-agreed','forest-boundary-renewed','forest-contract');
 const storage={getItem:k=>bytes[k]??null,setItem:(k,v)=>bytes[k]=v};assert.equal(writeSuspend(storage,save),true);assert.ok(loadSuspend(storage).handled.includes('forest-contract'));
});

test('the anomaly has distinct rising plumes and low flowing banks, with one bounded animated batch',()=>{
 const rows=forestMistSites('forest-sanctum',()=>2);
 assert.ok(rows.filter(p=>p.plume===1&&p.h>=3.4).length>=4,'visible wisps rising around the sacred tree');
 assert.ok(rows.filter(p=>p.plume===0&&p.w>p.h).length>=8,'low drifting mist in the woodland');
 assert.ok(rows.length<=60);
 const scene=new T.Scene();scene.fog=new T.Fog(0xb7c8ab,21,65);const fx=mountForestAtmosphere(scene,'forest-sanctum',()=>2);
 assert.ok(fx.mesh.geometry.getAttribute('plume'));assert.equal(fx.mesh.geometry.getAttribute('position').count,(rows.length+2)*4);
 fx.setHandled([],true);fx.update(.1,1,FOREST_LOCAL_POINTS.contract,false);const base=fx.snapshot();assert.equal(base.surfaceShade,.88);assert.equal(fx.mesh.material.uniforms.mistTime.value,1);
 fx.update(.1,5,FOREST_LOCAL_POINTS.contract,false);assert.equal(fx.snapshot().surfaceShade,base.surfaceShade);assert.equal(fx.mesh.material.uniforms.mistTime.value,5);
 fx.update(.1,9,FOREST_LOCAL_POINTS.contract,true);assert.equal(fx.mesh.material.uniforms.mistTime.value,0);
 fx.setHandled(done,true);fx.update(.1,0,FOREST_LOCAL_POINTS.contract,true);assert.equal(fx.mesh.visible,false);assert.equal(fx.snapshot().surfaceShade,0);
});

test('the approved dark forest also restricts visibility before cleansing without changing its surface tint',()=>{
 const scene=new T.Scene();scene.fog=new T.Fog(0xb7c8ab,21,65);const fx=mountForestAtmosphere(scene,'forest-sanctum',()=>2);
 fx.setHandled([],true);fx.update(.1,3,FOREST_LOCAL_POINTS.contract,false);assert.equal(fx.snapshot().surfaceShade,.88);assert.ok(scene.fog.near<=3&&scene.fog.far<=13);assert.ok(fx.snapshot().envelopment>=.6);
 fx.setHandled(done,true);fx.update(.1,4,FOREST_LOCAL_POINTS.contract,false);assert.equal(scene.fog.near,21);assert.equal(scene.fog.far,65);assert.equal(fx.snapshot().surfaceShade,0);
});

test('nearby haze envelops both characters without a clear circle, remains in the same depth-tested batch, and vanishes on cleansing or outside the forest',()=>{
 const scene=new T.Scene();scene.fog=new T.Fog(0xb7c8ab,21,65);const fx=mountForestAtmosphere(scene,'forest-sanctum',()=>2);
 fx.setHandled([],true);fx.update(.1,1,FOREST_LOCAL_POINTS.contract,false);
 assert.ok(fx.snapshot().envelopment>=.6);
 assert.equal(fx.mesh.material.uniforms.nearFade,undefined);
 assert.equal(fx.mesh.geometry.getAttribute('nearLayer').array.filter(n=>n>0).length,8);
 assert.ok(fx.mesh.material.depthTest&&!fx.mesh.material.depthWrite);
 assert.ok(fx.mesh.geometry.getAttribute('position').count<=60*4);
 fx.setHandled(done,true);fx.update(.1,2,FOREST_LOCAL_POINTS.contract,false);
 assert.equal(fx.snapshot().envelopment,0);assert.equal(fx.mesh.visible,false);
 const wideScene=new T.Scene();wideScene.fog=new T.FogExp2(0xb9cdd2,.0101);const wide=mountForestAtmosphere(wideScene,'world',()=>2);
 wide.setHandled([],true);wide.update(.1,1,{x:17,z:-7},false);assert.equal(wide.snapshot().envelopment,0);
 wide.update(1,2,world,false);assert.ok(wide.snapshot().envelopment>0);
});
