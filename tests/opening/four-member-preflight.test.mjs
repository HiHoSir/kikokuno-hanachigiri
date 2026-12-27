import {locations,checkpoint} from '../../tools/party-qa-fixtures.mjs';
import {spawn} from '../../game/world.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {migrateInventory,grantItemTo,transferItem,consumeItem,countItem,carriedTotal,validInventory,canUseItem} from '../../game/inventory.mjs';
import {equipmentEmpty,selectEquipment,equipmentAvailable,equipmentCopy,canEquipGear,equippedActor} from '../../game/equipment.mjs';
import {partyStatusView,partyArtView,partyRecovery,partyRestView} from '../../game/party-exploration-menu.mjs';
import {createPartyTrail} from '../../game/party-trail.mjs';
import {createInteriorPartyTrail,partyCompanionIds} from '../../game/interior-party.mjs';
import {canBoardVessel,VESSELS} from '../../game/sea-vessel-stage.mjs';
import {voyagePose,PIER_LOOK,LAKE_SEAT_SLOTS} from '../../game/lake-voyage.mjs';
import {innerHullClear,INNER_PORTS} from '../../game/inner-sea-route.mjs';
import {windTerrain} from '../../game/wind-field-model.mjs';
import {writeSuspend,loadSuspend} from '../../game/suspend.mjs';
import {roomPlotsFor,roomExteriorPoint,roomTemplateFor} from '../../game/room-entrances.mjs';
import fs from 'node:fs';
import {makePlans} from '../../prototypes/current/dist/lake-interior-3d/plans.mjs';
import * as liveRoom from '../../prototypes/current/dist/lake-interior-3d/live-room.mjs';
import {WHITE_ARTS} from '../../prototypes/combat-lab/dist/state.mjs';

// The fourth ID is a reserved storage slot, not a character name or join flag.
// A synthetic fixture deliberately uses distinct values for all actors.
const ids=['hizuki','shirotae','ainagi','party4'];
const party=ids.map((id,i)=>({id,name:id,heart:i*12,base:{level:i+1,next:12+i,hp:60+i*10,mp:20+i,atk:10+i,def:8+i,speed:12+i,spellPower:16+i},vitals:{hp:10+i,mp:10+i},arts:WHITE_ARTS}));
const empty=()=>migrateInventory({items:0});
const disk=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};};

