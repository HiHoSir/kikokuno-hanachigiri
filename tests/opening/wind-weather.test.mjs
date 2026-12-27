import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {windEncounterSafe,windEncounterSite} from '../../game/wind-field.mjs';
import {windWalkable,windFloor,WIND_STOPS,VILLAGE_GATES} from '../../game/wind-field-model.mjs';
import * as S from '../../game/wind-road-stops.mjs';
test('the abandoned tea precinct no longer suppresses field battles; south village approach remains safe',()=>{
 assert.equal(S.teaPrecinctSafe({x:192,z:138}),false);
 assert.ok(windWalkable(192,138));assert.equal(windEncounterSafe({x:192,z:138}),false);
 assert.equal(windEncounterSafe(VILLAGE_GATES.southReturn),true);
});
import * as W from '../../game/world-expedition-scene.mjs';
test('wind keeps roots fixed, makes crowns sway spatially and shares one clock for solid and fade passes',()=>{
 assert.equal(typeof W.createCoastalWind,'function');
 const wind=W.createCoastalWind(false),anchor=[12,2,8,4];
 assert.deepEqual(wind.offset(1,anchor,2,.18),[0,0,0]);
 const a=wind.offset(.2,anchor,6,.18),b=wind.offset(1.6,anchor,6,.18);
 assert.ok(Math.hypot(a[0]-b[0],a[2]-b[2])>.10);
 assert.ok(Math.abs(a[0])<1&&Math.abs(b[0])<1);
 assert.ok(Math.hypot(...a)>5*Math.hypot(...wind.offset(.2,anchor,3,.18)));
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute([12,2,8,12,6,8,13,6,8],3));geo.setAttribute('treeAnchor',new T.Float32BufferAttribute([...anchor,...anchor,...anchor],4));
 const root=new T.Mesh(geo,new T.MeshBasicMaterial());root.add(new T.Mesh(geo,new T.MeshBasicMaterial()),new T.Mesh(geo,new T.MeshBasicMaterial()));
 wind.canopy(root);const uniforms=[];
 root.traverse(o=>{const shader={vertexShader:'#include <begin_vertex>\n#include <project_vertex>',uniforms:{}};o.material.onBeforeCompile(shader);assert.match(shader.vertexShader,/coastalWindTime/);assert.match(shader.vertexShader,/transformed.xz/);assert.match(shader.vertexShader,/treeAnchor/);uniforms.push(shader.uniforms.coastalWindTime);});
 assert.ok(uniforms.every(u=>u===uniforms[0]));
 wind.update(3,{x:12,z:8});assert.equal(uniforms[0].value,3);
});
import {buildConnectedWind} from '../../game/wind-field-scene.mjs';
import {overlandFloor,overlandGrid} from '../../game/overland.mjs';
import {toContinuousWorld} from '../../game/wind-field-model.mjs';
test('actual wind region has shared animated canopy, grass and shoreline meshes but western scene is unaffected',()=>{
 const scene=new T.Scene(),original=new T.Mesh(new T.BoxGeometry(),new T.MeshBasicMaterial());scene.add(original);
 const west={height:(x,z)=>overlandFloor(x,z,overlandGrid(false),true),obstacles:{blocks:()=>false},spawnObstacles:{blocks:()=>false},update(){}};
 const atlas={middle:new T.Texture(),cedar:new T.Texture()},world=buildConnectedWind(scene,false,atlas,west),cam=new T.PerspectiveCamera(52,1,.1,160);
 const p=toContinuousWorld(WIND_STOPS[0].approach);cam.position.set(p.x,p.y??5,p.z+5);world.update(2,false,cam,p);
 let trees=0,grass=0,foam=0;const clock=world.windTime;
 scene.traverse(o=>{
  if(o.name==='wind-shore-foam')foam++;
  if(o.isMesh&&o.material.userData.coastalWind){
   if(o.geometry.getAttribute('windPlantAnchor'))grass++;
   if(o.geometry.getAttribute('treeAnchor')){
    trees++;
    const shader={vertexShader:'#include <begin_vertex>\n#include <project_vertex>',fragmentShader:'#include <alphatest_fragment>',uniforms:{}};
    o.material.onBeforeCompile(shader);
    assert.equal(shader.uniforms.coastalWindTime,clock);
    assert.match(shader.vertexShader,/canopyCameraFacing/);assert.match(shader.fragmentShader,/regionalFadeActive/);
   }
  }
 });
 assert.ok(trees>=3);assert.ok(grass>1);assert.ok(foam>0);assert.equal(clock.value,2);
 assert.equal(original.material.userData.coastalWind,undefined);
});
