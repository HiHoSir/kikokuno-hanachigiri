import test from 'node:test';
import assert from 'node:assert/strict';
import {start,dispatch} from '../../prototypes/combat-lab/dist/state.mjs';
import {ENEMIES,OPENING_HERO} from '../../game/opening-encounters.mjs';
import {jumpBattleTiming} from '../../game/field-jump-attack.mjs';
import {addBattleBreathingRoom,battleCall} from '../../game/battle-window.mjs';
import {battleImpactCue} from '../../game/battle-impact.mjs';
import {commandChoice,commandEnabled} from '../../game/field-commands.mjs';
const timing=addBattleBreathingRoom(jumpBattleTiming);
const tick=(s,t)=>dispatch(s,{type:'tick'},s.phaseAt+t);
const choose=(s,value)=>dispatch(s,{type:'action',value},s.phaseAt+1);
const ready=(enemy,hero=OPENING_HERO,vitals={hp:42,mp:15,items:2},rollEnemyAction=()=>0)=>tick(dispatch(start(),{type:'encounter',setup:{hero,enemy,vitals,timing,rollEnemyAction,rollEvasion:()=>false,rollCritical:()=>false}},0),timing.enter.length);
test('all live enemies have fixed technique and spell power attributes',()=>{
 for(const e of Object.values(ENEMIES)){assert.ok(Number.isInteger(e.mp)&&e.mp>=0,e.name);assert.ok(Number.isInteger(e.spellPower)&&e.spellPower>=0,e.name);}
 assert.ok(ENEMIES.kawahime.spellPower>ENEMIES.crab.spellPower);
 assert.equal(ENEMIES.guardian.hp,105);assert.equal(ENEMIES.guardian.atk,40);assert.equal(ENEMIES.guardian.def,18);
});
test('offensive arts use spell power, bypass physical armor, spend MP only on impact and are offered in the real menu',()=>{
 const target={...ENEMIES.nurikabe,hp:200};
 const base=ready(target),spell=commandChoice('spells','flowerBlade',base);
 assert.deepEqual(spell,{event:{type:'action',value:'flowerBlade'}});
 const s=dispatch(base,spell.event,base.phaseAt+1);
 assert.equal(s.mode,'heroCast');assert.equal(s.mp,15);
 assert.match(battleCall(s).text,/花刃/);
 const hit=tick(s,timing.heroCast.impact);
 assert.equal(hit.mp,11);assert.ok(hit.enemy<200);
 const strong=tick(choose(ready({...target,def:99},{...OPENING_HERO,spellPower:20}), 'flowerBlade'),timing.heroCast.impact);
 assert.ok(strong.enemy<hit.enemy);
 assert.equal(tick(hit,timing.heroCast.impact+100).mp,11);
 assert.equal(commandEnabled(base,'flowerStorm'),false);
 const rank5=ready(target,{...OPENING_HERO,level:5,spellPower:18});
 assert.equal(commandEnabled(rank5,'flowerStorm'),true);
 const insufficient=ready(target,OPENING_HERO,{hp:42,mp:3,items:2});
 assert.equal(commandEnabled(insufficient,'flowerBlade'),false);
 assert.equal(choose(insufficient,'flowerBlade').mode,'ready');
});
test('defensive enemy action spends no hero HP, persists through next physical hit, and expires',()=>{
 let s=ready(ENEMIES.nurikabe);
 s=tick(choose(s,'guard'),240);
 assert.equal(s.enemyAction.kind,'guard');
 assert.equal(battleImpactCue(s,timing),null);
 assert.match(battleCall(s).text,/身を守/);
 s=tick(s,timing.guard.impact);assert.equal(s.hizuki,42);
 s=tick(s,timing.guard.length);assert.equal(s.enemyGuard,true);
 const initial=s.enemy,hit=tick(choose(s,'attack'),timing.attack.impact);
 assert.ok(initial-hit.enemy<Math.max(1,Math.floor(OPENING_HERO.atk/2-ENEMIES.nurikabe.def/4)));
});
test('healing enemies use their own technique budget, never damage the hero and never heal above max',()=>{
 const target=ENEMIES.kawahime;
 let s=ready(target);
 s={...s,enemy:4};
 s=tick(choose(s,'guard'),240);assert.equal(s.enemyAction.kind,'heal');
 assert.equal(battleImpactCue(s,timing),null);
 const heal=tick(s,timing.guard.impact);
 assert.ok(heal.enemy>4&&heal.enemy<=target.hp);assert.equal(heal.hizuki,42);assert.ok(heal.enemyMP<target.mp);
 s=tick(heal,timing.guard.length);s={...s,enemy:4};
 s=tick(choose(s,'guard'),240);assert.notEqual(s.enemyAction.kind,'heal');
});
test('charged guardian clearly warns and hits harder next turn, defense reduces the heavy hit',()=>{
 const e=ENEMIES.guardian;
 let s=ready(e,{...OPENING_HERO,hp:100,def:20},{hp:100,mp:15,items:2});
 s=tick(choose(s,'guard'),240);
 assert.equal(s.enemyAction.kind,'charge');assert.equal(battleImpactCue(s,timing),null);
 s=tick(s,timing.guard.impact);assert.equal(s.hizuki,100);
 s=tick(s,timing.guard.length);
 s=tick(choose(s,'guard'),240);assert.equal(s.enemyAction.kind,'heavy');
 assert.equal(tick(s,timing.guard.impact).hizuki,100-Math.ceil(Math.floor(e.atk/2-20/4)*1.6/2));
});
test('debug can select an enemy role and exercise it without changing the canonical HP',async()=>{
 const {readDebugConfig,debugBattleStats,debugBattleRolls,debugGameURL}=await import('../../game/debug-battle.mjs');
 const c=readDebugConfig('?debug=1&enemy=kawahime&rank=5&foeArt=heal');
 assert.equal(c.foeArt,'heal');
 assert.match(debugGameURL(c),/foeArt=heal/);
 const stats=debugBattleStats(c);
 assert.equal(stats.enemy.hp,ENEMIES.kawahime.hp);
 const setup=debugBattleRolls(c,stats.hero,stats.enemy,()=>.99);
 assert.equal(setup.forceEnemyArt,'heal');
 assert.ok(setup.initialEnemyHP<=stats.enemy.hp*.45);
 let s=dispatch(start(),{type:'encounter',setup:{hero:stats.hero,enemy:stats.enemy,vitals:{hp:stats.hero.hp,mp:stats.hero.mp},timing,...setup}},0);
 s=tick(s,timing.enter.length);
 s=tick(choose(s,'guard'),240);assert.equal(s.enemyAction.kind,'heal');
});
test('new action labels have full contextual ruby and the live HUD exposes techniques',async()=>{
 const {rubySegments,plainText}=await import('../../game/furigana.mjs');
 const {readFileSync}=await import('node:fs');
 const {HERO_ARTS}=await import('../../game/combat-arts.mjs');
 for(const name of [...Object.values(HERO_ARTS).map(a=>a.name),...Object.values(ENEMIES).flatMap(e=>e.actions.map(([a])=>a.name))]){
  const parts=rubySegments(name);assert.equal(plainText(parts),name);assert.ok(!parts.some(([w,r])=>/\p{Script=Han}/u.test(w)&&!r),name);
 }
 const html=readFileSync(new URL('../../game/index.html',import.meta.url),'utf8');
 assert.match(html,/data-move="flowerBlade"/);assert.match(html,/data-move="flowerStorm"/);
});
test('stoneback crab shell is the stronger physical defense and petals can bypass it',()=>{
 let s=ready(ENEMIES.crab);
 s=tick(choose(s,'guard'),240);s=tick(s,timing.guard.impact);s=tick(s,timing.guard.length);
 const hit=tick(choose(s,'attack'),timing.attack.impact);
 assert.equal(s.enemy-hit.enemy,Math.ceil(Math.floor(OPENING_HERO.atk/2-ENEMIES.crab.def/4)*.35));
 const spell=tick(choose(s,'flowerBlade'),timing.heroCast.impact);
 assert.ok(s.enemy-spell.enemy>s.enemy-hit.enemy);
});
