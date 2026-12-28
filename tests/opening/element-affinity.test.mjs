import test from 'node:test';
import assert from 'node:assert/strict';
import * as A from '../../game/element-affinity.mjs';
import * as E from '../../game/equipment.mjs';
import {ENEMIES,OPENING_HERO} from '../../game/opening-encounters.mjs';
import {start,dispatch,WHITE_ARTS} from '../../game/runtime/combat-lab/state.mjs';
import {shirotaeGrowth} from '../../game/shirotae-growth.mjs';
import {rubySegments} from '../../game/furigana.mjs';
import {shopTradeView,commitTrade,equipTrade} from '../../game/shop-transactions.mjs';
import {equipmentPageView} from '../../game/equipment-menu.mjs';
const edges={water:['fire','earth'],earth:['wind','thunder'],wind:['fire'],wood:['earth'],fire:['wood','ice'],ice:['water'],thunder:['water'],light:[]};
test('approved matrix is complete, symmetric in inverse advantage, and equally weighted',()=>{
 for(const [a,targets] of Object.entries(edges)){
  let sum=0;
  for(const b of Object.keys(edges)){
   const expected=targets.includes(b)?130:a===b||edges[b].includes(a)?70:100;
   assert.equal(A.affinityPercent(a,b),expected,a+'→'+b);sum+=expected;
  }
  assert.equal(sum,770,a);
  assert.equal(A.affinityPercent(a,undefined),100);
 }
 assert.equal(A.affinityPercent(undefined,'wind'),100);
 assert.equal(A.affinityPercent('light','earth',true),130);
 assert.equal(A.affinityPercent('earth','light',true),100);
 assert.equal(A.elementalDamage(14,'earth','wind'),18);
 assert.equal(A.elementalDamage(32,'wind','wind'),22);
 assert.equal(A.elementalDamage(1,'wind','wind'),1);
});
const actor={...OPENING_HERO,level:10,atk:32,spellPower:28,hp:96,mp:33},white={...shirotaeGrowth(148),level:10};
const tick=s=>dispatch(s,{type:'tick'},s.phaseAt+10000);
const impact=(s,ms)=>dispatch(s,{type:'tick'},s.phaseAt+ms);
import {slashHitAt} from '../../game/runtime/combat-lab/slash-timing.mjs';
const action=(s,value,enemyTarget)=>dispatch(s,{type:'action',value,enemyTarget},s.phaseAt+1);
function encounter(hero,enemy=ENEMIES.tengu,party=false,extra={}){
 const setup={hero,enemy,vitals:{hp:hero.hp,mp:hero.mp,items:0},rollCritical:()=>false,rollEvasion:()=>false,rollEnemyAction:()=>1,...(party?{white,whiteVitals:{hp:white.hp,mp:white.mp}}:{}),...extra};
 return tick(dispatch(start(),{type:'encounter',setup},0));
}
const earthGear=()=>E.selectEquipment(E.gearPurchase(300,E.equipmentEmpty(),'earthBlade').equipment,'weapon','earthBlade');
const bridgeGear=()=>E.selectEquipment(E.gearPurchase(300,E.equipmentEmpty(),'windCutter').equipment,'weapon','windCutter');
test('three bosses retain base stats and gain water, earth and wind identities',()=>{
 assert.equal(ENEMIES.mizuchi.element,'water');assert.equal(ENEMIES.guardian.element,'earth');assert.equal(ENEMIES.tengu.element,'wind');
 assert.equal(ENEMIES.mizuchi.hp,48);assert.equal(ENEMIES.guardian.hp,105);assert.equal(ENEMIES.tengu.hp,168);
});
test('earth sword is sold exclusively at earth village, equipped by Hizuki and not by Shirotae',()=>{
 const p=[{id:'hizuki',name:'緋月',base:actor},{id:'shirotae',name:'白妙',base:white}];
 const s={region:'earth',kind:'gear',money:300,equipment:E.equipmentEmpty(),party:p};
 const g=shopTradeView(s).goods.find(x=>x.id==='earthBlade');
 assert.equal(g.bonus,8);assert.equal(g.price,56);assert.match(g.description,/大地属性/);assert.equal(g.limits.hizuki,1);assert.equal(g.limits.shirotae,0);
 for(const region of ['lake','bridge-village','east-port'])assert.ok(!E.gearGoodsForRegion(region).some(g=>g.id==='earthBlade'));
 const bought=commitTrade(s,{mode:'buy',id:g.id,location:'hizuki'});assert.equal(bought.changed,true);
 const equipped=equipTrade(bought,'hizuki',g.id);assert.equal(equipped.changed,true);assert.ok(E.equipmentValid(equipped.equipment));
 assert.equal(E.equippedActor(actor,equipped.equipment).weaponElement,'earth');
 assert.equal(E.equippedActor(actor,bridgeGear()).weaponElement,undefined);
 assert.equal(E.equippedActor(actor,E.selectEquipment(equipped.equipment,'weapon',null)).weaponElement,undefined);
 const view=equipmentPageView(equipped.equipment,p,{actor:'hizuki',slot:'weapon'});assert.match(view.selected.description,/大地属性/);
 for(const line of [g.name,g.description,'弱点を突いた。','効きにくい。'])assert.ok(!rubySegments(line).some(([x,r])=>/\p{Script=Han}/u.test(x)&&!r),line);
});
test('earth sword beats the stronger ordinary sword slightly against Tengu but loses against neutral foes',()=>{
 const earth=E.equippedActor(actor,earthGear()),wind=E.equippedActor(actor,bridgeGear());
 assert.ok(earth.atk<wind.atk);
 const dealt=(hero,enemy)=>{const hit=impact(action(encounter(hero,enemy),'attack'),slashHitAt);return {amount:enemy.hp-hit.enemy,log:hit.log};};
 const a=dealt(earth,ENEMIES.tengu),b=dealt(wind,ENEMIES.tengu);
 assert.equal(a.amount,18);assert.equal(b.amount,17);assert.match(a.log,/弱点/);
 const neutral={...ENEMIES.tengu,element:undefined};assert.ok(dealt(earth,neutral).amount<dealt(wind,neutral).amount);
 const guard={...encounter(earth),enemyGuard:true,enemyGuardFactor:.55};assert.equal(ENEMIES.tengu.hp-tick(action(guard,'attack')).enemy,10);
});
test('Shirotae wind spell is resisted by Tengu, costs the same MP, and neutral spells remain unchanged',()=>{
 assert.equal(WHITE_ARTS.spell.element,'wind');
 const hit=(enemy)=>{const s=encounter(actor,enemy,true);return impact(tick(action(action(s,'guard'),'spell')),1660);};
 const wind=hit(ENEMIES.tengu),neutral=hit({...ENEMIES.tengu,element:undefined});
 assert.equal(wind.whiteMP,white.mp-4);assert.equal(neutral.whiteMP,white.mp-4);
 assert.equal(ENEMIES.tengu.hp-wind.enemy,Math.round((ENEMIES.tengu.hp-neutral.enemy)*.7));assert.match(wind.log,/効きにくい/);
});
test('two-enemy target uses its own element rather than the first enemy or the field',()=>{
 const hero=E.equippedActor(actor,earthGear()),e={...ENEMIES.weasel,hp:100,def:21},other={...ENEMIES.gecko,hp:100,def:21};
 const base=encounter(hero,e,false,{enemies:[{id:'wind',enemy:e},{id:'earth',enemy:other}]});
 const hit0=tick(action(base,'attack',0)),hit1=tick(action(base,'attack',1));
 assert.equal(hit0.enemies[0].hp,82);assert.equal(hit0.enemies[1].hp,100);
 assert.equal(hit1.enemies[0].hp,100);assert.equal(hit1.enemies[1].hp,90);
});
test('ally damage has no innate elemental resistance; only explicit defenses apply',()=>{
 assert.equal(A.incomingElementalDamage(30,'wind',undefined,undefined),30);
 assert.equal(A.incomingElementalDamage(30,'wind',{wind:70}),21);
 assert.equal(A.incomingElementalDamage(30,'wind',{}, {wind:70}),21);
 assert.equal(A.incomingElementalDamage(30,'wind',{wind:70},{wind:70}),15);
 assert.equal(A.incomingElementalDamage(30,'water',{wind:70}),30);
 const e={...ENEMIES.tengu,actions:[[ENEMIES.tengu.actions[1][0],1]]};
 const after=hero=>tick(tick(action(encounter(hero,e,false,{rollEnemyAction:()=>0}),'guard'))).hizuki;
 assert.equal(actor.hp-after(actor),13);
 assert.equal(after({...actor,element:'wind'}),after(actor));
 assert.equal(actor.hp-after({...actor,elementDefense:{wind:70}}),9);
 assert.equal(after({...actor,elementDefense:{earth:70}}),after(actor));
});
