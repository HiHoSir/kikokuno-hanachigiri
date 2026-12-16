import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {buildFarmhouse} from '../../game/architecture.mjs';
import {foundations} from '../../game/foundation.mjs';
import {inkWoodlandPlacements,woodlandNearHouse,treeInkBounds} from '../../game/ink-world.mjs';
import {celTone,celActor,celSprite,ACTOR_ALPHA} from '../../game/character-cel.mjs';

test('the maple stays beside the house and its entire geometry clears roof and building',()=>{
 for (const low of [true,false]){
  const roof=new T.Box3().setFromObject(buildFarmhouse(foundations.house));
  const [tree]=inkWoodlandPlacements([woodlandNearHouse],low,[roof]);
  assert.ok(tree,'maple should remain');
  assert.ok(tree.x>-.5&&tree.x<3.5);
  assert.ok(treeInkBounds(tree,low).max.x<roof.min.x-.28);
 }
});
test('clearance rejects branches over a building even if the trunk stands outside',()=>{
 const roof=new T.Box3(new T.Vector3(3,-4,-13),new T.Vector3(13,10,-8));
 assert.equal(inkWoodlandPlacements([[2.55,-10,6,true]],false,[roof]).length,0);
});
test('cel lighting keeps a stable small palette without supplemental geometry',()=>{
 assert.equal(celTone(-1),celTone(-.1));
 assert.ok(celTone(.75)>celTone(.35)&&celTone(.35)>celTone(.05));
 for(const soft of [false,true]){
  const g=new T.BoxGeometry(),a=celActor(g,2,soft);
  assert.equal(a.children.length,1);
  assert.equal(a.children[0].geometry,g);
  assert.equal(a.children[0].material.transparent,false);
 }
});
test('the hardware actor and sprites leave an alpha mask but never expand the visible sprite',()=>{
 const g=new T.BoxGeometry(),material=celActor(g,2).children[0].material;
 assert.ok(ACTOR_ALPHA<.5);
 assert.match(material.fragmentShader,new RegExp(String(ACTOR_ALPHA)));
 const m=celSprite(new T.Texture()),shader={uniforms:{},fragmentShader:'#include <map_fragment>\n#include <opaque_fragment>'};
 m.onBeforeCompile(shader);
 assert.equal(m.alphaTest,.34);
 assert.equal(shader.uniforms.actorReveal.value,1);
 assert.match(shader.fragmentShader,/actorReveal[^;]+discard/);
 assert.doesNotMatch(shader.fragmentShader,/texture2D|diffuseColor\.a\s*=/);
 assert.match(shader.fragmentShader,/gl_FragColor\.a\s*=/);
});
