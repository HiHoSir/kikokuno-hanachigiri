import test from 'node:test';
import assert from 'node:assert/strict';
import {projectHeightShadows} from '../../game/terrain-horizon-shadow.mjs';
test('flat and gently sloped ground does not self-shadow',()=>{
 const size=31,origin=-15;
 for(const slope of [0,.2,-.2]){
  const heights=Float32Array.from({length:size*size},(_,i)=>slope*(i%size+origin));
  const mask=projectHeightShadows(heights,size,{step:1,direction:[1,.55,0]});
  assert.equal(Math.max(...mask),0);
 }
});
test('directional hill shadows land on the leeward side, not the lit side',()=>{
 const size=41,heights=Float32Array.from({length:size*size},(_,i)=>Math.max(0,8-2*Math.abs(i%size-20)));
 const right=projectHeightShadows(heights,size,{step:1,direction:[1,.55,0]}),left=projectHeightShadows(heights,size,{step:1,direction:[-1,.55,0]});
 const i=(x,z)=>z*size+x;
 assert(right[i(12,20)]>.75);assert.equal(right[i(28,20)],0);
 assert(left[i(28,20)]>.75);assert.equal(left[i(12,20)],0);
 assert.equal(right[i(20,20)],0,'peak remains light');
});

import * as T from '../../game/assets/three.mjs';
import {rasterTerrainHeights,createTerrainHorizon} from '../../game/terrain-horizon-shadow.mjs';
import {localShadowProfile,installLocalDirectionalShadows} from '../../game/local-directional-shadow.mjs';
test('actual mesh geometry provides heights; hidden restored version and water are excluded',()=>{
 const g=new T.PlaneGeometry(10,10,10,10).rotateX(-Math.PI/2),p=g.attributes.position;
 for(let i=0;i<p.count;i++)p.setY(i,Math.max(0,4-Math.abs(p.getX(i))));
 const mesh=new T.Mesh(g,new T.MeshBasicMaterial());mesh.userData.surface=true;
 const hidden=mesh.clone();hidden.position.y=50;hidden.visible=false;
 const h=rasterTerrainHeights([mesh,hidden],{originX:-5,originZ:-5,size:11,step:1});
 assert.equal(h[5*11+5],4);assert.equal(h[5*11],0);
 const scene=new T.Scene(),light=new T.DirectionalLight();scene.add(light,mesh);
 const water=mesh.clone();water.userData.water=true;scene.add(water);
 const step=installLocalDirectionalShadows(scene,'world',false,null,{terrain:true});
 step({x:0,z:0});const q=scene.userData.localDirectionalShadow;
 assert.equal(q.terrainSources,1);assert.equal(mesh.castShadow,false);assert.equal(water.castShadow,false);
 assert.equal(q.terrainMask.updates,1);assert(q.terrainMask.estimatedBytes<25_000);
 const sh={uniforms:{},vertexShader:'#include <project_vertex>',fragmentShader:'#include <opaque_fragment>'};mesh.material.onBeforeCompile(sh);assert.match(sh.fragmentShader,/max\(localCastAmount\(\)\*localCastStrength,terrainHorizonAmount\(\)\)/);
 step({x:1,z:1});assert.equal(q.terrainMask.updates,1);
});

test('the world-aligned mask stays identical in the overlap when the static light anchor advances',()=>{
 const g=new T.PlaneGeometry(150,150,150,150).rotateX(-Math.PI/2),p=g.attributes.position;
 for(let i=0;i<p.count;i++)p.setY(i,Math.max(0,9-1.8*Math.abs(p.getX(i)))+1);
 const mesh=new T.Mesh(g,new T.MeshBasicMaterial()),trial=createTerrainHorizon({...localShadowProfile('world'),direction:[1,.55,0]});
 trial.refresh([mesh],{x:0,z:0});const a=trial.uniforms.terrainShadowMask.value.image.data.slice(),n=trial.uniforms.terrainShadowMask.value.image.width;
 trial.refresh([mesh],{x:12,z:0});const b=trial.uniforms.terrainShadowMask.value.image.data;
 for(let z=5;z<n-5;z++)for(let x=5;x<n-17;x++)assert.equal(a[(z*n+x+12)*4],b[(z*n+x)*4]);
 assert(trial.stats().strongPixels>0);
});

// The approved ground shadow is now standard, including future maps whose
// actual ground uses the shared material rather than an explicit surface tag.
test('outdoor terrain casts by default with a stronger shadow than its trees, caves remain excluded',()=>{
 const make=(area,options)=>{
  const scene=new T.Scene(),light=new T.DirectionalLight(),geo=new T.PlaneGeometry(50,50,50,50).rotateX(-Math.PI/2),p=geo.attributes.position;
  for(let i=0;i<p.count;i++)p.setY(i,Math.max(0,10-2*Math.abs(p.getZ(i)))+1);
  const mat=new T.MeshBasicMaterial();mat.name='sawane-continuous-ground';
  const ground=new T.Mesh(geo,mat);scene.add(light,ground);
  const update=installLocalDirectionalShadows(scene,area,false,null,options);update({x:0,z:0});
  const shader={uniforms:{},vertexShader:'#include <project_vertex>',fragmentShader:'#include <opaque_fragment>'};ground.material.onBeforeCompile(shader);
  return {info:scene.userData.localDirectionalShadow,scene,shader,update};
 };
 for(const area of ['world','forest-dungeon','forest-sanctum','future-village']){
  const a=make(area);assert.equal(a.info.terrainSources,1,area);assert.ok(a.info.terrainMask.strongPixels>0,area);
  assert.ok(a.shader.uniforms.terrainShadowStrength.value>=.44&&a.shader.uniforms.terrainShadowStrength.value>a.shader.uniforms.localCastStrength.value,area);
 }
 assert.equal(make('clay').info.terrainMask,null);
 assert.equal(make('world',{terrain:false}).info.terrainMask,null);
});

test('leaving a scene releases the terrain GPU texture and recreates it without stale or missing shadows',async()=>{
 const {releaseLocalDirectionalShadow}=await import('../../game/local-directional-shadow.mjs');
 const scene=new T.Scene(),light=new T.DirectionalLight(),ground=new T.Mesh(new T.PlaneGeometry(30,30,30,30).rotateX(-Math.PI/2),new T.MeshBasicMaterial());ground.userData.surface=true;scene.add(light,ground);
 const update=installLocalDirectionalShadows(scene,'world',false,null,{terrain:true});update({x:0,z:0});const info=scene.userData.localDirectionalShadow;
 const shader={uniforms:{},vertexShader:'#include <project_vertex>',fragmentShader:'#include <opaque_fragment>'};ground.material.onBeforeCompile(shader);
 let disposed=0;shader.uniforms.terrainShadowMask.value.addEventListener('dispose',()=>disposed++);
 releaseLocalDirectionalShadow(scene);assert.equal(disposed,1);assert.equal(shader.uniforms.terrainShadowReady.value,0);
 update({x:0,z:0});assert.equal(shader.uniforms.terrainShadowReady.value,1);assert.equal(info.terrainMask.updates,2);
});
