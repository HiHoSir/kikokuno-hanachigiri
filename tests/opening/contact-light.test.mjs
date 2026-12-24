import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {makeContactShadow,placeContactShadow,contactShadeIndex,rockContact,buildingContact,applyContactShade,actorLightProfile} from '../../game/contact-light.mjs';
import {celActor,celSprite,ACTOR_ALPHA} from '../../game/character-cel.mjs';

test('contact shadow follows a continuous slope without changing character or terrain coordinates',()=>{
 const o=makeContactShadow(.31,.195),height=(x,z)=>2+x*.3+z*.2;
 placeContactShadow(o,1,2,height(1,2),height);
 const p=o.geometry.attributes.position;
 for(let i=0;i<p.count;i++)assert.ok(Math.abs(o.position.y+p.getY(i)-height(1+p.getX(i),2+p.getZ(i))-.024)<.001);
 assert.equal(o.material.depthWrite,false);assert.equal(o.material.opacity,.40);
 assert.ok(o.material.alphaMap);assert.equal(o.geometry.index.count/3,24);
});
test('contact shadow bounds vertical steps and does not build a floating ramp',()=>{
 const o=makeContactShadow(.31,.195);
 placeContactShadow(o,0,0,0,(x)=>x>0.1?2:0);
 assert.ok([...o.geometry.attributes.position.array].every(Number.isFinite));
 const p=o.geometry.attributes.position;
 assert.ok(Array.from({length:p.count},(_,i)=>Math.abs(p.getY(i))).every(y=>y<=.181));
});
test('static shadow follows building edges and rocks, ignores invalid footprints and does not stack darkness',()=>{
 const house=buildingContact({x:10,z:0,w:4,d:2}),rock=rockContact({x:0,z:0,sx:1,sz:.7,angle:.5});
 const shade=contactShadeIndex([house,rock,rock,{x:NaN}]);
 assert.ok(shade(12.07,0)<.94);assert.ok(shade(0,0)<.85);
 assert.equal(shade(30,30),1);assert.equal(shade(0,0),contactShadeIndex([rock])(0,0));
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,0,0,30,1,30,0,0,0],3));
 g.setAttribute('color',new T.Float32BufferAttribute([1,1,1,1,1,1,1,1,1],3));
 const before=g.attributes.position.array.slice();applyContactShade(g,shade);
 assert.deepEqual(g.attributes.position.array,before);
 assert.ok(g.attributes.color.getX(0)<.85);assert.equal(g.attributes.color.getX(1),1);assert.equal(g.attributes.color.getX(0),g.attributes.color.getX(2));
});
test('actor grade preserves Sawane baseline, slightly reduces cave brightness and resets shared material on scene changes',()=>{
 assert.deepEqual(actorLightProfile('valley'),[1,1,1]);
 assert.ok(actorLightProfile('clay').every(v=>v>=.75&&v<1));
 const geo=new T.BufferGeometry(),actor=celActor(geo,2),m=actor.children[0],cave=new T.Scene(),outdoor=new T.Scene();
 cave.userData.actorEnvironment='clay';
 m.onBeforeRender(null,cave);assert.deepEqual(m.material.uniforms.environmentGrade.value.toArray(),actorLightProfile('clay'));
 m.onBeforeRender(null,outdoor);assert.deepEqual(m.material.uniforms.environmentGrade.value.toArray(),[1,1,1]);
 assert.equal(m.material.toneMapped,false);assert.match(m.material.fragmentShader,new RegExp(String(ACTOR_ALPHA)));
 const sprite=celSprite(new T.Texture());assert.equal(sprite.toneMapped,false);
});
