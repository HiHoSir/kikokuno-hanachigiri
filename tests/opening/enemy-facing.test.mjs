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

const roster=['frog','crab','mouse','susuki','tanuki','kodama','nurikabe','moguri','kawahime','mirrorSpirit','stonePrincess'];
test('every normal opponent has three distinct approved directional asset paths',async()=>{
 const fs=await import('node:fs/promises');
 for(const id of roster){
  const spec=enemySpriteSpec(id);
  assert.deepEqual(Object.keys(spec.views??{}),['left','right','back'],id);
  assert.equal(new Set(Object.values(spec.views)).size,3,id);
  for(const view of Object.values(spec.views))assert.ok((await fs.stat(new URL('../../game/assets/opponents/'+view,import.meta.url))).size>0);
 }
 assert.equal(enemySpriteSpec('guardian'),undefined);
 assert.equal(enemySpriteSpec('mizuchi'),undefined);
});
test('all normal opponents share the directional actor and keep their dimensions and root',()=>{
 for(const id of roster){
  const spec=enemySpriteSpec(id),b=Object.fromEntries(['front','left','right','back'].map((v,i)=>[v,new T.Texture({width:spec.sourceWidth-i*12,height:spec.sourceHeight})]));
  const a=createEncounterActor(id,b),s=a.root.children[1];
  a.root.position.set(2,1,4);a.faceOpponent({x:2,z:7});
  for(const [direction,x,z] of [['front',2,9],['left',7,4],['back',2,-1],['right',-3,4]]){
   assert.equal(a.updateView({x,z}),direction,id);
   assert.equal(s.material.map,b[direction],id);assert.equal(s.scale.y,spec.height,id);assert.equal(s.center.y,1-spec.anchor[1],id);assert.deepEqual(a.root.position.toArray(),[2,1,4],id);
  }
  a.dispose();
 }
});
test('preparing a different enemy retires prior directional textures and same enemy reuses its bank',async()=>{
 const {prepareEncounterActor}=await import('../../game/opening-encounter-actor.mjs');
 const old=T.TextureLoader.prototype.loadAsync,disposed=[],requests=[];
 T.TextureLoader.prototype.loadAsync=async function(url){requests.push(url);const tex=texture();tex.addEventListener('dispose',()=>disposed.push(url));return tex;};
 try{
  const first=await prepareEncounterActor('frog');
  assert.equal(await prepareEncounterActor('frog'),first);
  assert.equal(requests.length,4);
  const second=await prepareEncounterActor('crab');
  assert.equal(disposed.length,4,'previous four textures released');
  assert.equal(await prepareEncounterActor('crab'),second);
  assert.equal(requests.length,8);
  await prepareEncounterActor('guardian');
  assert.equal(disposed.length,8,'boss does not retain ordinary opponent bank');
  assert.equal(requests.length,8);
 }finally{T.TextureLoader.prototype.loadAsync=old;}
});
test('optional texture fault falls back to front; primary failure disposes partial loads and permits retry',async()=>{
 const {prepareEncounterActor}=await import('../../game/opening-encounter-actor.mjs');
 const old=T.TextureLoader.prototype.loadAsync,disposed=[];let failPrimary=false,failOptional=true;
 T.TextureLoader.prototype.loadAsync=async function(url){
  if(failPrimary&&url.includes('mischief-frog-cel'))throw new Error('front unavailable');
  if(failOptional&&url.includes('frog-left'))throw new Error('left unavailable');
  const tex=texture();tex.addEventListener('dispose',()=>disposed.push(url));return tex;
 };
 try{
  await prepareEncounterActor('guardian');
  const fallback=await prepareEncounterActor('frog');
  assert.ok(fallback.isTexture);assert.equal(disposed.length,2);
  await prepareEncounterActor('guardian');assert.equal(disposed.length,3);
  failPrimary=true;failOptional=false;
  await assert.rejects(prepareEncounterActor('frog'),/front unavailable/);
  assert.equal(disposed.length,6,'all completed optional loads released when front fails');
  failPrimary=false;const bank=await prepareEncounterActor('frog');assert.ok(bank.front&&bank.left&&bank.right&&bank.back);
  await prepareEncounterActor('guardian');
 }finally{T.TextureLoader.prototype.loadAsync=old;}
});

test('kawahime camera review keeps the established dry trail fixture when habitat probabilities change',async()=>{
 const {debugBattleArena}=await import('../../game/debug-arena.mjs'),{buildNorthEastField}=await import('../../game/northeast-field-scene.mjs');
 for(const soft of [true,false]){
  const scene=new T.Scene();scene.userData.sawaneRegional=!soft;
  const arena=debugBattleArena('kawahime',buildNorthEastField(scene,soft,true,true));
  assert.deepEqual(arena.at,{x:-13.5,z:3.4});
  assert.deepEqual(arena.face,[1,0]);
  assert.equal(arena.event.enemy,'kawahime');
  assert.equal(arena.event.x,-9.85);
  assert.equal(arena.event.z,3.4);
  assert.equal(arena.event.waterY,undefined);
 }
});
