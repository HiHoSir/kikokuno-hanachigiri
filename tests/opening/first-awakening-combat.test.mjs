import test from 'node:test';
import assert from 'node:assert/strict';
import {start,dispatch,battleActionAllowed} from '../../game/runtime/combat-lab/state.mjs';
import {partyCommandChoice,partyCommandVisible} from '../../game/party-field-commands.mjs';
import {battleCall} from '../../game/battle-window.mjs';
import {ENEMIES} from '../../game/opening-encounters.mjs';
import {elementalDamage} from '../../game/element-affinity.mjs';
const hero={level:20,hp:156,mp:53,atk:52,def:38,speed:42,spellPower:48,weaponElement:'fire'};
const white={level:20,hp:126,mp:73,atk:28,def:28,speed:38,spellPower:69};
const tick=s=>dispatch(s,{type:'tick'},s.phaseAt+10000);
const command=(s,value,enemyTarget)=>dispatch(s,{type:'action',value,enemyTarget},s.phaseAt+1);
const ready=(opts={})=>tick(dispatch(start(),{type:'encounter',setup:{hero,white,enemy:ENEMIES.forestWrath,vitals:{hp:156,mp:53,items:0},whiteVitals:{hp:126,mp:73},rollCritical:()=>false,rollEvasion:()=>false,rollEnemyAction:()=>1,swordAwakened:true,...opts}},0));
test('special command is available only for awakened Hizuki',()=>{
 const old=ready({swordAwakened:false});
 assert.equal(partyCommandVisible(old,'specials'),false);
 assert.equal(battleActionAllowed(old,'waterSlash'),false);
 const s=ready();
 assert.deepEqual(partyCommandChoice(s,'root','specials'),{menu:'specials'});
 assert.deepEqual(partyCommandChoice(s,'specials','waterSlash'),{event:{type:'action',value:'waterSlash'}});
 assert.equal(partyCommandVisible(command(s,'guard'),'specials'),false);
 assert.equal(battleActionAllowed(command(s,'guard'),'waterSlash'),false);
 assert.equal(battleActionAllowed(ready({vitals:{hp:156,mp:5,items:0}}),'waterSlash'),false);
});
test('four specials use physical damage, selected element and exactly six technique',()=>{
 for(const [id,element,name] of [['waterSlash','water','水'],['earthSlash','earth','大地'],['windSlash','wind','風'],['woodSlash','wood','木']]){
  const attack=command(command(ready(),id),'whiteGuard');
  assert.equal(attack.mode,'attack');assert.equal(battleCall(attack).text,'緋月の'+name+'の剣戟！');
  const result=tick(attack),raw=Math.ceil(Math.max(1,Math.floor(hero.atk/2-ENEMIES.forestWrath.def/4))*1.15);
  assert.equal(result.enemy,405-elementalDamage(raw,element,ENEMIES.forestWrath.element,ENEMIES.forestWrath.corrupted));
  assert.equal(result.mp,47);assert.equal(result.whiteMP,73);
 }
});
test('dodge and unreachable consume a single cost; extra strike does not charge twice',()=>{
 const dodge=tick(command(command(ready({rollEvasion:()=>true}),'waterSlash'),'whiteGuard'));
 assert.equal(dodge.enemy,405);assert.equal(dodge.mp,47);
 const sea=tick(command(command(ready({sea:true,fuujin:false}),'waterSlash'),'whiteGuard'));
 assert.equal(sea.enemy,405);assert.equal(sea.mp,47);
 const extra=tick(command(command(ready({hero:{...hero,extraAttackChance:1},rollExtraAttack:()=>0}),'waterSlash'),'whiteGuard'));
 assert.equal(extra.extraAttack,true);assert.equal(tick(extra).mp,47);
});
test('formation selects target and back returns to specials',()=>{
 const a={...ENEMIES.forestOwl,hp:200},b={...ENEMIES.oldKodama,hp:200};
 const s=ready({enemy:a,enemies:[{id:'forestOwl',enemy:a},{id:'oldKodama',enemy:b}]});
 assert.deepEqual(partyCommandChoice(s,'specials','woodSlash'),{menu:'enemyTargets',value:'woodSlash',targets:[0,1]});
 assert.deepEqual(partyCommandChoice(s,'enemyTargets','enemyTargetBack','woodSlash'),{menu:'specials'});
 const hit=tick(command(command(s,'woodSlash',1),'whiteGuard'));assert.equal(hit.enemies[0].hp,200);assert.ok(hit.enemies[1].hp<200);
});
