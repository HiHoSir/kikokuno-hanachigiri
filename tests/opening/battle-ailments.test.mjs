import test from 'node:test';
import assert from 'node:assert/strict';
import {applyAilment,beginAilmentAction,endAilmentRound,clearAilments,ailmentLabels,physicalHitAilments} from '../../game/battle-ailments.mjs';
import {start,dispatch,battleActionAllowed,battleActionTargets,battleAilments} from '../../game/runtime/combat-lab/state.mjs';
import {itemsForRegion,itemDescription} from '../../game/inventory.mjs';
import {ENEMIES} from '../../game/opening-encounters.mjs';
const hero={level:14,hp:100,mp:30,atk:35,def:20,speed:30,spellPower:25};
const white={level:8,hp:80,mp:25,atk:18,def:10,speed:20,spellPower:25};
const foe={name:'試験妖',hp:500,mp:50,atk:20,def:30,speed:5,spellPower:5,approach:'妖が現れた。',actions:[]};
const inv=(h={},w={},bag={})=>({bag,held:{hizuki:h,shirotae:w,ainagi:{}}});
function encounter(p={}){
 const setup={hero,white,vitals:{hp:100,mp:30,items:0,inventory:inv()},whiteVitals:{hp:80,mp:25},enemy:foe,
 rollEnemyAction:()=>1,rollAilment:()=>0,rollCritical:()=>false,rollEvasion:()=>false,...p};
 return tick(dispatch(start(),{type:'encounter',setup},0));
}
const tick=s=>dispatch(s,{type:'tick'},s.phaseAt+10000);
const cmd=(s,value,target,enemyTarget)=>dispatch(s,{type:'action',value,target,enemyTarget},s.phaseAt+1);
const pair=(s,a,b,at,bt)=>cmd(cmd(s,a,at),b,bt);
function round(s){let guard=0;while(!['ready','win','lose'].includes(s.mode)&&guard++<20)s=tick(s);assert.ok(guard<20);return s;}
test('ailment duration, refresh, action loss, and cure are pure and independent',()=>{
 let s=applyAilment({},'poison',3);s=applyAilment(s,'poison',2);
 assert.equal(s.poison,3);
 let r=endAilmentRound(s,101);assert.equal(r.damage,6);assert.equal(r.ailments.poison,2);
 const mixed=applyAilment(applyAilment(r.ailments,'sleep',2),'paralysis',2);
 assert.deepEqual(ailmentLabels(mixed),['毒','眠り','麻痺']);
 const first=beginAilmentAction(mixed,()=>0);
 assert.equal(first.skip,'sleep');assert.equal(first.ailments.sleep,1);assert.equal(first.ailments.paralysis,1);
 assert.equal(physicalHitAilments(mixed).sleep,undefined);
 assert.equal(beginAilmentAction({paralysis:2},()=>.29).skip,'paralysis');
 assert.equal(beginAilmentAction({paralysis:2},()=>.31).skip,null);
 assert.deepEqual(clearAilments(mixed,['poison']),{sleep:2,paralysis:2});
 assert.deepEqual(clearAilments(mixed,'all'),{});
});
test('snake poison hits, ticks once per round, and clear medicine can be used at full HP',()=>{
 const snake={...ENEMIES.forestSnake,hp:500,atk:7};
 let s=encounter({enemy:snake,forceEnemyArt:'poison',vitals:{hp:100,mp:30,items:0,inventory:inv({antidote:1},{purifyingMedicine:1})}});
 s=round(pair(s,'guard','whiteGuard'));assert.equal(battleAilments(s,'hizuki').poison,2);
 const hp=s.hizuki;
 assert.equal(battleActionAllowed(s,'item:antidote','hizuki'),true);
 assert.deepEqual(battleActionTargets(s,'item:antidote'),['hizuki']);
 s=round(pair(s,'item:antidote','whiteGuard','hizuki'));
 assert.equal(battleAilments(s,'hizuki').poison,undefined);assert.equal(s.inventory.held.hizuki.antidote,undefined);
 assert.equal(s.hizuki,hp);
});
test('sleep skips an actual action and guard, but a companion can cure a sleeping actor first',()=>{
 let s=encounter({vitals:{hp:100,mp:30,items:0,inventory:inv({purifyingMedicine:1})}});
 s={...s,allyAilments:{hizuki:{},white:{sleep:2}}};
 assert.equal(battleActionAllowed(s,'item:purifyingMedicine','white'),true);
 const a=pair(s,'item:purifyingMedicine','paper','white');
 const itemResult=tick(a);
 assert.equal(itemResult.mode,'paper');assert.deepEqual(battleAilments(itemResult,'white'),{});
 s={...encounter(),allyAilments:{hizuki:{sleep:2},white:{}}};
 const blocked=pair(s,'guard','paper');assert.equal(blocked.mode,'status');assert.match(blocked.log,/眠/);
 const ally=tick(blocked);assert.equal(ally.mode,'paper');
 const foePhase=tick(ally);assert.equal(foePhase.mode,'enemy','sleeping leader did not guard');
});
test('poison is per combatant and immediately triggers leader defeat if its final tick kills Hizuki',()=>{
 let s=encounter({enemies:[{id:'a',enemy:foe},{id:'b',enemy:foe}]});
 s={...s,allyAilments:{hizuki:{poison:3},white:{}},enemies:s.enemies.map((e,i)=>({...e,ailments:i===0?{poison:3}:{}})),enemyAilments:{poison:3}};
 let ready=round(pair(s,'guard','whiteGuard'));
 assert.equal(battleAilments(ready,'hizuki').poison,2);
 assert.equal(ready.enemies[0].hp,475);assert.equal(ready.enemies[1].hp,500);
 s=encounter({enemy:{...foe,atk:1},vitals:{hp:5,mp:30,items:0,inventory:inv()}});
 s={...s,allyAilments:{hizuki:{poison:3},white:{}}};
 const down=round(pair(s,'guard','whiteGuard'));assert.equal(down.mode,'lose');assert.equal(down.hizuki,0);
});
test('purification spell cures status at full HP, charges only caster, and unused cures are not consumed',()=>{
 let s=encounter();s={...s,allyAilments:{hizuki:{dazzle:2,poison:2},white:{}}};
 const p=pair(s,'guard','whitePurify',undefined,'hizuki');const spell=tick(p);assert.equal(spell.mode,'spell');
 const cured=tick(spell);assert.deepEqual(battleAilments(cured,'hizuki'),{});assert.equal(cured.whiteMP,21);
 assert.equal(battleActionAllowed(encounter(),'item:antidote','hizuki'),false);
 assert.equal(itemsForRegion('lake').some(([id])=>id==='antidote'),false);
 assert.ok(itemsForRegion('woodwork-village').some(([id])=>id==='antidote'));
 assert.match(itemDescription('purifyingMedicine'),/状態異常/);
});
test('white magic can put a chosen enemy to sleep without damage, then it skips its next turn',()=>{
 let s=encounter({enemies:[{id:'a',enemy:foe},{id:'b',enemy:foe}]});
 const a=cmd(cmd(s,'guard'),'whiteLullaby',undefined,1);
 const cast=tick(a);assert.equal(cast.mode,'spell');
 const first=tick(cast);assert.equal(first.enemies[1].hp,500);assert.equal(first.enemies[1].ailments.sleep,2);
 const skipped=tick(first);assert.equal(skipped.mode,'status');assert.equal(skipped.enemies[1].ailments.sleep,1);
 s=round(skipped);assert.equal(s.mode,'ready');assert.equal(s.whiteMP,19);
});
test('poisoned sleep or poison cannot leak to a new battle or field save',()=>{
 let s=encounter();s={...s,allyAilments:{hizuki:{poison:3,sleep:2},white:{paralysis:2}}};
 s=dispatch(s,{type:'flee'},s.phaseAt+1);s=tick(s);
 assert.equal(s.fieldResult.outcome,'flee');assert.equal('allyAilments' in s.fieldResult,false);
 assert.deepEqual(battleAilments(s,'hizuki'),{});
});
test('actual battle menu routes white-only techniques and carried cures',async()=>{
 const {partyCommandChoice,partyCommandVisible}=await import('../../game/party-field-commands.mjs');
 const {commandEnabled}=await import('../../game/field-commands.mjs');
 let s=encounter({vitals:{hp:100,mp:30,items:0,inventory:inv({antidote:1})}});
 s={...s,allyAilments:{hizuki:{poison:3},white:{}}};
 assert.equal(commandEnabled(s,'antidote'),true);
 assert.equal(partyCommandVisible(s,'whitePurify'),false);
 s=cmd(s,'guard');
 assert.deepEqual(partyCommandChoice(s,'spells','whitePurify'),{event:{type:'action',value:'whitePurify',target:'hizuki'}});
 assert.deepEqual(partyCommandChoice(s,'spells','whiteLullaby'),{event:{type:'action',value:'whiteLullaby'}});
});
