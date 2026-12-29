import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../../game/equipment.mjs';
import {start,dispatch} from '../../game/runtime/combat-lab/state.mjs';
import {ENEMIES,OPENING_HERO} from '../../game/opening-encounters.mjs';
import {createFoothillPace} from '../../game/random-foothill.mjs';
const tick=s=>dispatch(s,{type:'tick'},s.phaseAt+10000);
const action=(s,value)=>dispatch(s,{type:'action',value},s.phaseAt+1);
const finish=s=>{for(let i=0;i<20&&!['ready','lose','win'].includes(s.mode);i++)s=tick(s);return s;};
const wear=(id,actor='hizuki')=>E.selectEquipment(E.grantEquipment(E.equipmentEmpty(),id),'charm',id,actor);
const waterArt={kind:'spell',element:'water',name:'水撃',power:1,base:3,cost:0};
const foe={...ENEMIES.frog,hp:300,atk:80,spellPower:12,mp:30};
function battle({hero=OPENING_HERO,hp=hero.hp,mp=0,enemy=foe,white=null,whp=white?.hp,wm=0,pair=false,evade=false,turn=0}={}){
 const setup={hero,enemy,vitals:{hp,mp,items:0},rollCritical:()=>false,rollEvasion:()=>evade,rollEnemyAction:()=>0,...(white?{white,whiteVitals:{hp:whp,mp:wm}}:{}),...(pair?{enemies:[{id:'frog',enemy},{id:'mouse',enemy}]}:{})};
 return {...tick(dispatch(start(),{type:'encounter',setup},0)),turn};
}
test('water mirror restores two tech only to a living wearer hit by water, including the companion, capped at max',()=>{
 const mirror=E.equippedActor(OPENING_HERO,wear('mirrorCharm'));
 const enemy={...foe,actions:[[waterArt,1]]};
 const a=finish(action(battle({hero:mirror,mp:8,enemy}),'guard'));
 assert.equal(a.mp,10);assert.match(a.log,/水鏡の勾玉/);
 assert.ok(a.hizuki<mirror.hp);
 assert.equal(finish(action(battle({hero:mirror,mp:14,enemy}),'guard')).mp,15);
 assert.equal(finish(action(battle({hero:OPENING_HERO,mp:8,enemy}),'guard')).mp,8);
 const neutral={...foe,actions:[[{...waterArt,element:'wind'},1]]};
 assert.equal(finish(action(battle({hero:mirror,mp:8,enemy:neutral}),'guard')).mp,8);
 const white=E.equippedActor(OPENING_HERO,wear('mirrorCharm','shirotae'),'shirotae');
 const b=finish(action(action(battle({white,wm:4,mp:6,enemy,turn:1}),'guard'),'whiteGuard'));
 assert.equal(b.whiteMP,6);assert.equal(b.mp,6);
 const dodgable={...foe,actions:[[{kind:'double',element:'water',name:'水連撃'},1]]};
 assert.equal(finish(action(battle({hero:mirror,mp:5,enemy:dodgable,evade:true}),'attack')).mp,5);
});
test('stone flower prevents exactly one lethal hit each battle, then ordinary defeat rules apply',()=>{
 const hero=E.equippedActor(OPENING_HERO,wear('stoneFlowerCharm'));
 let s=finish(action(battle({hero,hp:1,mp:7}),'guard'));
 assert.equal(s.mode,'ready');assert.equal(s.hizuki,1);assert.equal(s.mp,7);assert.match(s.log,/石花の守り石/);
 s=finish(action(s,'guard'));
 assert.equal(s.mode,'lose');assert.equal(s.hizuki,0);
 const next=finish(action(battle({hero,hp:1}),'guard'));assert.equal(next.mode,'ready');assert.equal(next.hizuki,1);
 assert.equal(finish(action(battle({hero,hp:1,pair:true}),'guard')).mode,'lose');
 const white=E.equippedActor(OPENING_HERO,wear('stoneFlowerCharm','shirotae'),'shirotae');
 const b=finish(action(action(battle({white,whp:1,hp:42,turn:1}),'guard'),'whiteGuard'));
 assert.equal(b.white,1);assert.equal(b.mode,'ready');
});
test('wind ward reduces ordinary distance consumption only when an active member wears it',()=>{
 const own=E.grantEquipment(E.equipmentEmpty(),'bellCharm'),h=wear('bellCharm'),w=wear('bellCharm','shirotae');
 assert.equal(E.encounterPaceMultiplier(own,['hizuki']),1);
 assert.equal(E.encounterPaceMultiplier(h,['hizuki']),.7);
 assert.equal(E.encounterPaceMultiplier(w,['hizuki']),1);
 assert.equal(E.encounterPaceMultiplier(w,['hizuki','shirotae']),.7);
 const normal=createFoothillPace(()=>0,10,10),ward=createFoothillPace(()=>0,10,10);
 assert.equal(normal.step(10),true);assert.equal(ward.step(10*E.encounterPaceMultiplier(h,['hizuki'])),false);
 assert.equal(ward.step(5*.7),true);
});
test('equipment comparison exposes the selected special power, including ordinary elemental drops',async()=>{
 const {equipmentPageView}=await import('../../game/equipment-menu.mjs');
 const party=[{id:'hizuki',name:'緋月',base:OPENING_HERO}];
 for(const id of ['mirrorCharm','stoneFlowerCharm','bellCharm','featherCharm','galeClaw']){
  const state=E.grantEquipment(E.equipmentEmpty(),id);
  const view=equipmentPageView(state,party,{actor:'hizuki',slot:'charm',id});
  const item=E.GEAR_GOODS.find(x=>x.id===id);
  assert.equal(view.selectedEffect,item.description,id);
 }
 const ordinary=E.gearPurchase(300,E.equipmentEmpty(),'katana').equipment;
 assert.equal(equipmentPageView(ordinary,party,{actor:'hizuki',slot:'weapon',id:'katana'}).selectedEffect,null);
});