test('each of four storage slots has an independent eight-item limit, with no shared-bag access in battle',()=>{
 let v=empty();
 // Never create a fourth-member row in an old/empty save until it is needed.
 assert.equal(Object.hasOwn(v.inventory.held,'party4'),false);
 for(const [i,id] of ids.entries()) {
  v=grantItemTo(v,id,'herb',i+1);assert.ok(v,id);
  assert.equal(carriedTotal(v,id),i+1);
 }
 assert.ok(validInventory(v.inventory));
 assert.deepEqual(ids.map(id=>countItem(v,id,'herb')),[1,2,3,4]);
 v=grantItemTo(v,'bag','medicine',9);
 assert.equal(canUseItem({...v,hp:10,mp:1},party[3].base,'medicine','party4',true),false);
 assert.equal(canUseItem({...v,hp:10,mp:1},party[3].base,'medicine','bag',true),false);
 let q=transferItem(v,'bag','party4','medicine');
 assert.equal(countItem(q,'bag','medicine'),8);assert.equal(countItem(q,'party4','medicine'),1);
 q=grantItemTo(q,'party4','herb',3);
 assert.equal(carriedTotal(q,'party4'),8);
 assert.equal(grantItemTo(q,'party4','herb'),null);
 assert.equal(transferItem(q,'bag','party4','medicine'),null);
 const after=consumeItem(q,'party4','medicine');assert.equal(countItem(after,'party4','medicine'),0);
 assert.equal(countItem(after,'hizuki','herb'),1);
 assert.equal(countItem(after,'bag','medicine'),8);
 assert.equal(validInventory({...v.inventory,held:{...v.inventory.held,unknown:{}}}),false);
});
test('fourth slot can wear a shared treasure without duplicating it or receiving another actor’s exclusive weapon',()=>{
 let e=equipmentEmpty();e.bag={trailTabi:1,windPinwheel:1,windCutter:1};
 assert.equal(canEquipGear('party4','windPinwheel'),false);
 assert.equal(canEquipGear('party4','windCutter'),false);
 e=selectEquipment(e,'feet','trailTabi','party4');assert.ok(e);
 assert.equal(equipmentAvailable(e,'trailTabi'),0);
 assert.equal(selectEquipment(e,'feet','trailTabi','hizuki'),null);
 assert.equal(equippedActor(party[3].base,e,'party4').speed,party[3].base.speed+3);
 assert.equal(equippedActor(party[0].base,e,'hizuki').speed,party[0].base.speed);
 assert.deepEqual(equipmentCopy(e),e);
});
for(let n=1;n<=4;n++)test(`shared status, arts, healing and rest use exactly ${n} joined fixture members`,()=>{
 const roster=party.slice(0,n);
 for(const actor of roster){
  assert.equal(partyStatusView(roster,undefined,actor.id).values.heart,String(actor.heart));
  const art=partyArtView(roster,undefined,actor.id).find(a=>a.id==='whiteHeal');
  assert.deepEqual(art.targets,roster.map(p=>p.id));
  for(const target of roster){
   const cast=partyRecovery(roster,undefined,actor.id,'whiteHeal',target.id);
   assert.equal(cast.patches[actor.id].mp,actor.vitals.mp-5);
   assert.equal(cast.patches[target.id].hp,target.vitals.hp+8+Math.floor(actor.base.spellPower*.5));
  }
 }
 assert.deepEqual(Object.keys(partyRestView(roster,undefined,Infinity,Infinity)),roster.map(p=>p.id));
 assert.deepEqual(partyCompanionIds(ids.slice(0,n),ids.slice(1)),ids.slice(1,n));
 const t=createPartyTrail(.92,4);t.reset({x:0,z:0});
 for(let x=.1;x<=5;x+=.1)t.push({x,z:0});
 for(let z=.1;z<=1.2;z+=.1)t.push({x:5,z});
 const points=Array.from({length:n},(_,i)=>t.position(i));
 for(let i=0;i<points.length;i++)for(let j=0;j<i;j++)assert.ok(Math.hypot(points[i].x-points[j].x,points[i].z-points[j].z)>.60);
 const trail=createInteriorPartyTrail();
 const clear=p=>p.x>=0&&p.x<=8&&p.z>=0&&p.z<=8;
 trail.reset({x:4,z:4},Math.PI,n-1,clear);
 assert.ok(Array.from({length:n},(_,i)=>trail.position(i)).every(clear));
 assert.equal(canBoardVessel(VESSELS.inner,n),n<=2);
 assert.equal(canBoardVessel(VESSELS.outer,n),true);
 assert.equal(innerHullClear(INNER_PORTS.wind.berth,p=>windTerrain(p.x,p.z),n),n<=2);
 const passengers=Array.from({length:n-1},(_,i)=>({...PIER_LOOK,x:PIER_LOOK.x-.6-i*.6,y:1.29}));
 const pose=voyagePose(4,false,PIER_LOOK,passengers);
 assert.equal(pose.capacityExceeded,n-1>LAKE_SEAT_SLOTS.length);
 assert.equal(pose.passengers.length,Math.min(n-1,LAKE_SEAT_SLOTS.length));
 assert.ok(pose.passengers.every(p=>p.seated&&Number.isFinite(p.y)));
});

