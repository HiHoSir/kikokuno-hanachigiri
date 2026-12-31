import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {regionalWoodland} from '../../game/sawane-regional-tree.mjs';

test('only foreground canopies add a half-opacity draw over the hero, without stacking cards',()=>{
 const tree={kind:'maple',x:0,y:0,z:5,sx:4,sy:4,sz:4,angle:0,tone:1};
 const atlas={middle:new T.Texture(),cedar:new T.Texture()};
 const foliage=regionalWoodland([tree],atlas,'grove');
 const main=foliage.children[0],depth=main.getObjectByName('grove-branches-fade-depth'),color=main.getObjectByName('grove-branches-fade-color');
 assert.ok(depth&&color,'the foreground needs both depth and blended color');
 assert.equal(main.material.transparent,false);
 assert.equal(depth.geometry,color.geometry);
 assert.equal(depth.geometry.attributes.position,main.geometry.attributes.position);
 assert.equal(color.geometry.attributes.treeAnchor,main.geometry.attributes.treeAnchor);
 assert.equal(depth.material.colorWrite,false);
 assert.equal(color.material.transparent,true);
 assert.equal(color.material.depthWrite,false);
 assert.equal(color.material.depthFunc,T.EqualDepth);
 assert.equal(color.material.blendDstAlpha,T.OneMinusSrcAlphaFactor);
 assert.equal(color.material.userData.foregroundOpacity,.46);
 assert.ok(depth.renderOrder<color.renderOrder);
 const cam=new T.Vector3(0,3,9),hero=new T.Vector3(0,1,0);
 main.userData.updateOccludingCanopy(hero,cam);
 assert.equal(color.visible,true);
 main.userData.updateOccludingCanopy(new T.Vector3(0,1,8),cam);
 assert.equal(color.visible,false,'a tree behind the character is unaffected');
 main.userData.updateOccludingCanopy(hero,new T.Vector3(14,3,9));
 assert.equal(color.visible,false,'clear sightline skips both extra passes');
});

