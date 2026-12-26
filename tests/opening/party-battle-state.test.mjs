import test from 'node:test';
import assert from 'node:assert/strict';
import {start,dispatch} from '../../prototypes/combat-lab/dist/state.mjs';

const hero={level:8,hp:84,mp:29,atk:28,def:20,speed:24,spellPower:24};
const white={level:1,hp:36,mp:24,atk:9,def:7,speed:12,spellPower:16};
const enemy={name:'検査妖',approach:'検査妖が現れた。',hit:'検査妖の攻撃。',hp:500,atk:30,def:10,speed:12,mp:0,spellPower:10,actions:[]};
const inv=(h={},w={},bag={})=>({bag,held:{hizuki:h,shirotae:w,ainagi:{}}});
function encounter(p={}){
 const setup={hero,vitals:{hp:60,mp:15,items:0,inventory:inv()},white,whiteVitals:{hp:30,mp:18},enemy,rollEnemyAction:()=>1,rollCritical:()=>false,rollEvasion:()=>false,...p};
 const s=dispatch(start(),{type:'encounter',setup},0);
 return dispatch(s,{type:'tick'},10000);
}
function action(s,value,target){return dispatch(s,{type:'action',value,target},s.phaseAt+1);}
function tick(s){return dispatch(s,{type:'tick'},s.phaseAt+10000);}
const round=(s)=>{let n=0;while(!['ready','win','lose','field'].includes(s.mode)&&n++<10)s=tick(s);return s;};
function pair(s,a,b,at,bt){return action(action(s,a,at),b,bt);}

test('main setup keeps both vitals and requires Hizuki then Shirotae commands',()=>{
 const s=encounter();
 assert.equal(s.hizuki,60);assert.equal(s.mp,15);assert.equal(s.white,30);assert.equal(s.whiteMP,18);
 assert.equal(s.picker,'hizuki');
 const pending=action(s,'attack');assert.equal(pending.picker,'white');
 assert.equal(pending.mode,'ready');
 assert.equal(pending.queue[0],'attack');
 const queued=action(pending,'paper');assert.equal(queued.mode,'attack');assert.equal(queued.queueIndex,0);
 const next=tick(queued);assert.equal(next.mode,'paper');assert.equal(next.queueIndex,1);
 const end=tick(next);assert.equal(end.enemyTarget,'hizuki');
 const ready=tick(end);assert.equal(ready.turn,1);assert.equal(ready.picker,'hizuki');
});

test('existing sole-player setup and prototype without setup remain unchanged',()=>{
 const solo=encounter({white:undefined,whiteVitals:undefined});
 assert.equal(solo.white,0);assert.equal(action(solo,'attack').mode,'attack');
 assert.equal('whiteMP' in solo,false);
 const proto=dispatch(start(),{type:'encounter',bossIntroDone:true},0);
 assert.equal(proto.white,100);
 assert.equal(action(proto,'attack').picker,'white');
 assert.equal('whiteMP' in proto,false);
});

test('paper uses Shirotae attack and enemy defence, and critical is actor-specific',()=>{
 const s=encounter({rollCritical:(actor)=>actor===white});
 const afterH=tick(pair(s,'guard','paper'));
 assert.equal(afterH.mode,'paper');assert.equal(afterH.critical,true);
 const next=tick(afterH);
 assert.equal(next.enemy,500-2*Math.max(1,Math.floor(white.atk/2-enemy.def/4)));
});

test('paper dodge uses Shirotae not Hizuki and spends no MP',()=>{
 const s=encounter({rollEvasion:(a,b)=>a===white&&b===enemy});
 const paper=tick(pair(s,'guard','paper'));
 assert.equal(paper.dodged,true);
 const hit=tick(paper);assert.equal(hit.enemy,500);assert.equal(hit.whiteMP,18);
});

test('offensive spell uses white spell power and charges her only',()=>{
 const s=encounter();
 const spell=tick(pair(s,'guard','spell'));
 assert.equal(spell.mode,'spell');
 const after=tick(spell);
 assert.equal(after.enemy,500-(3+Math.floor(white.spellPower*.72)));
 assert.equal(after.whiteMP,14);assert.equal(after.mp,15);
 assert.equal(action(action(encounter({whiteVitals:{hp:30,mp:3}}),'guard'),'spell').mode,'ready');
});

test('healing targets either party member and checks caster MP and live recipient',()=>{
 const s=encounter({vitals:{hp:30,mp:15,inventory:inv()}});
 let heal=tick(pair(s,'guard','whiteHeal',undefined,'hizuki'));
 assert.equal(heal.mode,'spell');assert.equal(heal.whiteArt,'whiteHeal');
 let after=tick(heal);
 assert.equal(after.hizuki,30+8+Math.floor(white.spellPower*.5));
 assert.equal(after.white,30);assert.equal(after.whiteMP,13);assert.equal(after.mp,15);
 heal=pair(s,'heroCast','whiteGuard','white');after=tick(heal);
 // Healing caps at white max; only Hizuki's technique is spent.
 assert.equal(after.white,white.hp);assert.equal(after.hizuki,30);assert.equal(after.mp,10);assert.equal(after.whiteMP,18);
 const full=encounter({whiteVitals:{hp:white.hp,mp:18}});
 assert.equal(action(action(full,'guard'),'whiteHeal','white').mode,'ready');
 const dead=encounter({vitals:{hp:0,mp:15,inventory:inv()}});
 assert.equal(dead.picker,'white');assert.equal(action(dead,'whiteHeal','hizuki'),dead);
});

