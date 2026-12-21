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
 assert.equal(depth.geometry,main.geometry);
 assert.equal(color.geometry,main.geometry);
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
