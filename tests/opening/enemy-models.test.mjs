import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../../game/assets/three.mjs';
import {prepareBattleActor,prepareEncounterActor,createEncounterActor,enemySpriteSpec} from '../../game/opening-encounter-actor.mjs';
// Read the runtime's actual import URL: a stale cache-busting query creates a
// second module instance with an unrelated lease/cache singleton.
const encounterModuleURL=new URL('../../game/opening-encounter-actor.mjs',import.meta.url);
const modelImport=(await readFile(encounterModuleURL,'utf8')).match(/from ['"]([.]\/enemy-models[.]mjs(?:[?][^'"]*)?)['"]/);
assert.ok(modelImport,'encounter actor imports the shared enemy model cache');
const {modelUsage,clearModelCache,hasEnemyModel}=await import(new URL(modelImport[1],encounterModuleURL));
import {battleReward} from '../../game/hero-growth.mjs';
import {travelProceeds} from '../../game/lake-economy.mjs';
import {WIND_ENEMY_DEFS} from '../../game/wind-enemies.mjs';
const ids='flyingFish seaJelly tideSnake waveOctopus forestWrath armoredBeetle forestOwl forestSnake bambooMouse oldKodama mossWall sawaHime frog mouse crab redCrab susuki tanuki kodama nurikabe moguri weasel kite gecko hermit bell windWoman kawahime stonePrincess'.split(' ');
test('real GLB loaders, independent transforms, clock sync and lease disposal',async t=>{
 const fetch=globalThis.fetch;
 globalThis.self=globalThis;
 globalThis.createImageBitmap=async()=>({width:512,height:512,close(){}});
 t.after(()=>{delete globalThis.self;delete globalThis.createImageBitmap;globalThis.fetch=fetch;clearModelCache();});
 globalThis.fetch=async url=>url.protocol==='file:'?new Response(await readFile(url)):fetch(url);
 for(const id of ids){
  const [a,b]=await Promise.all([prepareBattleActor(id),prepareBattleActor(id)]);
  assert.equal(a.modelId,id);assert.equal(a.asset,b.asset);
  assert.equal(a.asset.animations.length,2);
  let disposed=0;
  for(const resource of [a.asset.geometry,a.asset.texture])resource.addEventListener('dispose',()=>disposed++);
  const left=createEncounterActor(id,a),right=createEncounterActor(id,b);
  left.root.position.set(-2,0,0);left.faceOpponent({x:0,z:0});
  left.update({motion:{mode:'enemy',elapsed:840,anticipation:400,timing:{impact:840,length:1400}}});
  assert.equal(left.root.userData.motion,'attack');
  if(['windWoman','kawahime','stonePrincess'].includes(id)){
   a.asset.geometry.computeBoundingBox();
   assert.ok(Math.abs(a.asset.geometry.boundingBox.max.y*a.asset.scale-2.00)<.001,id+' actual model height');
   const mat=left.root.children[1].material;
   const attack=mat.uniforms.rig.value[0].clone();
   left.update({time:.80,reveal:1});
   assert.notDeepEqual(mat.uniforms.rig.value[0].elements,attack.elements,id+' cast differs from idle');
   const idle=mat.uniforms.rig.value[0].clone();
   left.update({time:2.4,reveal:1});
   assert.notDeepEqual(mat.uniforms.rig.value[0].elements,idle.elements,id+' idle moves');
   if(id==='windWoman')assert.ok(mat.uniforms.rig.value[0].elements[13]>.10,'wind woman floats above ground');
   left.update({motion:{mode:'enemy',elapsed:840,anticipation:400,timing:{impact:840,length:1400}}});
  }
  assert.equal(right.root.userData.motion,'idle');
  assert.equal(left.root.rotation.y,Math.PI/2);
  assert.equal(left.root.children.length,2);
  left.dispose();left.dispose();assert.equal(disposed,0);
  assert.deepEqual(modelUsage().leases,[[id,1]]);
  right.dispose();assert.equal(disposed,2);
  assert.deepEqual(modelUsage().leases,[]);assert.ok(modelUsage().buffers.length<=2);
 }
});
test('directional fallback survives concurrent bank replacement including 3D windWoman fallback',async t=>{
 clearModelCache();
 t.mock.method(globalThis,'fetch',async()=>new Response(null,{status:404}));
 t.mock.method(T.TextureLoader.prototype,'loadAsync',async()=>new T.Texture({width:512,height:600}));
 t.mock.method(console,'warn',()=>{});
 const [a,b]=await Promise.all(['windWoman','frog'].map(prepareBattleActor));
 let disposed=0;
 a.bank.front.addEventListener('dispose',()=>disposed++);
 const w=createEncounterActor('windWoman',a),f=createEncounterActor('frog',b);
 assert.equal(hasEnemyModel('windWoman'),true);
 assert.equal(enemySpriteSpec('windWoman').height,2.00);
 assert.equal(typeof f.updateView,'function');assert.equal(typeof w.updateView,'function');
 w.update({time:1,reveal:1});const y=w.root.children[1].position.y;
 w.update({time:3,reveal:1});assert.ok(w.root.children[1].position.y<y);
 await prepareEncounterActor('guardian'); // Either concurrent fallback can be last in the cache. Retire whichever bank is current.
 assert.equal(disposed,0);w.dispose();assert.equal(disposed,1);f.dispose();
});
test('approved human models use a bounded single-texture rig and reserve fire art without changing the roster',async()=>{
 for(const id of ['windWoman','kawahime','stonePrincess','fireWoman']){
  const b=await readFile(new URL('../../game/assets/opponents/'+id+'.glb',import.meta.url));
  assert.ok(b.length<2_500_000, id+' mobile asset budget');
  assert.equal(b.toString('ascii',0,4),'glTF');
  const j=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)));
  assert.equal(j.images.length,1,id);assert.equal(j.animations.length,2,id);
  assert.ok(j.meshes.length<=8,id);
  assert.ok(j.meshes.reduce((n,m)=>n+m.primitives.reduce((s,p)=>s+j.accessors[p.indices].count/3,0),0)<=36000,id+' triangle budget');
 }
 assert.equal(hasEnemyModel('fireWoman'),false,'reserve art only until fire encounters are designed');
});
test('new rewards are accumulated per slot and never granted on flee',()=>{
 for(const [id,e] of Object.entries(WIND_ENEMY_DEFS)){
  assert.equal(battleReward(0,['frog',id],'win').gain,8+e.heart);
  assert.equal(travelProceeds(0,[id,id],'win').gain,2*e.money);
  assert.equal(travelProceeds(0,[id,id],'flee').gain,0);
 }
});
test('all four coastal yokai have original directional fallback art and survive a missing GLB',async t=>{
 const ids=['flyingFish','seaJelly','tideSnake','waveOctopus'];
 for(const id of ids){const spec=enemySpriteSpec(id);assert.equal(Object.keys(spec.views).length,3);for(const file of [spec.file,...Object.values(spec.views)]){const b=await readFile(new URL('../../game/assets/opponents/'+file,import.meta.url));assert.equal(b.toString('ascii',8,12),'WEBP');assert.ok(b.length>1000);}}
 clearModelCache();t.mock.method(globalThis,'fetch',async()=>new Response(null,{status:404}));t.mock.method(T.TextureLoader.prototype,'loadAsync',async()=>new T.Texture({width:400,height:240}));t.mock.method(console,'warn',()=>{});
 for(const id of ids){const prepared=await prepareBattleActor(id);assert.ok(prepared.bank.front);const actor=createEncounterActor(id,prepared);actor.root.position.set(0,-.3,0);actor.faceOpponent({x:1,z:0});assert.equal(typeof actor.updateView,'function');actor.updateView({x:1,z:2});actor.dispose();}
});
