import {FOREST_MODEL_VARIANTS} from '../../game/forest-enemies.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {ENEMIES, OPENING_HERO} from '../../game/opening-encounters.mjs';
import {chooseHabitatEnemy,RARE_ENCOUNTERS} from '../../game/encounter-habitats.mjs';
import {start,dispatch} from '../../game/runtime/combat-lab/state.mjs';
import {battleReward} from '../../game/hero-growth.mjs';
import {travelProceeds} from '../../game/lake-economy.mjs';
import {debugBattleStats} from '../../game/debug-battle.mjs';
import {RARE_EQUIPMENT} from '../../game/rare-equipment-drops.mjs';
import {hasEnemyModel,enemyModelFile} from '../../game/enemy-models.mjs';

// Do not pin balance numbers: future *global* per-species tuning is legitimate.
// The same enemy definition must be applied across maps and hero ranks.
const regions={forest:['grass','wood','water','cliff'],field:['grass','wood','water','cliff'],world:['grass','wood','water','cliff'],lakeApproach:['grass','wood','water','cliff'],east:['grass','wood','water','cliff'],clay:['clay','water','cliff'],corridor:['grass','wood','water','cliff'],wind:['grass','wood','water','cliff']};
const distribution=()=>Object.entries(regions).flatMap(([region,habitats])=>habitats.map(habitat=>({
 region,habitat,ids:[...new Set(Array.from({length:1000},(_,i)=>chooseHabitatEnemy(region,habitat,()=> (i+.5)/1000)))]
})));
const signature = id=>({
 enemy:structuredClone(ENEMIES[id]),heart:battleReward(0,id,'win').gain,
 money:travelProceeds(0,id,'win').gain,rare:RARE_EQUIPMENT[id]??null
});
const setup = (enemy,extra={})=>({
 enemy,hero:OPENING_HERO,vitals:{hp:OPENING_HERO.hp,mp:OPENING_HERO.mp},
 ...extra
});

test('ordinary habitat selectors return named fixed species, never bosses or rare site spirits',()=>{
 const rare=new Set([...RARE_ENCOUNTERS.map(r=>r.enemy),'warajiSpirit']);
 const names=new Set();
 for(const [id,e] of Object.entries(ENEMIES)){
  assert.ok(!names.has(e.name),'Duplicate display name: '+e.name);
  names.add(e.name);
 }
 for(const {region,habitat,ids} of distribution()){
  assert.ok(ids.length>0,region+'/'+habitat);
  for(const id of ids){
   assert.ok(Object.hasOwn(ENEMIES,id),region+'/'+habitat+'/'+id);
   assert.ok(!ENEMIES[id].boss&&!rare.has(id),id);
  }
 }
});

test('same species starts with identical full HP/MP/action parameters across biomes and tested hero ranks',()=>{
 const baseline=Object.fromEntries(Object.keys(ENEMIES).map(id=>[id,signature(id)]));
 for(const {ids} of distribution())for(const id of ids)for(const rank of [1,5,10,16]){
  const debug=debugBattleStats({enemy:id,rank,promotion:false});
  assert.deepEqual(debug.enemy,baseline[id].enemy);
  for(const biome of ['grass','badlands','snow']){
   const initial=dispatch(start(biome),{type:'encounter',atPosition:true,setup:setup(ENEMIES[id],{hero:debug.hero,vitals:{hp:debug.hero.hp,mp:debug.hero.mp}})},0);
   assert.deepEqual(initial.setup.enemy,baseline[id].enemy);
   assert.equal(initial.enemy,baseline[id].enemy.hp);
   assert.equal(initial.enemyMP,baseline[id].enemy.mp);
  }
  assert.deepEqual(signature(id),baseline[id]);
 }
});

test('a repeated species in a two-foe group keeps individual full strength and only doubles the total reward',()=>{
 for(const id of new Set(distribution().flatMap(r=>r.ids))){
  const enemy=ENEMIES[id];
  const initial=dispatch(start(),{type:'encounter',atPosition:true,setup:setup(enemy,{enemies:[{id,enemy},{id,enemy}]})},0);
  assert.ok(initial.enemies);
  for(const slot of initial.enemies){
   assert.equal(slot.hp,enemy.hp);
   assert.equal(slot.mp,enemy.mp);
   assert.deepEqual(slot.enemy,enemy);
  }
  assert.equal(battleReward(0,[id,id],'win').gain,2*battleReward(0,id,'win').gain);
  assert.equal(travelProceeds(0,[id,id],'win').gain,2*travelProceeds(0,id,'win').gain);
 }
});

test('production entry takes canonical enemy definitions for both single and grouped encounters',()=>{
 const app=readFileSync(new URL('../../game/app.mjs',import.meta.url),'utf8');
 const begin=app.slice(app.indexOf('function beginLoadedCombat('),app.indexOf('function resolveCombat('));
 // Guard the real game adapter, not only the independent combat-lab reducer.
 assert.match(begin,/const enemy=ENEMIES\[event\.enemy\];/);
 assert.match(begin,/setup:\{hero:equipped,enemy,sea:Boolean\(sea\),fuujin:fuujinLearned\(handled\),swordAwakened:[^,]+,\.\.\.\(event\.enemies\?\{enemies:event\.enemies\.map\(\(\{enemy:id\}\)=>\(\{id,enemy:ENEMIES\[id\]\}\)\)\}/);
 assert.doesNotMatch(begin,/\benemy\.(hp|mp|atk|def|speed|spellPower|element|actions)\s*([+*\/-]?=)(?!=)/);
});

test('each existing GLB-backed enemy has its own embedded color texture, not a relabeled identical asset',()=>{
 const hashes=new Map();
 for(const id of Object.keys(ENEMIES).filter(id=>hasEnemyModel(id)&&!FOREST_MODEL_VARIANTS[id])){
  const glb=readFileSync(new URL('../../game/assets/opponents/'+enemyModelFile(id)+'.glb',import.meta.url));
  const n=glb.readUInt32LE(12), json=JSON.parse(glb.subarray(20,20+n).toString()),binary=glb.subarray(28+n);
  const textures=json.images.map(image=>{
   const v=json.bufferViews[image.bufferView],o=v.byteOffset??0;
   return createHash('sha256').update(binary.subarray(o,o+v.byteLength)).digest('hex');
  });
  assert.ok(textures.length,id);
  const signature=textures.sort().join(',');
  assert.ok(!hashes.has(signature),id+' shares identical texture with '+hashes.get(signature));
  hashes.set(signature,id);
 }
});
