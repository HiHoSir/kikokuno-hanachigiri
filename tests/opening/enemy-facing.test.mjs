import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {createEncounterActor,enemySpriteSpec} from '../../game/opening-encounter-actor.mjs';

const texture=(width=508)=>new T.Texture({width,height:430});
const bank=()=>({front:texture(),left:texture(430),right:texture(434),back:texture(474)});
test('enemy always faces the opening opponent while different camera positions select real views',()=>{
 const textures=bank(),actor=createEncounterActor('frog',textures);
 const sprite=actor.root.children[1];
 actor.root.position.set(4,2,7);actor.faceOpponent({x:4,z:10});
 for(const [x,z,direction] of [[4,12,'front'],[9,7,'left'],[4,2,'back'],[-1,7,'right'],[4,12,'front']]){
  assert.equal(actor.updateView({x,z}),direction);
  assert.equal(sprite.material.map,textures[direction]);
  assert.equal(sprite.scale.y,enemySpriteSpec('frog').height);
  assert.equal(sprite.scale.x,enemySpriteSpec('frog').height*textures[direction].image.width/430);
  assert.equal(sprite.center.y,1-enemySpriteSpec('frog').anchor[1]);
  assert.deepEqual(actor.root.position.toArray(),[4,2,7]);
 }
 actor.dispose();
});
test('direction thresholds avoid rapid alternation; facing remains fixed through recoil and squash',()=>{
 const a=createEncounterActor('frog',bank());
 a.faceOpponent({x:1,z:0});
 const at=deg=>({x:Math.cos(deg*Math.PI/180)*5,z:-Math.sin(deg*Math.PI/180)*5});
 assert.equal(a.updateView(at(0)),'front');
 assert.equal(a.updateView(at(47)),'front');
 assert.equal(a.updateView(at(60)),'left');
 assert.equal(a.updateView(at(43)),'left');
 assert.equal(a.updateView(at(36)),'front');
 a.root.position.x=-.2;
 a.update({reveal:1,squash:.1,lift:.12});
 assert.equal(a.updateView({x:-.2,z:0}),'front','degenerate camera retains previous view');
 assert.equal(a.updateView({x:-.2,z:-5}),'left');
 const s=a.root.children[1];assert.equal(s.scale.y,.73*.9);assert.ok(Math.abs(s.scale.x-.73*(1+.1*.32))<1e-10);
 assert.equal(s.position.y,.127);
 a.dispose();
});
test('single-image foes preserve their existing texture and sizing',()=>{
 const tex=texture(),a=createEncounterActor('crab',tex);
 a.update({reveal:1,squash:0});
 assert.equal(a.root.children[1].material.map,tex);
 assert.equal(a.root.children[1].scale.y,enemySpriteSpec('crab').height);
 a.dispose();
});
test('frog direction review starts at a clear existing path, not the old rock-side arena',async()=>{
 const {debugBattleArena}=await import('../../game/debug-arena.mjs'),{buildNorthEastField}=await import('../../game/northeast-field-scene.mjs');
 for(const soft of [true,false]){
  const scene=new T.Scene();scene.userData.sawaneRegional=!soft;
  const stage=buildNorthEastField(scene,soft,true,true),a=debugBattleArena('frog',stage);
  assert.deepEqual(a.at,{x:-13.5,z:3.4});
  assert.equal(a.event.enemy,'frog');
  assert.deepEqual(a.face,[Math.SQRT1_2,-Math.SQRT1_2]);
 }
});
