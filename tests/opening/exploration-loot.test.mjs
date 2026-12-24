import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../../game/inventory.mjs';
import {OPENING_HERO,ENEMIES} from '../../game/opening-encounters.mjs';
import {openingVitals,commandChoice,commandEnabled} from '../../game/field-commands.mjs';
import {start,dispatch} from '../../prototypes/combat-lab/dist/state.mjs';
import {jumpBattleTiming as timing} from '../../game/field-jump-attack.mjs';
import {fieldRecovery} from '../../game/field-recovery.mjs';
import {equipmentEmpty,grantEquipment,selectEquipment,equippedHero} from '../../game/equipment.mjs';
import {claimLoot,LOOT,roomLootTarget} from '../../game/exploration-loot.mjs';
import {writeSuspend,loadSuspend} from '../../game/suspend.mjs';
const ready=v=>dispatch(dispatch(start(),{type:'encounter',setup:{hero:OPENING_HERO,enemy:ENEMIES.frog,vitals:v,timing,rollEvasion:()=>false}},0),{type:'tick'},timing.enter.length);
const tick=(s,t)=>dispatch(s,{type:'tick'},s.phaseAt+t);
test('legacy dumplings become held items, new rewards enter the shared bag, transfer uses eight individual slots',()=>{
 let v=C.migrateInventory({hp:20,mp:10,items:2});
 assert.equal(C.countItem(v,'hizuki','dumpling'),2);
 assert.equal(C.countItem(v,'bag','dumpling'),0);
 v=C.grantItem(v,'herb',9);
 assert.equal(C.countItem(v,'bag','herb'),9);assert.equal(C.countItem(v,'hizuki','herb'),0);
 for(let i=0;i<6;i++)v=C.transferItem(v,'bag','hizuki','herb');
 assert.equal(C.countItem(v,'hizuki','herb'),6);assert.equal(C.transferItem(v,'bag','hizuki','herb'),null);
 v=C.transferItem(v,'hizuki','bag','herb');
 assert.equal(C.countItem(v,'bag','herb'),4);
});
test('battle cannot reach the bag, consumption works after carrying and returns the canonical inventory',()=>{
 let v=C.grantItem(openingVitals(OPENING_HERO),'medicine',1);v={...v,hp:10};
 let s=ready(v);assert.equal(commandEnabled(s,'medicine'),false);assert.equal(commandChoice('items','medicine',s),null);
 v=C.transferItem(v,'bag','hizuki','medicine');s=ready(v);
 const event=commandChoice('items','medicine',s).event;s=dispatch(s,event,s.phaseAt+1);s=tick(s,405);
 assert.equal(s.hizuki,42);assert.equal(C.countItem(s,'hizuki','medicine'),0);assert.equal(s.items,2);
 s=tick(s,760);s=tick(s,timing.enemy.length);
 s=dispatch(s,{type:'flee'},s.phaseAt+1);s=tick(s,timing.leave.length);
 assert.equal(C.countItem(s.fieldResult,'hizuki','medicine'),0);
});
test('field recovery may use bag or held, clamps recovery and never consumes at full health',()=>{
 let v=C.grantItem(C.grantItem(openingVitals(OPENING_HERO),'herb',1),'spiritWater',1);v={...v,hp:1,mp:0};
 const a=fieldRecovery('herb',OPENING_HERO,v,'bag');assert.equal(a.hp,31);assert.equal(C.countItem(a,'bag','herb'),0);
 const b=fieldRecovery('spiritWater',OPENING_HERO,a,'bag');assert.equal(b.mp,15);assert.equal(C.countItem(b,'bag','spiritWater'),0);
 assert.equal(fieldRecovery('items',OPENING_HERO,{...v,hp:42}),null);
});
test('unique gear and treasure grants are persisted; equipping affects real stats',()=>{
 const v=openingVitals(OPENING_HERO),equipment=equipmentEmpty();
 let r=claimLoot('foothill-stone',[],v,equipment,0);
 assert.equal(r.status,'opened');
 assert.equal(r.equipment.bag.trailTabi,1);
 const e=selectEquipment(r.equipment,'feet','trailTabi');assert.equal(equippedHero(0,e).speed,16);
 assert.equal(claimLoot('foothill-stone',r.handled,r.vitals,r.equipment,r.money).status,'taken');
 const b={zone:'valley',x:-4.08,z:17.14,face:[0,1],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:false,combatVitals:r.vitals,equipment:e,handled:r.handled};
 const d=new Map(),store={getItem:k=>d.get(k)??null,setItem:(k,v)=>d.set(k,v)};
 assert.equal(writeSuspend(store,b),true);assert.deepEqual(loadSuspend(store).equipment,e);assert.deepEqual(loadSuspend(store).combatVitals.inventory,r.vitals.inventory);
});
test('room rewards attach to existing reachable furniture and include a pot and chest',async()=>{
 const {makePlans}=await import('../../prototypes/current/dist/lake-interior-3d/plans.mjs');
 const {readFileSync}=await import('node:fs');
 const homes=JSON.parse(readFileSync(new URL('../../prototypes/current/dist/home-study/plans.json',import.meta.url)));
 const plans=makePlans(homes.fish,homes);
 for(const [id,l] of Object.entries(LOOT).filter(([,l])=>l.room)){
  const plan=plans[l.room];assert.ok(plan,id);const prop=plan.props.find(p=>p[0]===l.prop);assert.ok(prop,id);
  const [,,z,w,d]=prop;
  let found=false;for(let x=prop[1]-35;x<prop[1]+w+35;x+=5)for(let y=z-35;y<z+d+35;y+=5){
   if(plan.clear(x,y)&&plan.path(...plan.spawn,x,y).length&&roomLootTarget(plan,{x,z:y},undefined,l.zone)?.lootId===id)found=true;
  }
  assert.ok(found,id);
 }
 assert.ok(Object.values(LOOT).some(l=>l.prop==='storageJar'));assert.ok(Object.values(LOOT).some(l=>l.prop==='plainChest'));
});
test('the shareable bag can transfer to each future companion independently and full bag leaves a reward unopened',()=>{
 let v=C.grantItem(openingVitals(OPENING_HERO),'herb',99),e=equipmentEmpty();
 v=C.transferItem(v,'bag','shirotae','herb');v=C.transferItem(v,'bag','ainagi','herb');
 assert.equal(C.countItem(v,'shirotae','herb'),1);assert.equal(C.countItem(v,'ainagi','herb'),1);assert.equal(C.countItem(v,'hizuki','herb'),0);
 assert.equal(claimLoot('farm-chest',[],v,e,0).status,'opened');
 const full=C.grantItem(v,'herb',2),r=claimLoot('farm-chest',[],full,e,0);
 assert.equal(r.status,'full');assert.deepEqual(r.handled,[]);
});
test('guard charm is a carried consumable with a bounded three-turn defense',()=>{
 let v=C.transferItem(C.grantItem(openingVitals(OPENING_HERO),'guardCharm'),'bag','hizuki','guardCharm');
 let s=ready(v),c=commandChoice('items','guardCharm',s);
 s=dispatch(s,c.event,s.phaseAt+1);s=tick(s,405);
 assert.equal(s.guardTurns,3);assert.equal(C.countItem(s,'hizuki','guardCharm'),0);
 s=tick(s,760);s=tick(s,timing.enemy.length);
 assert.equal(s.guardTurns,2);assert.equal(commandEnabled(s,'guardCharm'),false);
});
test('tea shop deposits purchases in the bag without making them battle-accessible',async()=>{
 const {buyShopItem,shopItems}=await import('../../game/lake-economy.mjs');
 const v=openingVitals(OPENING_HERO),b=buyShopItem(99,v,'spiritWater','lake');
 assert.equal(b.money,71);assert.equal(C.countItem(b.vitals,'bag','spiritWater'),1);assert.equal(C.countItem(b.vitals,'hizuki','spiritWater'),0);
 assert.ok(!shopItems(v,'lake').some(i=>i.id==='medicine'));assert.ok(shopItems(v,'earth').some(i=>i.id==='medicine'));
});
