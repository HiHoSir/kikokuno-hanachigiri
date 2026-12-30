import test from 'node:test';import assert from 'node:assert/strict';
import * as Events from '../../game/opening-encounters.mjs';
import * as Equipment from '../../game/equipment.mjs';
import {MOON_SHELLS,moonShellCount,TIDE_BELL_ID} from '../../game/moon-shells.mjs';
import {checkpoint} from '../../tools/party-qa-fixtures.mjs';
import {writeSuspend,loadSuspend} from '../../game/suspend.mjs';
const shells=Object.keys(MOON_SHELLS).slice(0,3);
test('kyubi reunion and cumulative reward identities must survive ordinary save validation',()=>{
 assert.ok(Events.SAVED_ENCOUNTER_IDS.includes('kyubi-shell-reunion'));
 assert.ok(Events.SAVED_ENCOUNTER_IDS.includes('kyubi-shell-reward-1'));
 assert.ok(Events.SAVED_ENCOUNTER_IDS.includes('kyubi-shell-reward-3'));assert.ok(Events.SAVED_ENCOUNTER_IDS.includes(TIDE_BELL_ID));
 const state=checkpoint('tenyo',{x:0,z:10},2);state.handled.push(...shells,'kyubi-shell-reunion','kyubi-shell-reward-1','kyubi-shell-reward-3');
 const bytes={},storage={getItem:k=>bytes[k]??null,setItem:(k,v)=>bytes[k]=v};
 assert.ok(writeSuspend(storage,state));assert.equal(moonShellCount(loadSuspend(storage).handled),3);
});
import {KYUBI_POSITION,KYUBI_REUNION_ID,KYUBI_REWARDS,kyubiAvailable,kyubiConversation,validKyubiProgress} from '../../game/kyubi-shell-event.mjs';
import {settleKyubiRewards} from '../../game/kyubi-shell-rewards.mjs';
import {grantItem,countItem,removeItemQuantity} from '../../game/inventory.mjs';
import {shrineWalkable,shrineAction,shrineMarkers,stepShrine,SHRINE_START,shrineHeight} from '../../game/tenyo-sanctum.mjs';
import {buildTenyoSanctum} from '../../game/tenyo-sanctum-scene.mjs';
import * as T from '../../game/assets/three.mjs';
import {saveKey} from '../../game/suspend.mjs';
const empty=()=>({hp:20,mp:5,items:0});
const p={x:0,z:KYUBI_POSITION.z};
test('both prerequisites are mandatory; reunion first, tsundere dialogue, then cumulative conversation',()=>{
 for(const [ids,joined] of [[[],false],[shells,false],[[],true]]){
  assert.equal(kyubiAvailable(ids,joined),false);assert.equal(kyubiConversation(ids,joined),null);
  const e=Equipment.equipmentEmpty(),v=empty(),r=settleKyubiRewards(ids,joined,v,e);
  assert.equal(r.handled,ids);assert.equal(r.vitals,v);assert.equal(r.equipment,e);assert.equal(r.notices.length,0);
 }
 const beat=kyubiConversation([shells[0]],true);assert.equal(beat.first,true);const words=beat.pages.map(p=>p[1]).join(' ');
 assert.match(words,/久しいな/);assert.match(words,/子供/);assert.match(words,/好奇心/);
 assert.equal(kyubiConversation([shells[0],KYUBI_REUNION_ID],true).first,false);
});
test('cumulative rewards are exactly once; shell count unchanged; a full item stack does not block permanent rewards',()=>{
 const e=Equipment.equipmentEmpty(),v=empty();
 const first=settleKyubiRewards([shells[0]],true,v,e);assert.ok(first.handled.includes(KYUBI_REUNION_ID));assert.equal(countItem(first.vitals,'bag','spiritWater'),0);assert.ok(first.handled.includes(TIDE_BELL_ID));assert.equal(moonShellCount(first.handled),1);
 assert.equal(first.equipment.bag.moonShellNetsuke,undefined);
 const second=settleKyubiRewards([...first.handled,...shells.slice(1)],true,first.vitals,first.equipment);
 assert.equal(countItem(second.vitals,'bag','spiritWater'),0);assert.equal(second.equipment.bag.moonShellNetsuke,1);assert.equal(moonShellCount(second.handled),3);
 const third=settleKyubiRewards(second.handled,true,second.vitals,second.equipment);assert.deepEqual(third.handled,second.handled);assert.deepEqual(third.vitals,second.vitals);assert.deepEqual(third.equipment,second.equipment);
 const full=settleKyubiRewards(shells,true,grantItem(v,'spiritWater',99),e);
 assert.ok(full.handled.includes(KYUBI_REWARDS[0].id));assert.ok(full.handled.includes(KYUBI_REWARDS[1].id));assert.equal(countItem(full.vitals,'bag','spiritWater'),99);
 const retry=settleKyubiRewards(full.handled,true,removeItemQuantity(full.vitals,'bag','spiritWater'),full.equipment);assert.ok(retry.handled.includes(KYUBI_REWARDS[0].id));assert.equal(countItem(retry.vitals,'bag','spiritWater'),98);
 assert.equal(moonShellCount(retry.handled),3);assert.ok(validKyubiProgress(retry.handled,true));assert.ok(!validKyubiProgress([KYUBI_REUNION_ID],true));assert.ok(!validKyubiProgress([...shells,KYUBI_REWARDS[0].id],true));
 const worn=Equipment.selectEquipment(second.equipment,'charm','moonShellNetsuke');assert.equal(Equipment.equipmentRareDropMultiplier(worn,['hizuki']),1.1);assert.equal(Equipment.equippedActor(Events.OPENING_HERO,worn).speed,Events.OPENING_HERO.speed+2);
 assert.equal(Equipment.gearSellPrice('moonShellNetsuke'),null);
});
test('active only marker and interaction; central passage is unblocked and dry approach reachable',()=>{
 assert.ok(shrineHeight(KYUBI_POSITION.x,KYUBI_POSITION.z)>.25);
 assert.equal(shrineAction(p,[1,0],false,false),null);assert.ok(!shrineMarkers(p,false,false).includes('kyubi'));
 assert.equal(shrineAction(p,[1,0],false,true)?.id,'tenyo-kyubi');assert.ok(shrineMarkers(p,false,true).includes('kyubi'));
 assert.equal(shrineWalkable(KYUBI_POSITION.x,KYUBI_POSITION.z,.16,false,false),true);assert.equal(shrineWalkable(KYUBI_POSITION.x,KYUBI_POSITION.z,.16,false,true),false);
 const center={...SHRINE_START},d=p.z-center.z;assert.ok(stepShrine(center,0,1,d,null,false)>d-.01);assert.ok(shrineWalkable(center.x,center.z,.16,false,true));
});
test('real shrine stage preserves the central route and has no hidden fox collider',()=>{
 for(const soft of [true,false]){
  const scene=new T.Scene(),stage=buildTenyoSanctum(scene,soft,true);stage.setShirotaeActive(false);
  const pos=KYUBI_POSITION;
  assert.ok(!stage.kyubiPresent());assert.equal(stage.obstacles.blocks(0,pos.z,pos.x,pos.z,.16),false);
  stage.setKyubiActive(true);
  if(stage.kyubi.isReady())assert.ok(stage.obstacles.blocks(0,pos.z,pos.x,pos.z,.16));
  const hero={...SHRINE_START},d=pos.z-hero.z;assert.ok(stepShrine(hero,0,1,d,stage.obstacles,false)>d-.01);assert.equal(shrineAction(hero,[1,0],false,true)?.id,'tenyo-kyubi');
  assert.ok(stepShrine(hero,0,-1,d,stage.obstacles,false)>d-.01);
  stage.setKyubiActive(false);assert.ok(!stage.kyubiPresent());assert.equal(stage.obstacles.blocks(0,pos.z,pos.x,pos.z,.16),false);
 }
});
test('legacy resume that used fox position is gently recovered only when fox is newly present',()=>{
 const state=checkpoint('tenyo',KYUBI_POSITION,2),bytes={},storage={getItem:k=>bytes[k]??null,setItem:(k,v)=>bytes[k]=v};
 assert.ok(writeSuspend(storage,state));const original=JSON.parse(bytes[saveKey('suspend',1)]);
 original.handled.push(shells[0]);bytes[saveKey('suspend',1)]=JSON.stringify(original);
 const resumed=loadSuspend(storage);assert.ok(resumed);assert.ok(shrineWalkable(resumed.x,resumed.z,.16,false,true));assert.ok(Math.hypot(resumed.x-KYUBI_POSITION.x,resumed.z-KYUBI_POSITION.z)<.9);assert.equal(moonShellCount(resumed.handled),1);
});
import {rollRareEquipment,settleRareEquipment} from '../../game/rare-equipment-drops.mjs';
test('moon shell charm increases the actual ordinary victory reward roll; strongest hand/charm multiplier wins, no stacking',()=>{
 let e=Equipment.grantEquipment(Equipment.equipmentEmpty(),'moonShellNetsuke');e=Equipment.selectEquipment(e,'charm','moonShellNetsuke');
 const roll=()=>.043;assert.deepEqual(rollRareEquipment('crab','win',e,roll,1),[]);
 assert.deepEqual(rollRareEquipment('crab','win',e,roll,Equipment.equipmentRareDropMultiplier(e,['hizuki'])),['shellCharm']);
 assert.equal(settleRareEquipment(e,['shellCharm'],'win').bag.shellCharm,1);
 e=Equipment.grantEquipment(e,'tsukumoGauntlet');e=Equipment.selectEquipment(e,'hands','tsukumoGauntlet');
 assert.equal(Equipment.equipmentRareDropMultiplier(e,['hizuki']),1.15);
 assert.deepEqual(rollRareEquipment('crab','lose',e,roll,1.15),[]);
});
