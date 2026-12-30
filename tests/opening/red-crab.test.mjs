import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {ENEMIES} from '../../game/opening-encounters.mjs';
import {battleReward} from '../../game/hero-growth.mjs';
import {travelProceeds} from '../../game/lake-economy.mjs';
import {RARE_EQUIPMENT} from '../../game/rare-equipment-drops.mjs';
import {chooseHabitatEnemy,RARE_ENCOUNTERS} from '../../game/encounter-habitats.mjs';
import {chooseEnemyArt} from '../../game/combat-arts.mjs';
import {affinityPercent} from '../../game/element-affinity.mjs';
import {enemySpriteSpec} from '../../game/opening-encounter-actor.mjs';
import {hasEnemyModel,enemyMotionPhase} from '../../game/enemy-models.mjs';
import {rubySegments} from '../../game/furigana.mjs';
import {debugBattleArena} from '../../game/debug-arena.mjs';
import {buildEarthScene} from '../../game/earth-scene.mjs';
import * as T from '../../game/assets/three.mjs';
const nums=e=>[e.hp,e.mp,e.atk,e.def,e.speed,e.spellPower];
test('redback crab has an independent fixed earth species; stoneback crab is untouched',()=>{
 const stone=ENEMIES.crab,red=ENEMIES.redCrab;
 assert.deepEqual(nums(stone),[21,0,22,4,7,3]);
 assert.deepEqual(nums(red),[44,0,33,13,8,4]);
 assert.equal(red.name,'赤背がに');assert.equal(red.element,'earth');assert.equal(red.shell,true);
 assert.equal(chooseEnemyArt(red,{turn:0},()=>0).kind,'guard');
 assert.equal(chooseEnemyArt(red,{turn:1},()=>0).kind,'attack');
 assert.equal(affinityPercent('water',red.element),130);
 assert.equal(affinityPercent('wood',red.element),130);
 assert.equal(affinityPercent('earth',red.element),70);
 assert.equal(affinityPercent('water',stone.element),100);
 assert.equal(battleReward(0,'crab','win').gain,8);assert.equal(travelProceeds(0,'crab','win').gain,8);
 assert.equal(battleReward(0,'redCrab','win').gain,17);assert.equal(travelProceeds(0,'redCrab','win').gain,17);
 assert.deepEqual(RARE_EQUIPMENT.redCrab,RARE_EQUIPMENT.crab);
 assert.equal(rubySegments(red.name).map(([a,b])=>b||a).join(''),'あかせがに');
 for(const text of [red.approach,red.hit,red.name+'は改心した。'])assert.ok(rubySegments(text).every(([a,b])=>!/[\p{Script=Han}]/u.test(a)||b),text);
});
test('only the actual clay spring pool changes the old crab slot; corridor, field and wind water stay unchanged',()=>{
 const pick=(r,h)=>Array.from({length:100},(_,i)=>chooseHabitatEnemy(r,h,()=> (i+.5)/100));
 assert.equal(pick('clay','water').filter(id=>id==='redCrab').length,45);
 assert.equal(pick('clay','water').filter(id=>id==='kawahime').length,55);
 for(const r of ['field','world','east','corridor','wind'])for(const h of ['grass','wood','water','cliff'])assert.ok(!pick(r,h).includes('redCrab'),r+'/'+h);
 assert.ok(!RARE_ENCOUNTERS.some(e=>e.enemy==='redCrab'));
});
test('redback crab uses the same silhouette, scale and hit timing with independently recolored model/fallback views',()=>{
 assert.equal(hasEnemyModel('redCrab'),true);
 const a=enemySpriteSpec('crab'),b=enemySpriteSpec('redCrab');
 assert.equal(a.height,b.height);assert.equal(a.aspect,b.aspect);assert.deepEqual(a.shadow,b.shadow);
 const src=new URL('../../game/assets/opponents/',import.meta.url);
 for(const [newFile,oldFile] of [[b.file,a.file],...Object.keys(b.views).map(v=>[b.views[v],a.views[v]])]){
  assert.ok(existsSync(new URL(newFile,src)),newFile);
  assert.notDeepEqual(readFileSync(new URL(newFile,src)),readFileSync(new URL(oldFile,src)));
 }
 const timing={length:1200,impact:600};const pose={mode:'enemy',elapsed:600,timing,anticipation:0};
 assert.equal(enemyMotionPhase('crab',pose),enemyMotionPhase('redCrab',pose));
});
test('redback crab has real safe mine arena on both scene renderers',()=>{
 for(const soft of [true,false]){
  const stage=buildEarthScene(new T.Scene(),'clay',soft,true);
  const site=debugBattleArena('redCrab',stage);
  assert.ok(site,'redCrab missing arena / '+soft);assert.equal(site.event.enemy,'redCrab');assert.equal(site.event.zone,'clay');
 }
});