for(const n of [1,2])for(const [zone,p] of locations)test(`actual ${zone} checkpoint roundtrip: ${n} member(s)`,()=>{
 const s=disk(),slot=checkpoint(zone,p,n);
 assert.ok(writeSuspend(s,slot),zone);
 const loaded=loadSuspend(s);
 assert.ok(loaded,zone);assert.equal(loaded.zone,zone);
 assert.equal(loaded.heart,slot.heart);assert.deepEqual(loaded.combatVitals,slot.combatVitals);
 assert.deepEqual(loaded.shirotaeProgress,slot.shirotaeProgress);
 assert.deepEqual(loadSuspend(s),loaded);
});
test('fourth storage row and shared gear survive an existing joined save without changing join flags',()=>{
 const slot=checkpoint('valley',spawn,2),s=disk();
 slot.combatVitals=grantItemTo(slot.combatVitals,'party4','herb',2);
 const e=equipmentEmpty();e.bag.trailTabi=1;slot.equipment=selectEquipment(e,'feet','trailTabi','party4');
 assert.ok(writeSuspend(s,slot));
 const result=loadSuspend(s);assert.equal(result.windFlags,3);
 assert.deepEqual(result.shirotaeProgress,slot.shirotaeProgress);
 assert.equal(countItem(result.combatVitals,'party4','herb'),2);
 assert.deepEqual(result.equipment,slot.equipment);
});

const roomData=JSON.parse(fs.readFileSync(new URL('../../prototypes/current/dist/home-study/plans.json',import.meta.url)));
const plans=makePlans(roomData.fish,roomData);
for(const n of [1,2])for(const zone of ['valley','lake','earth','bridge-village','east-port'])for(const plot of roomPlotsFor(zone))test(`actual ${zone}/${plot.id} room checkpoint roundtrip: ${n} member(s)`,()=>{
 const plan=plans[roomTemplateFor(zone,plot.id)];
 assert.ok(plan,plot.id);
 const [x,z]=plan.spawn;
 const p=roomExteriorPoint(zone,plot.id),s=disk(),slot={...checkpoint(zone,p,n),interior:{id:plot.id,x,z,heading:0.73}};
 assert.ok(writeSuspend(s,slot),plot.id);
 const loaded=loadSuspend(s);assert.ok(loaded,plot.id);
 assert.equal(loaded.zone,zone);
 assert.deepEqual(loaded.interior,slot.interior);
 const session={bridge:{instanceId:plot.id,interior:loaded.interior}};
 assert.deepEqual(liveRoom.roomArrival(plan,session),[x,z]);
 assert.equal(liveRoom.roomArrivalHeading(plan,session,x,z),slot.interior.heading);
 assert.deepEqual(loaded.shirotaeProgress,slot.shirotaeProgress);
 assert.deepEqual(loaded.combatVitals,slot.combatVitals);
});

import {shopTradeView,commitTrade} from '../../game/shop-transactions.mjs';
for(let n=1;n<=4;n++)test(`shop lists only ${n} actual fixture members and buys into the selected person's inventory`,()=>{
 const roster=party.slice(0,n),s={kind:'item',region:'earth',money:500,vitals:empty(),equipment:equipmentEmpty(),party:roster};
 const view=shopTradeView(s);
 assert.deepEqual(view.party.map(p=>p.id),ids.slice(0,n));
 const last=ids[n-1],bought=commitTrade(s,{mode:'buy',id:'herb',quantity:2,location:last});
 assert.equal(bought.changed,true);assert.equal(countItem(bought.vitals,last,'herb'),2);
 assert.equal(bought.money,484);assert.equal(countItem(s.vitals,last,'herb'),0);
 for(const other of ids.filter(id=>id!==last))assert.equal(countItem(bought.vitals,other,'herb'),0);
 for(const other of ids.slice(n))assert.equal(commitTrade(s,{mode:'buy',id:'herb',quantity:1,location:other}).changed,false);
});

test('ordinary arts cannot revive a defeated member or spend a defeated caster’s technique; rest restores four actors',()=>{
 const roster=party.map((p,i)=>({...p,vitals:{...p.vitals,hp:i===0||i===3?0:p.vitals.hp}}));
 assert.deepEqual(partyArtView(roster,undefined,'shirotae').find(a=>a.id==='whiteHeal').targets,['shirotae','ainagi']);
 assert.equal(partyRecovery(roster,undefined,'shirotae','whiteHeal','party4'),null);
 assert.equal(partyRecovery(roster,undefined,'party4','whiteHeal','ainagi'),null);
 assert.deepEqual(partyRestView(roster,undefined,Infinity,Infinity),Object.fromEntries(roster.map(p=>[p.id,{hp:p.base.hp,mp:p.base.mp}])));
});
