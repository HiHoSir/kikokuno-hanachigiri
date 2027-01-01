import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as S from '../../game/sea-enemies.mjs';
import {ENEMIES} from '../../game/opening-encounters.mjs';
import {hasEnemyModel} from '../../game/enemy-models.mjs';
import {enemySpriteSpec} from '../../game/opening-encounter-actor.mjs';
test('four native coastal species have fixed battle definitions, distinct identities and packed 3D assets',()=>{
 const ids=['flyingFish','seaJelly','tideSnake','waveOctopus'];
 assert.deepEqual(Object.keys(S.SEA_ENEMY_DEFS),ids);
 for(const id of ids){
  const e=S.SEA_ENEMY_DEFS[id];assert.equal(ENEMIES[id].hp,e.hp);assert.equal(ENEMIES[id].atk,e.atk);
  assert.ok(e.hp>=60&&e.hp<=125);assert.ok(e.heart>0&&e.money>0);
  assert(hasEnemyModel(id));assert(enemySpriteSpec(id).height<=1.4);
  const b=readFileSync(new URL('../../game/assets/opponents/'+id+'.glb',import.meta.url));
  assert.equal(b.toString('utf8',0,4),'glTF');const glb=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)).toString());
  assert(glb.meshes.length<=8&&glb.meshes.length>=2);assert.equal(glb.images.length,1);
  assert(glb.animations.some(a=>a.name==='idle')&&glb.animations.some(a=>a.name==='attack'));
 }
 assert(S.SEA_ENEMY_DEFS.flyingFish.speed>S.SEA_ENEMY_DEFS.waveOctopus.speed);
 for(const k of ['seaJelly','tideSnake','waveOctopus'])assert(S.SEA_ENEMY_DEFS[k].actions.length>=2);
});
test('habitat distribution varies without changing the same enemy definition',()=>{
 const west=S.seaHabitatPool({x:35,z:170}),inner=S.seaHabitatPool({x:245,z:53}),fire=S.seaHabitatPool({x:315,z:111});
 assert.notDeepEqual(west,inner);assert.notDeepEqual(inner,fire);
 for(const pool of [west,inner,fire])for(const [id,w] of pool){assert(S.SEA_ENEMY_DEFS[id]);assert(w>0);}
});