test('volumetric trees and cards fade as entire trees, not a hole following the hero',()=>{
 const tree={kind:'maple',x:0,y:0,z:5,sx:4,sy:4,sz:4,angle:0,tone:1};
 const texture=new T.Texture(),foliage=regionalWoodland([tree],{middle:texture,cedar:texture},'grove',{height:()=>0,volumeDistance:()=>0,volumeBudget:1,boughAtlas:texture});
 for(const mesh of foliage.children){
  const color=mesh.getObjectByName(mesh.name+'-fade-color');
  assert.ok(color);
  assert.equal(color.material.userData.foregroundOpacity,.46);
  const shader={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#include <alphatest_fragment>'};
  color.material.onBeforeCompile(shader);
  // Only the shared tree anchor may drive the fade; vertex/world position
  // must not carve a circular patch in the crown.
  assert.doesNotMatch(shader.fragmentShader,/coversPlayer|playerRay|lensGap|linkWood/);
 }
});

test('the Sawane valley trees use the shared foreground fade at the real road and water-mirror arrivals',async()=>{
 const {build}=await import('../../game/scene.mjs');
 const {decodeElder}=await import('../../game/valley-cast.mjs');
 const {valleyAssetFor}=await import('./valley-audit-assets.mjs');
 const {fixedPose}=await import('../../game/fixed-view.mjs');
 const {surfaceHeight,terrainGrid}=await import('../../game/foundation.mjs');
 const {VALLEY_RETURN}=await import('../../game/northeast-field.mjs');
 const {VALLEY_MIRROR_RETURN}=await import('../../game/mirror-journey.mjs');
 const old=T.TextureLoader.prototype.load;T.TextureLoader.prototype.load=()=>new T.Texture();
 try{
  const s=new T.Scene(),tex=new T.Texture();
  Object.assign(s.userData,{sawaneHarmony:true,sawanePainted:{trees:tex,herbs:tex},sawaneComposed:tex,sawaneUprightCedar:tex,sawaneStyle:tex,sawaneGround:true,sawaneFarm:true,sawaneBunds:true,sawaneGarden:true});
  const elders=Object.fromEntries(['farmer','host'].map(r=>[r,decodeElder(valleyAssetFor(r))]));
  const stage=build(s,false,true,elders,true,true);
  const forest=s.children.filter(o=>o.name==='ink-woodland');
  for(const grove of forest){
   for(const m of grove.children.filter(m=>m.isMesh&&m.material.map)){
    assert.equal(typeof m.userData.updateOccludingCanopy,'function',m.name);
    assert.equal(m.geometry.attributes.treeAnchor.count,m.geometry.attributes.position.count);
   }
  }
  for(const at of [VALLEY_RETURN,VALLEY_MIRROR_RETURN]){
   for(const aspect of [.46,1.78]){
    const eye=new T.Vector3(...fixedPose(at,aspect).eye),target=new T.Vector3(at.x,surfaceHeight(at.x,at.z,terrainGrid(false))+.72,at.z);
    for(const grove of forest)for(const m of grove.children)if(m.userData.updateOccludingCanopy)m.userData.updateOccludingCanopy(target,eye);
    const cam=new T.PerspectiveCamera(60,aspect,.09,160),ray=new T.Raycaster();
    cam.position.copy(eye);cam.lookAt(...fixedPose(at,aspect).focus);cam.updateMatrixWorld();s.updateMatrixWorld(true);
    for(const [x,y] of [[0,0],[-.55,0],[.55,0],[0,-.5],[0,.5]]){
     ray.setFromCamera(new T.Vector2(x,y),cam);ray.far=1.35;
     assert.equal(ray.intersectObjects(forest,true).length,0,'arrival lens must stay clear of the grove');
    }
   }
  }
 }finally{T.TextureLoader.prototype.load=old;}
});

test('shared foreground transparency also protects the battle opponent',()=>{
 const tree={kind:'maple',x:0,y:0,z:5,sx:4,sy:4,sz:4,angle:0,tone:1};
 const texture=new T.Texture(),grove=regionalWoodland([tree],{middle:texture,cedar:texture},'grove'),mesh=grove.children[0];
 const color=mesh.getObjectByName(mesh.name+'-fade-color'),cam=new T.Vector3(0,3,9),hero=new T.Vector3(8,1,0),enemy=new T.Vector3(0,1,0);
 mesh.userData.updateOccludingCanopy(hero,cam,enemy);
 assert.equal(color.visible,true);
 mesh.userData.updateOccludingCanopy(hero,cam);
 assert.equal(color.visible,false);
 const shader={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#include <alphatest_fragment>'};
 color.material.onBeforeCompile(shader);
 assert.ok(shader.uniforms.regionalOpponent);
 assert.match(shader.fragmentShader,/regionalOpponent/);
});

test('battle clearance includes a broad canopy over the companion and returns to ordinary fade after battle',()=>{
 const tree={kind:'maple',x:1.9,y:0,z:5,sx:4,sy:4,sz:4,angle:0,tone:1},tex=new T.Texture();
 const mesh=regionalWoodland([tree],{middle:tex,cedar:tex},'battle-grove').children[0],color=mesh.getObjectByName(mesh.name+'-fade-color');
 const cam=new T.Vector3(0,3,9),hero=new T.Vector3(-9,1,0),enemy=new T.Vector3(-7,1,0),companion=new T.Vector3(0,1,0);
 mesh.userData.updateOccludingCanopy(hero,cam,enemy,companion,true);assert.ok(color.visible);
 const shader={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#include <alphatest_fragment>'};color.material.onBeforeCompile(shader);
 assert.equal(shader.uniforms.regionalCompanionActive.value,1);assert.equal(shader.uniforms.regionalBattleClear.value,1);assert.match(shader.fragmentShader,/mix\(0\.46,0\.12,regionalBattleClear\)/);
 mesh.userData.updateOccludingCanopy(hero,cam);assert.equal(shader.uniforms.regionalCompanionActive.value,0);assert.equal(shader.uniforms.regionalBattleClear.value,0);assert.equal(color.visible,false);
});

test('wide painted understory can clear battle subjects without changing exploration',async()=>{
 const {mountUnderstorySprites}=await import('../../game/forest-understory.mjs');
 const group=mountUnderstorySprites(new T.Scene(),[{kind:'bush-0',x:1.8,y:0,z:5,h:1.5}],'battle-brush',{textureFor:()=>new T.Texture()});
 const mesh=group.children[0],color=mesh.getObjectByName(mesh.name+'-fade-color'),cam=new T.Vector3(0,2,8),hero=new T.Vector3(0,.75,0);
 assert.equal(typeof mesh.userData.updateOccludingCanopy,'function');
 mesh.userData.updateOccludingCanopy(hero,cam,null,null,false);assert.equal(color.visible,false);
 mesh.userData.updateOccludingCanopy(hero,cam,null,null,true);assert.equal(color.visible,true);
 mesh.userData.updateOccludingCanopy(hero,cam,null,null,false);assert.equal(color.visible,false);
});
