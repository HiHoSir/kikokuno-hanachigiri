import test from 'node:test';
import assert from 'node:assert/strict';
import {ENEMIES} from '../../game/opening-encounters.mjs';
import {heroGrowth,battleReward} from '../../game/hero-growth.mjs';
import {travelProceeds} from '../../game/lake-economy.mjs';
test('debug config requires explicit URL, validates rank and lists all live enemies with real stats',async()=>{
 const {readDebugConfig,debugBattleStats,debugHeart,DEBUG_ZONES}=await import('../../game/debug-battle.mjs');
 assert.equal(readDebugConfig('?enemy=frog'),null);
 assert.equal(readDebugConfig('?debug=1&enemy=missing'),null);
 assert.equal(readDebugConfig('?debug=1&enemy=mizuchi&roll=foe-dodge').roll,'normal');
 assert.equal(readDebugConfig('?debug=1&enemy=frog&rank=900').rank,99);
 assert.equal(readDebugConfig('?debug=1&enemy=frog&rank=-2').rank,1);
 assert.deepEqual(Object.keys(DEBUG_ZONES).sort(),Object.keys(ENEMIES).sort());
 for(const id of Object.keys(ENEMIES)){
  const conf=readDebugConfig('?debug=1&enemy='+id+'&rank=5');
  const v=debugBattleStats(conf);
  assert.equal(v.hero.level,5);assert.equal(v.enemy.hp,ENEMIES[id].hp);
  assert.equal(v.heartGain,battleReward(debugHeart(5),id,'win').gain);
  assert.equal(v.moneyGain,travelProceeds(0,id,'win').gain);
 }
 assert.equal(heroGrowth(debugHeart(5,true)).level,5);
 assert.equal(heroGrowth(debugHeart(5,true)).next,1);
});
test('debug forced outcomes use isolated callbacks, only once except fixed hit',async()=>{
 const {debugBattleRolls,readDebugConfig}=await import('../../game/debug-battle.mjs');
 const hero=heroGrowth(0),enemy=ENEMIES.frog;
 let r=debugBattleRolls(readDebugConfig('?debug=1&enemy=frog&roll=critical'),hero,enemy,()=>.99);
 assert.equal(r.rollCritical(),true);assert.equal(r.rollCritical(),false);
 r=debugBattleRolls(readDebugConfig('?debug=1&enemy=frog&roll=foe-dodge'),hero,enemy,()=>.99);
 assert.equal(r.rollCritical(),false);assert.equal(r.rollEvasion(hero,enemy),true);assert.equal(r.rollEvasion(hero,enemy),false);
 r=debugBattleRolls(readDebugConfig('?debug=1&enemy=frog&roll=hero-dodge'),hero,enemy,()=>.99);
 assert.equal(r.rollEvasion(hero,enemy),false);assert.equal(r.rollEvasion(enemy,hero),true);assert.equal(r.rollEvasion(enemy,hero),false);
 r=debugBattleRolls(readDebugConfig('?debug=1&enemy=frog&roll=hit'),hero,enemy,()=>0);
 assert.equal(r.rollCritical(),false);assert.equal(r.rollEvasion(hero,enemy),false);
});
test('all opponent selectors have a combat arena on both map renderers',async()=>{
 const {debugBattleArena}=await import('../../game/debug-arena.mjs');
 const {DEBUG_ZONES}=await import('../../game/debug-battle.mjs');
 const T=await import('../../game/assets/three.mjs');
 const {buildNorthEastField}=await import('../../game/northeast-field-scene.mjs');
 const {buildEarthScene}=await import('../../game/earth-scene.mjs');
 const {buildOverland}=await import('../../game/overland-scene.mjs');
 const {buildWindField}=await import('../../game/wind-field-scene.mjs');
 const {buildForestLocal}=await import('../../game/forest-dungeon-scene.mjs');
 for(const soft of [true,false]){
  const scene=()=>{const s=new T.Scene();s.userData.sawaneRegional=!soft;return s};
  const stages={field:buildNorthEastField(scene(),soft,true,true),world:buildOverland(scene(),soft,true,true),clay:buildEarthScene(scene(),'clay',soft,true),windfield:buildWindField(scene(),soft,null),'forest-sanctum':buildForestLocal(scene(),'forest-sanctum',soft,null)};
  for(const [id,zone] of Object.entries(DEBUG_ZONES)){
   const a=debugBattleArena(id,stages[zone]);
   assert.ok(a, id+' / soft '+soft);
   assert.equal(a.event.enemy,id);assert.equal(a.event.zone,['windbridge','sea'].includes(zone)?'world':zone);
   assert.ok(Number.isFinite(a.at.x)&&Number.isFinite(a.at.z));const gap=Math.hypot(a.event.x-a.at.x,a.event.z-a.at.z);if(zone==='sea'){assert.ok(a.event.sea&&a.boat);assert.ok(gap>2.65&&gap<4.8);}else assert.ok(gap>2);
  }
 }
});
test('main battle entry uses the explicit debug mode and isolates persistence and story resolution',async()=>{
 const {readFileSync}=await import('node:fs');
 const s=readFileSync(new URL('../../game/app.mjs',import.meta.url),'utf8');
 const h=readFileSync(new URL('../../game/index.html',import.meta.url),'utf8');
 assert.match(s,/const browserStorage=\(\)=>\{if\(qaEntry\|\|debugConfig\|\|exploreDebug\|\|tenyoPreview\|\|boatPreview\|\|earthPreview\)return previewStorage/);
 assert.match(s,/if\(debugConfig\)\{showDebugRestart\(\);return;\}\s*if\(result.outcome==='lose'\)/);
 assert.match(s,/startCombat\(debugArenaPlan.event\)/);
 assert.match(s,/debugConfig\?debugBattleRolls\(debugConfig,equipped,enemy\)/);
 assert.match(h,/id="debug-hud"[^>]*hidden/);
 assert.match(h,/id="debug-launch"[^>]*hidden/);
});
test('live debug parameters show the actual promoted hero and full recovery at victory',async()=>{
 const {readDebugConfig,debugBattleStats,debugLiveStats}=await import('../../game/debug-battle.mjs');
 const c=readDebugConfig('?debug=1&enemy=frog&rank=5&promotion=1');
 const before=debugBattleStats(c);
 const state={mode:'win',hizuki:2,mp:0,enemy:0,items:2,setup:{hero:before.hero}};
 const live=debugLiveStats(c,state);
 assert.equal(live.hero.level,6);assert.equal(live.vitals.hp,live.hero.hp);assert.equal(live.vitals.mp,live.hero.mp);assert.equal(live.enemyHP,0);
 const leave=debugLiveStats(c,{...state,mode:'leave',exitResult:'win'});
 assert.equal(leave.hero.level,6);assert.equal(leave.vitals.hp,live.hero.hp);
});

test('wind enemies have genuine wind-region debug sites and second opponent can be selected',async()=>{
 const {readDebugConfig,debugGameURL,DEBUG_ZONES}=await import('../../game/debug-battle.mjs');
 const {debugBattleArena}=await import('../../game/debug-arena.mjs');
 const {buildWindField}=await import('../../game/wind-field-scene.mjs');
 const {buildForestLocal}=await import('../../game/forest-dungeon-scene.mjs');
 const {windWalkable}=await import('../../game/wind-field-model.mjs');
 const T=await import('../../game/assets/three.mjs');
 const c=readDebugConfig('?debug=1&enemy=kite&second=windWoman&party=1');
 assert.equal(c.second,'windWoman');assert.equal(c.party,true);assert.equal(c.zone,'windfield');
 assert.match(debugGameURL(c),/second=windWoman/);
 assert.equal(readDebugConfig('?debug=1&enemy=tengu&second=frog').second,null);
 assert.equal(readDebugConfig('?debug=1&enemy=frog&second=tengu').second,null);
 for(const soft of [true,false]){
  const stage=buildWindField(new T.Scene(),soft,null);
  for(const id of ['weasel','kite','gecko','hermit','bell','windWoman']){
   assert.equal(DEBUG_ZONES[id],'windfield');
   const a=debugBattleArena(id,stage);assert.equal(a.event.enemy,id);assert.equal(a.event.zone,'windfield');assert(windWalkable(a.at.x,a.at.z,.24));
  }
  const a=debugBattleArena('kite',stage,'windWoman');assert.equal(a.event.enemies.length,2);
  for(const e of a.event.enemies)assert(windWalkable(e.x,e.z,.24));
 }
});
