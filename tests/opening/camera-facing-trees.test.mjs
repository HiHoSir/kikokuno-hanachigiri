import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {crownSurface,displayComposedTrees} from '../../game/sawane-composed.mjs';
import {regionalWoodland} from '../../game/sawane-regional-tree.mjs';

test('painted trees carry foot pivots and can rotate only around the vertical axis',()=>{
 const p={x:7,y:.5,z:-3};
 const q=crownSurface(p,{tile:0,w:3,h:4,pivot:.5,bend:.4,standalone:true});
 const tree=displayComposedTrees([q],new T.Texture());
 const a=tree.geometry.getAttribute('canopyPivot').array;
 assert.deepEqual([...a.slice(0,3)],[7,-3,0]);
 assert.equal(a.length,tree.geometry.attributes.position.count*3);
 const shader={uniforms:{},vertexShader:'#include <begin_vertex>'};tree.material.onBeforeCompile(shader);
 assert.equal(shader.uniforms.canopyCameraFacing,tree.userData.canopyCameraFacing);
 assert.match(shader.vertexShader,/viewMatrix\[0\]\[0\]/);
 assert.doesNotMatch(shader.vertexShader,/cameraPosition/,'turn with camera angle, not its position');
 assert.doesNotMatch(shader.vertexShader,/transformed\.y\s*=/);
});
test('normal, faded depth and faded color passes share the exact same orientation',()=>{
 const p={kind:'maple',x:0,y:0,z:5,sx:3,sy:3,sz:3,angle:0,tone:1};
 const tree=regionalWoodland([p],{middle:new T.Texture(),cedar:new T.Texture()},'grove').children[0];
 let normal=null;
 for(const m of [tree,...tree.children]){
  const shader={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#include <alphatest_fragment>'};m.material.onBeforeCompile(shader);
  assert.equal(shader.uniforms.canopyCameraFacing,tree.userData.canopyCameraFacing);
  assert.match(shader.vertexShader,/transformed\.xz=canopyPivot\.xy/,'all passes orient the canopy around its pivot');
  assert.match(shader.vertexShader,/linkTree=treeAnchor/,'fade remains anchored to the same whole tree');
  if(normal!==null)assert.equal(shader.vertexShader,normal);else normal=shader.vertexShader;
 }
});
