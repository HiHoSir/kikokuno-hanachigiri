import test from 'node:test';
import assert from 'node:assert/strict';
import {hizukiBattlePose} from '../../game/hizuki-battle-pose.mjs';
import {motionForBattle} from '../../game/field-combat-plan.mjs';
const opt={heroDodging:false,restingFoe:false,battleAge:700,dodgeStart:150,anticipation:160};
const state=(mode,rest={})=>({t:1000,state:{mode,hizuki:40,white:20,acted:false,dodged:false,...rest}});
test('hero keeps an armed battle-ready pose while the companion attacks, casts or defends',()=>{
 for(const mode of ['paper','spell','whiteGuard']){
  const pose=hizukiBattlePose(state(mode),opt);
  assert.equal(pose.mode,'ready');assert.equal(motionForBattle(pose.mode,pose.acted),'ready');
 }
 assert.equal(hizukiBattlePose(state('enemy'),{...opt,restingFoe:true}).mode,'ready');
});
test('existing hero actions, clocks and dodge selection are retained',()=>{
 for(const mode of ['approach','enter','ready','attack','heroCast','prepareGuard','guard','useItem','win','lose','leave']){
  const p=hizukiBattlePose(state(mode),opt);assert.equal(p.mode,mode);assert.equal(p.elapsed,700);
 }
 assert.deepEqual(hizukiBattlePose(state('enemy',{acted:true}),opt),{mode:'enemy',elapsed:540,acted:true});
 assert.deepEqual(hizukiBattlePose(state('enemy',{dodged:true}),{...opt,heroDodging:true}),{mode:'dodge',elapsed:550,acted:false});
});
test('hero fall persists throughout surviving companion turns, including a later defeat',()=>{
 const battle=state('enemy',{hizuki:0,white:20,acted:true,enemyTarget:'hizuki'});
 assert.equal(hizukiBattlePose(battle,opt).mode,'enemy','keep the actual killing hit');
 battle.t=1200;battle.state={...battle.state,mode:'ready',enemyTarget:'',acted:false};
 assert.deepEqual(hizukiBattlePose(battle,opt),{mode:'lose',elapsed:0,acted:false});
 for(const [i,mode] of ['paper','spell','whiteGuard','enemy','win','lose'].entries()){
  battle.t=1600+i*1000;battle.state={...battle.state,mode,white:mode==='lose'?0:20};
  const p=hizukiBattlePose(battle,opt);assert.equal(motionForBattle(p.mode,p.acted),'fall');assert.equal(p.elapsed,battle.t-1200);
 }
 battle.state={...battle.state,mode:'leave'};assert.equal(hizukiBattlePose(battle,opt).mode,'leave');assert.equal(battle.hizukiDownAt,undefined);
});
test('already defeated member starts down, not upright; revived members clear the fall',()=>{
 const battle=state('approach',{hizuki:0});const p=hizukiBattlePose(battle,opt);assert.equal(p.mode,'lose');assert.ok(p.elapsed>=1600);
 battle.state={...battle.state,mode:'ready',hizuki:10};assert.equal(hizukiBattlePose(battle,opt).mode,'ready');assert.equal(battle.hizukiDownAt,undefined);
});