test('each actor consumes only their own carried item, never bag or another actor',()=>{
 const s=encounter({vitals:{hp:60,mp:15,items:1,inventory:inv({dumpling:1},{herb:1,spiritWater:1},{medicine:5})}});
 assert.equal(action(s,'item:herb'),s);
 const queued=action(s,'guard');
 assert.equal(action(queued,'item:dumpling'),queued);
 assert.equal(action(queued,'item:medicine'),queued);
 const item=tick(action(queued,'item:herb','hizuki'));
 const after=tick(item);
 assert.equal(after.hizuki,84);assert.equal(after.white,30);
 assert.equal(after.inventory.held.shirotae?.herb,undefined);
 assert.equal(after.inventory.held.hizuki.dumpling,1);
 assert.equal(after.inventory.bag.medicine,5);
});

test('white spirit water refills selected target MP, and charm is target-specific',()=>{
 let s=encounter({vitals:{hp:60,mp:5,inventory:inv({},{spiritWater:1,guardCharm:1})}});
 let next=tick(tick(pair(s,'guard','item:spiritWater',undefined,'hizuki')));
 assert.equal(next.mp,25);assert.equal(next.whiteMP,18);
 assert.equal(next.inventory.held.shirotae?.spiritWater,undefined);
 s=encounter({vitals:{hp:60,mp:5,inventory:inv({},{guardCharm:1})}});
 next=tick(tick(pair(s,'guard','item:guardCharm',undefined,'white')));
 assert.equal(next.whiteGuardTurns,3);assert.equal(next.guardTurns,0);
});

test('enemy targets alternating living members using actual defence and evasion',()=>{
 const s=encounter({rollEvasion:(a,b)=>a===enemy&&b===white});
 let next=round(pair(s,'guard','whiteGuard'));
 assert.equal(next.hizuki,55);
 const turn=round(pair(next,'attack','paper'));
 assert.equal(turn.white,30,'Shirotae dodges on her own speed');
 const noDodge=encounter();
 next=round(pair(noDodge,'guard','whiteGuard'));
 let guarded=round(pair(next,'guard','whiteGuard'));
 assert.equal(guarded.white,30-Math.ceil(Math.max(1,Math.floor(enemy.atk/2-white.def/4))/2));
 const knocked=encounter({vitals:{hp:0,mp:3,inventory:inv()}});
 const enemyTurn=tick(action(knocked,'paper'));
 assert.equal(enemyTurn.enemyTarget,'white');
});

test('battle result preserves both actors, inventory and legacy mirrors',()=>{
 let s=encounter({enemy:{...enemy,hp:1}});
 s=tick(pair(s,'attack','paper'));assert.equal(s.mode,'win');
 let result=tick(dispatch(s,{type:'leave'},s.phaseAt+1)).fieldResult;
 assert.equal(result.outcome,'win');assert.equal(result.hp,60);assert.equal(result.mp,15);
 assert.deepEqual(result.white,{hp:30,mp:18});assert.deepEqual(result.inventory,inv());
});

test('target-picker options use actual living recipients and selected caster inventory',async()=>{
 const {battleActionTargets,battleActionAllowed}=await import('../../prototypes/combat-lab/dist/state.mjs');
 const s=encounter({vitals:{hp:60,mp:15,items:1,inventory:inv({herb:1},{dumpling:1,spiritWater:1},{medicine:1})},whiteVitals:{hp:36,mp:18}});
 assert.deepEqual(battleActionTargets(s,'heroCast'),['hizuki']);
 assert.deepEqual(battleActionTargets(s,'item:herb'),['hizuki']);
 assert.equal(battleActionAllowed(s,'item:herb','white'),false);
 const pending=action(s,'guard');
 assert.deepEqual(battleActionTargets(pending,'whiteHeal'),['hizuki']);
 assert.deepEqual(battleActionTargets(pending,'item:dumpling'),['hizuki']);
 assert.deepEqual(battleActionTargets(pending,'item:spiritWater'),['hizuki','white']);
 assert.equal(battleActionAllowed(pending,'item:medicine','hizuki'),false);
 assert.deepEqual(battleActionTargets(encounter({white:undefined,whiteVitals:undefined}),'heroCast'),['hizuki']);
});

test('recheck target on execution: no item or MP wasted when first ally has already healed it',()=>{
 const s=encounter({vitals:{hp:76,mp:15,items:0,inventory:inv({},{herb:1})}});
 let first=tick(pair(s,'heroCast','item:herb','hizuki','hizuki'));
 assert.equal(first.hizuki,hero.hp);
 let second=tick(first);
 assert.equal(second.whiteMP,18);assert.equal(second.inventory.held.shirotae?.herb,1);
});
