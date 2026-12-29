import test from 'node:test';
import assert from 'node:assert/strict';
import {rollRareEquipment,settleRareEquipment} from '../../game/rare-equipment-drops.mjs';
import {equipmentEmpty,gearGoodsForRegion,equippedHero,selectEquipment} from '../../game/equipment.mjs';
test('only eligible defeated enemies have low probability unique gear; no reward on defeat or escape',()=>{
 const start=equipmentEmpty(),ids=['crab','kodama','weasel','kite','frog','crab'];
 assert.deepEqual(rollRareEquipment(ids,'lose',start,()=>0),[]);
 assert.deepEqual(rollRareEquipment(ids,'flee',start,()=>0),[]);
 assert.deepEqual(rollRareEquipment(ids,'win',start,()=>.1),[]);
 const rolled=rollRareEquipment(ids,'win',start,()=>0);
 assert.deepEqual(rolled,['shellCharm','seedCharm','galeClaw','featherCharm']);
 const after=settleRareEquipment(start,rolled,'win');
 assert.ok(rolled.every(x=>after.bag[x]===1));
 assert.deepEqual(rollRareEquipment(ids,'win',after,()=>0),[]);
 assert.deepEqual(settleRareEquipment(after,rolled,'win'),after);
 assert.deepEqual(settleRareEquipment(start,rolled,'lose'),start);
 assert.ok(rolled.every(id=>!gearGoodsForRegion('bridge-village').some(g=>g.id===id)));
 const equipped=selectEquipment(after,'charm','featherCharm');
 assert.equal(equippedHero(0,equipped).elementDefense.wind,80);
});

test('ordinary enemy prizes are rare, rare-site discoveries have unique guaranteed prizes, and duplicates never stack',async()=>{
 const {RARE_EQUIPMENT}=await import('../../game/rare-equipment-drops.mjs');
 const {GEAR_GOODS,equipmentValid,equipmentCopy,canEquipGear,equippedActor,gearSellPrice}=await import('../../game/equipment.mjs');
 const {RARE_ENCOUNTERS}=await import('../../game/encounter-habitats.mjs');
 const {ENEMIES}=await import('../../game/opening-encounters.mjs');
 const ordinary={mouse:['bambooKnot',.035],susuki:['susukiLegWrap',.03],kawahime:['waterTabi',.025],moguri:['clayGauntlet',.03],windWoman:['windSilkBrace',.03]};
 const rare={mirrorSpirit:'mirrorCharm',stonePrincess:'stoneFlowerCharm',bell:'bellCharm'};
 const start=equipmentEmpty();
 for(const [enemy,[id,p]] of Object.entries(ordinary)){
  assert.deepEqual(rollRareEquipment(enemy,'win',start,()=>p-1e-8),[id],enemy);
  assert.deepEqual(rollRareEquipment(enemy,'win',start,()=>p),[],enemy);
  let n=0;assert.deepEqual(rollRareEquipment([enemy,enemy],'win',start,()=>n++===0?1:0),[id],enemy);
 }
 assert.deepEqual(RARE_ENCOUNTERS.map(r=>r.enemy).sort(),Object.keys(rare).sort());
 for(const [enemy,id] of Object.entries(rare)){
  assert.deepEqual(rollRareEquipment(enemy,'win',start,()=>.999999),[id],enemy);
  assert.deepEqual(rollRareEquipment(enemy,'flee',start,()=>0),[],enemy);
  assert.deepEqual(rollRareEquipment(enemy,'lose',start,()=>0),[],enemy);
 }
 for(const [enemy,r] of Object.entries(RARE_EQUIPMENT)){
  assert.ok(ENEMIES[enemy]&&!ENEMIES[enemy].boss,enemy);
  const item=GEAR_GOODS.find(g=>g.id===r.id);
  assert.ok(item&&item.price===null&&item.bonus>=0&&!(item.speedBonus<0),r.id);
  assert.equal(gearSellPrice(r.id),null,r.id);
  for(const region of ['lake','earth','bridge-village'])assert.ok(!gearGoodsForRegion(region).some(g=>g.id===r.id),r.id);
  const acquired=settleRareEquipment(start,[r.id,r.id],'win');
  assert.ok(equipmentValid(acquired),r.id);
  assert.equal(equipmentCopy(JSON.parse(JSON.stringify(acquired))).bag[r.id],1,r.id);
  assert.deepEqual(rollRareEquipment(enemy,'win',acquired,()=>0),[],enemy);
  assert.deepEqual(settleRareEquipment(acquired,[r.id],'win'),acquired,r.id);
 }
 const owned=settleRareEquipment(start,['waterTabi','windSilkBrace','mirrorCharm','stoneFlowerCharm','bellCharm'],'win');
 const base={hp:40,mp:15,atk:20,def:10,speed:12};
 const worn=selectEquipment(selectEquipment(owned,'feet','waterTabi'),'charm','mirrorCharm');
 const effective=equippedActor(base,worn);
 assert.equal(effective.speed,15);
 assert.equal(effective.elementDefense.water,60);
 assert.ok(!canEquipGear('hizuki','windSilkBrace'));
 assert.ok(canEquipGear('shirotae','windSilkBrace'));
 const white=equippedActor(base,selectEquipment(owned,'hands','windSilkBrace','shirotae'),'shirotae');
 assert.equal(white.def,16);
 assert.equal(white.elementDefense.wind,85);
 assert.deepEqual(rollRareEquipment(['tengu','guardian','mizuchi','frog'],'win',start,()=>0),[]);
});
