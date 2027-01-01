import {test} from 'node:test';
import assert from 'node:assert/strict';
import {battleCall,addBattleBreathingRoom,rollBattleCritical,CRITICAL_CHANCE} from '../../game/battle-window.mjs';
import {start,dispatch} from '../../game/runtime/combat-lab/state.mjs';
import {jumpBattleTiming} from '../../game/field-jump-attack.mjs';
import {ENEMIES,OPENING_HERO} from '../../game/opening-encounters.mjs';

const timing=addBattleBreathingRoom(jumpBattleTiming);
function ready(enemy,rollCritical){
 const opened=dispatch(start(),{type:'encounter',setup:{enemy,rollCritical,hero:OPENING_HERO,vitals:{hp:42,mp:15},timing}},0);
 return dispatch(opened,{type:'tick'},timing.enter.length);
}
test('both attacks are announced before impact; extra time goes to the result, not the wind-up',()=>{
 const startAt=2000, next=(s,elapsed)=>dispatch(s,{type:'tick'},s.phaseAt+elapsed);
 const attack=dispatch(ready(ENEMIES.mouse),{type:'action',value:'attack'},startAt);
 assert.equal(battleCall(attack).text,'緋月の攻撃！');
 assert.equal(timing.attack.impact,jumpBattleTiming.attack.impact);
 const impact=next(attack,timing.attack.impact);
 assert.equal(battleCall(impact),null);
 assert.match(impact.log,/ダメージ/);
 assert.equal(next(impact,jumpBattleTiming.attack.length).mode,'attack');
 const enemyTurn=next(impact,timing.attack.length);
 assert.equal(battleCall(enemyTurn).text,'笹ねずみの攻撃！');
 assert.equal(battleCall(enemyTurn,0).text,'笹ねずみが身構えた……');
 assert.equal(battleCall(enemyTurn,240).text,'笹ねずみの攻撃！');
 const enemyHit=next(enemyTurn,timing.enemy.impact);
 assert.equal(battleCall(enemyHit),null);
 assert.equal(next(enemyHit,jumpBattleTiming.enemy.length).mode,'enemy');
 assert.equal(next(enemyHit,timing.enemy.length).mode,'ready');
});
test('a guarding crab is not announced as attacking, and navigation has no call',()=>{
 const s=dispatch(ready(ENEMIES.crab),{type:'action',value:'guard'},2000);
 const guarded=dispatch(s,{type:'tick'},s.phaseAt+240);
 assert.equal(guarded.mode,'guard');
 assert.equal(battleCall(guarded).text,'石背がには身を守った！');
 assert.equal(battleCall({mode:'leave'}),null);
});

test('critical attacks are rare, rolled once per chosen attack, and announce only on impact',()=>{
 assert.equal(rollBattleCritical(()=>CRITICAL_CHANCE),false);
 assert.equal(rollBattleCritical(()=>CRITICAL_CHANCE-.001),true);
 let rolls=0;
 const s=ready(ENEMIES.crab,()=>{rolls++;return true;});
 const strike=dispatch(s,{type:'action',value:'attack'},2000);
 assert.equal(rolls,1);
 assert.equal(battleCall(strike).text,'緋月の攻撃！');
 const impact=dispatch(strike,{type:'tick'},strike.phaseAt+timing.attack.impact);
 const ordinary=dispatch(dispatch(ready(ENEMIES.crab,()=>false),{type:'action',value:'attack'},2000),{type:'tick'},2000+timing.attack.impact);
 assert.equal(ENEMIES.crab.hp-impact.enemy,2*(ENEMIES.crab.hp-ordinary.enemy));
 assert.match(impact.log,/^会心の一撃！/);
 assert.equal(rolls,1);
});

test('finished battle phases do not show parameter headers and return never shows the empty panel',async()=>{
 const {battleHudVisibility}=await import('../../game/battle-window.mjs');
 assert.equal(typeof battleHudVisibility,'function');
 for(const mode of ['enter','ready','attack','enemy','spell','status']){
  assert.deepEqual(battleHudVisibility(mode),{visible:true,vitals:true},mode);
 }
 for(const mode of ['win','lose','celebrate','rankUp']){
  assert.deepEqual(battleHudVisibility(mode),{visible:true,vitals:false},mode);
 }
 assert.deepEqual(battleHudVisibility('leave'),{visible:false,vitals:false});
});

test('the real reducer enters the same hidden return phase after win, loss, or escape',async()=>{
 const {battleHudVisibility}=await import('../../game/battle-window.mjs');
 const battle=ready(ENEMIES.frog);
 for(const outcome of ['win','lose','flee']){
  const state=outcome==='flee'?battle:{...battle,mode:outcome};
  const returned=dispatch(state,{type:outcome==='flee'?'flee':'leave'},3000);
  assert.equal(returned.mode,'leave');
  assert.equal(returned.exitResult,outcome);
  assert.equal(returned.log,'');
  assert.deepEqual(battleHudVisibility(returned.mode),{visible:false,vitals:false});
 }
});
