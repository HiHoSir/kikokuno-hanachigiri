import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../../game/equipment.mjs';
import {battleReward,MAX_HEART,settleBattleGrowth} from '../../game/hero-growth.mjs';
import {settleShirotaeGrowth,createShirotaeProgress} from '../../game/shirotae-growth.mjs';
import {rollRareEquipment} from '../../game/rare-equipment-drops.mjs';
import {rollBattleCritical,battleCall} from '../../game/battle-window.mjs';
import {start,dispatch} from '../../game/runtime/combat-lab/state.mjs';
import {OPENING_HERO,ENEMIES} from '../../game/opening-encounters.mjs';
const slots={weapon:'tsukumoBlade',armor:'tsukumoArmor',hands:'tsukumoGauntlet',feet:'tsukumoWaraji'};
function gear(parts=Object.keys(slots),actor='hizuki'){
 let s=E.equipmentEmpty();
 for(const slot of parts){s=E.grantEquipment(s,slots[slot]);assert.ok(s,slot);s=E.selectEquipment(s,slot,slots[slot],actor);assert.ok(s,slot);}
 return s;
}
test('four unique wearable parts activate only on one wearer; charm remains freely equippable',()=>{
 let s=gear();assert.equal(E.equippedActor(OPENING_HERO,s).extraAttackChance,.2);
 assert.equal(E.equippedActor(OPENING_HERO,s).criticalChance,.04);
 for(const id of Object.values(slots)){assert.equal(E.gearSellPrice(id),null);assert.equal(E.gearGoodsForRegion('bridge-village').some(x=>x.id===id),false);}
 s=E.selectEquipment(s,'hands',null);s=E.selectEquipment(s,'hands',slots.hands,'shirotae');
 assert.equal(E.equippedActor(OPENING_HERO,s).extraAttackChance,undefined);
 assert.equal(E.equippedActor(OPENING_HERO,s,'shirotae').extraAttackChance,undefined);
 assert.equal(E.equipmentValid(s),true);
});
test('run bonus only while leader wears footwear and uses fast movement',()=>{
 const s=gear(['feet']);assert.equal(E.equipmentRunMultiplier(s,true),1.1);assert.equal(E.equipmentRunMultiplier(s,false),1);
 assert.equal(E.equipmentRunMultiplier(gear(['feet'],'shirotae'),true),1);
 assert.equal(E.equipmentRunMultiplier(E.grantEquipment(E.equipmentEmpty(),slots.feet),true),1);
});
test('armor reward modifier is wearer-specific, rounded once and caps total',()=>{
 const s=gear(['armor']);const factor=E.equipmentHeartMultiplier(s,'hizuki');
 assert.equal(factor,1.05);assert.equal(E.equipmentHeartMultiplier(s,'shirotae'),1);
 assert.equal(battleReward(0,['tengu','tengu'],'win',factor).gain,226);
 assert.equal(battleReward(MAX_HEART-1,'tengu','win',factor).gain,1);
 assert.equal(settleBattleGrowth(0,'tengu','lose',{hp:1,mp:0},factor).reward.gain,0);
 assert.equal(settleShirotaeGrowth(createShirotaeProgress(),'tengu','win',factor).gain,113);
});
test('gauntlet ordinary drop relative increase applies only to living active wearer, never guaranteed',()=>{
 const s=gear(['hands'],'shirotae'),a=E.equipmentRareDropMultiplier(s,['hizuki','shirotae']),b=E.equipmentRareDropMultiplier(s,['hizuki']);
 assert.equal(a,1.15);assert.equal(b,1);
 assert.deepEqual(rollRareEquipment('kodama','win',s,()=>.033,a),['seedCharm']);
 assert.deepEqual(rollRareEquipment('kodama','win',s,()=>.033,b),[]);
 assert.deepEqual(rollRareEquipment('mirrorSpirit','win',s,()=>.999,a),['mirrorCharm']);
});
test('weapon critical rate is four percent instead of standard 2.5',()=>{
 assert.equal(rollBattleCritical(()=>.035,.04),true);assert.equal(rollBattleCritical(()=>.04,.04),false);
 assert.equal(rollBattleCritical(()=>.035),false);
});
const tick=s=>dispatch(s,{type:'tick'},s.phaseAt+10000);
const choose=(s,value,enemyTarget)=>dispatch(s,{type:'action',value,enemyTarget},s.phaseAt+1);
function battle({random=()=>.19,pair=false,wh=false,enemyHP=500,firstEvade=false,full=true}={}){
 const hero=E.equippedActor(OPENING_HERO,gear(full?Object.keys(slots):['weapon']));
 const enemy={...ENEMIES.frog,hp:enemyHP,atk:1,def:0},white=wh?{...OPENING_HERO}:null;
 let n=0;
 return tick(dispatch(start(),{type:'encounter',setup:{hero,enemy,vitals:{hp:hero.hp,mp:hero.mp,items:0},
  rollCritical:()=>false,rollEvasion:()=>firstEvade&&n++===0,rollExtraAttack:random,rollEnemyAction:()=>.9,
  ...(pair?{enemies:[{id:'frog',enemy},{id:'mouse',enemy:{...enemy,hp:500}}]}:{}),
  ...(white?{white,whiteVitals:{hp:white.hp,mp:white.mp}}:{})}},0));
}
test('extra attack is a distinct timed strike, cannot recursively trigger, even after a dodge',()=>{
 let s=choose(battle({firstEvade:true}),'attack');const initial=s.enemy;
 const second=tick(s);assert.equal(second.mode,'attack');assert.equal(second.extraAttack,true);assert.equal(second.acted,false);assert.ok(second.phaseAt>s.phaseAt);
 assert.match(battleCall(second).text,/九十九神/);assert.equal(second.enemy,initial);
 s=tick(second);assert.equal(s.mode,'enemy');assert.ok(s.enemy<initial);assert.equal(s.turn,0);
});
test('chance boundary and incomplete set cause no extra strike',()=>{
 assert.equal(tick(choose(battle({random:()=>.2}),'attack')).mode,'enemy');
 assert.equal(tick(choose(battle({full:false}),'attack')).mode,'enemy');
});
test('first enemy redeemed retargets extra strike, then white gets its queued action',()=>{
 let s=choose(battle({pair:true,wh:true,enemyHP:1}),'attack',0);
 s=choose(s,'paper',1);const second=tick(s);assert.equal(second.mode,'attack');assert.equal(second.activeEnemyIndex,1);assert.equal(second.enemies[0].hp,0);assert.equal(second.extraAttack,true);
 s=tick(second);assert.equal(s.mode,'paper');assert.equal(s.extraAttack,false);assert.ok(s.enemies[1].hp<500);
});
test('no extra attack after last foe or with a spell',()=>{
 assert.equal(tick(choose(battle({enemyHP:1}),'attack')).mode,'win');
 assert.notEqual(tick(choose(battle(),'guard')).extraAttack,true);
});
