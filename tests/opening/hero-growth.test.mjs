import {test} from 'node:test';
import assert from 'node:assert/strict';
import {MAX_HEART,heartToAdvance,heroGrowth,battleReward} from '../../game/hero-growth.mjs';
import {loadSuspend,writeSuspend} from '../../game/suspend.mjs';
import {FIELD_SPAWN} from '../../game/northeast-field.mjs';
import {ENEMIES} from '../../game/opening-encounters.mjs';
import {start,dispatch} from '../../game/runtime/combat-lab/state.mjs';

test('the thresholds increase by six but stat growth is unchanged',()=>{
 assert.deepEqual([1,2,3,4,5].map(heartToAdvance),[26,38,52,68,86]);
 assert.deepEqual(heroGrowth(25),{level:1,next:1,hp:42,mp:15,atk:14,def:9,speed:13,spellPower:10});
 assert.deepEqual(heroGrowth(26),{level:2,next:38,hp:48,mp:17,atk:16,def:11,speed:15,spellPower:12});
 assert.equal(heroGrowth(64).level,3);
 assert.deepEqual(heroGrowth(184),{level:5,next:86,hp:66,mp:23,atk:22,def:15,speed:19,spellPower:18});
 assert.equal(heroGrowth(MAX_HEART).level,99);
 assert.equal(heroGrowth(MAX_HEART).next,null);
});
test('frog plus two field victories is not enough, even with two crabs',()=>{
 for(const enemies of [['frog','mouse','mouse'],['frog','crab','crab']]){
  const heart=enemies.reduce((n,id)=>battleReward(n,id,'win').total,0);
  assert.equal(heroGrowth(heart).level,1);
  assert.equal(battleReward(heart,'mouse','win').promotedTo,2);
 }
 assert.deepEqual(battleReward(20,'mouse','win'),{gain:6,total:26,promotedTo:2});
 assert.equal(battleReward(20,'crab','flee').total,20);
 assert.equal(battleReward(20,'crab','lose').total,20);
 assert.equal(battleReward(MAX_HEART,'crab','win').total,MAX_HEART);
});
test('old saves are accepted and rank-two max vitals depend on the new threshold',()=>{
 const slot={zone:'field',...FIELD_SPAWN,face:[.6,-.8],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:true};
 const disk={data:null,getItem(){return this.data;},setItem(_,value){this.data=value;}};
 const old={...slot,combatVitals:{hp:38,mp:10}};
 assert.equal(writeSuspend(disk,old),true);
 assert.deepEqual(loadSuspend(disk),old);
 const grown={...slot,heart:26,combatVitals:{hp:43,mp:16,items:1}};
 assert.equal(writeSuspend(disk,grown),true);
 assert.deepEqual(loadSuspend(disk),grown);
 for(const heart of [25,-1,MAX_HEART+1])assert.equal(writeSuspend(disk,{...grown,heart}),false);
});
test('the first tutorial remains gentle and ordinary fights now use updated challenge; the approved crab shell adds a defensive turn',()=>{
 function fight(id,hp){
  let s=dispatch(start(),{type:'encounter',atPosition:true,setup:{hero:heroGrowth(0),enemy:ENEMIES[id],vitals:{hp,mp:15}}},0);
  let t=0,attacks=0;
  while(!['win','lose'].includes(s.mode)&&t<50000){
   if(s.mode==='ready'){attacks++;s=dispatch(s,{type:'action',value:'attack'},t);}
   s=dispatch(s,{type:'tick'},t+=250);
  }
  assert.equal(s.mode,'win');return {hp:s.hizuki,attacks};
 }
 assert.deepEqual(fight('frog',42),{hp:39,attacks:2});
 const mouse=fight('mouse',39);
 assert.deepEqual(mouse,{hp:25,attacks:3});
 assert.deepEqual(fight('mouse',mouse.hp),{hp:11,attacks:3});
 assert.deepEqual(fight('crab',39),{hp:23,attacks:4});
});
