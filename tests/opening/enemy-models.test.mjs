import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../../game/assets/three.mjs';
import {prepareBattleActor,createEncounterActor,enemySpriteSpec} from '../../game/opening-encounter-actor.mjs';
import {modelUsage,clearModelCache,hasEnemyModel} from '../../game/enemy-models.mjs?v=enemy3dFormation1';
import {battleReward} from '../../game/hero-growth.mjs';
import {travelProceeds} from '../../game/lake-economy.mjs';
import {WIND_ENEMY_DEFS} from '../../game/wind-enemies.mjs';
const ids='frog mouse crab susuki tanuki kodama nurikabe moguri weasel kite gecko hermit bell'.split(' ');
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
  assert.equal(right.root.userData.motion,'idle');
  assert.equal(left.root.rotation.y,Math.PI/2);
  assert.equal(left.root.children.length,2);
  left.dispose();left.dispose();assert.equal(disposed,0);
  assert.deepEqual(modelUsage().leases,[[id,1]]);
  right.dispose();assert.equal(disposed,2);
  assert.deepEqual(modelUsage().leases,[]);assert.ok(modelUsage().buffers.length<=2);
 }
});
test('directional fallback survives concurrent bank replacement and windWoman stays 2D',async t=>{
 clearModelCache();
 t.mock.method(globalThis,'fetch',async()=>new Response(null,{status:404}));
 t.mock.method(T.TextureLoader.prototype,'loadAsync',async()=>new T.Texture({width:512,height:600}));
 t.mock.method(console,'warn',()=>{});
 const [a,b]=await Promise.all(['windWoman','frog'].map(prepareBattleActor));
 let disposed=0;
 a.bank.front.addEventListener('dispose',()=>disposed++);
 const w=createEncounterActor('windWoman',a),f=createEncounterActor('frog',b);
 assert.equal(hasEnemyModel('windWoman'),false);
 assert.equal(enemySpriteSpec('windWoman').height,1.68);
 assert.equal(typeof f.updateView,'function');assert.equal(typeof w.updateView,'function');
 w.update({time:1,reveal:1});const y=w.root.children[1].position.y;
 w.update({time:3,reveal:1});assert.ok(w.root.children[1].position.y<y);
 assert.equal(disposed,0);w.dispose();assert.equal(disposed,1);f.dispose();
});
test('new rewards are accumulated per slot and never granted on flee',()=>{
 for(const [id,e] of Object.entries(WIND_ENEMY_DEFS)){
  assert.equal(battleReward(0,['frog',id],'win').gain,8+e.heart);
  assert.equal(travelProceeds(0,[id,id],'win').gain,2*e.money);
  assert.equal(travelProceeds(0,[id,id],'flee').gain,0);
 }
});
