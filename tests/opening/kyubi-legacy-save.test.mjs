import {test} from 'node:test';
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {readFileSync,writeFileSync} from 'node:fs';
import {loadSuspend,writeSuspend,saveKey,listSaveSlots} from '../../game/suspend.mjs';
import {MOON_SHELLS,moonShellCount} from '../../game/moon-shells.mjs';
import {fieldLootTarget,claimLoot} from '../../game/exploration-loot.mjs';
import {kyubiAvailable,kyubiConversation,KYUBI_POSITION,KYUBI_REUNION_ID,KYUBI_REWARDS} from '../../game/kyubi-shell-event.mjs';
import {settleKyubiRewards} from '../../game/kyubi-shell-rewards.mjs';
import {mountMoonShellGlints} from '../../game/moon-shell-glint.mjs';
import {countItem} from '../../game/inventory.mjs';
import * as T from '../../game/assets/three.mjs';
const legacy=process.env.HANACHIGIRI_LEGACY_ARTIFACT;
const old=async name=>import(pathToFileURL(resolve(legacy,'game',name)).href);
const storage=()=>{const bytes={};return {bytes,getItem:k=>bytes[k]??null,setItem:(k,v)=>{bytes[k]=String(v);},removeItem:k=>delete bytes[k]};};
const verifyLegacy=async(joined,count,slot=1)=>{
 const fixture=new URL('../fixtures/kyubi-c8ea-save-'+count+'.json',import.meta.url);
 const s=storage();let original,oldBytes;
 let createWhiteProgress=()=>({heart:0,hp:36,mp:24});
 if(legacy){
 const [save,loot,oldShells,gear,hero,white]=await Promise.all(['suspend.mjs','exploration-loot.mjs','moon-shells.mjs','equipment.mjs','hero-growth.mjs','shirotae-growth.mjs'].map(old));
 assert.equal(save.saveKey('suspend',slot),saveKey('suspend',slot));
 const ids=Object.keys(oldShells.MOON_SHELLS);assert.deepEqual(ids,Object.keys(MOON_SHELLS).slice(0,ids.length));
 let state={zone:'tenyo',x:-.65,z:9.8,face:[-1,0],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:true,mizuchiSeen:true,mizuchiResolved:true,lakeCrossed:true,earthSeen:true,earthResolved:true,earthBell:true,earthBriefed:true,handled:['mizuchi-boss','earth-guardian'],heart:150,money:91,combatVitals:{hp:hero.heroGrowth(150).hp-2,mp:10,items:0},equipment:gear.equipmentEmpty(),windFlags:joined?3:1,...(joined?{shirotaeProgress:{...white.createShirotaeProgress(),hp:12,mp:7}}:{})};
 for(const id of ids.slice(0,count)){
  const p=oldShells.MOON_SHELLS[id];
  assert.equal(loot.fieldLootTarget(p.zone,p,[0,1],state.handled)?.id,id);
  const r=loot.claimLoot(id,state.handled,state.combatVitals,state.equipment,state.money);assert.equal(r.status,'opened');state={...state,handled:r.handled,combatVitals:r.vitals,equipment:r.equipment,money:r.money};
 }
 createWhiteProgress=white.createShirotaeProgress;assert.equal(save.writeSuspend(s,state,false,slot),true,'published old writer must accept fixture');
 original=save.loadSuspend(s,false,slot);assert(original);
 oldBytes=s.bytes[save.saveKey('suspend',slot)];assert(oldBytes);
 if(process.env.HANACHIGIRI_CAPTURE_LEGACY==='1')writeFileSync(fixture,JSON.stringify({source:'c8ea25351b5b8f0de0c48d386d37fa2b3839c52a',writerBlob:'83bb72ad97cf0f173abd990a0b09f143df9c295a',slot,oldBytes,original},null,2)+'\n');
 }else{
 const record=JSON.parse(readFileSync(fixture,'utf8'));assert.equal(record.source,'c8ea25351b5b8f0de0c48d386d37fa2b3839c52a');
 assert.equal(record.slot,slot);original=record.original;oldBytes=record.oldBytes;s.setItem(saveKey('suspend',slot),oldBytes);
 }

 const resumed=loadSuspend(s,false,slot);assert(resumed,'new reader must preserve old save');
 assert.deepEqual(resumed,original);
 assert.equal(s.bytes[saveKey('suspend',slot)],oldBytes,'read cannot rewrite legacy save');
 assert.equal(moonShellCount(resumed.handled),count);
 const scene=new T.Scene(),glints=mountMoonShellGlints(scene,'world',()=>0);
 for(const [id,p] of Object.entries(MOON_SHELLS).filter(([,p])=>p.zone==='world')){
  const obj=glints.root.getObjectByName(id);glints.update(1,p,resumed.handled,true);
  if(resumed.handled.includes(id)){
   assert.equal(obj.visible,false);assert.equal(obj.material.opacity,0);
   assert.notEqual(fieldLootTarget(p.zone,p,[0,1],resumed.handled)?.id,id);
   assert.equal(claimLoot(id,resumed.handled,resumed.combatVitals,resumed.equipment,resumed.money).status,'taken');
  }else{assert(obj.visible);assert.equal(fieldLootTarget(p.zone,p,[0,1],resumed.handled)?.id,id);}
 }
 assert.equal(kyubiAvailable(resumed.handled,joined),joined);
 if(!joined){
  assert.equal(kyubiConversation(resumed.handled,false),null);
  const locked=settleKyubiRewards(resumed.handled,false,resumed.combatVitals,resumed.equipment);
  assert.deepEqual(locked.handled,resumed.handled);assert.equal(locked.notices.length,0);
  assert(writeSuspend(s,{...resumed,windFlags:3,shirotaeProgress:createWhiteProgress()},false,slot));
 }
 const ready=loadSuspend(s,false,slot);
 assert(kyubiAvailable(ready.handled,true));assert(kyubiConversation(ready.handled,true)?.first);
 const granted=settleKyubiRewards(ready.handled,true,ready.combatVitals,ready.equipment);
 assert(granted.handled.includes(KYUBI_REUNION_ID));assert.equal(moonShellCount(granted.handled),count);
 assert.equal(countItem(granted.vitals,'bag','spiritWater'),countItem(ready.combatVitals,'bag','spiritWater'));
 assert.equal(granted.equipment.bag.moonShellNetsuke??0,count===3?1:0);
 assert.deepEqual(granted.handled.filter(id=>id.startsWith('kyubi-shell-reward-')),KYUBI_REWARDS.filter(r=>r.threshold<=count).map(r=>r.id));
 assert(writeSuspend(s,{...ready,handled:granted.handled,combatVitals:granted.vitals,equipment:granted.equipment},false,slot));
 const again=loadSuspend(s,false,slot);assert(again);
 assert.equal(moonShellCount(again.handled),count);assert(!kyubiConversation(again.handled,true).first);
 const duplicate=settleKyubiRewards(again.handled,true,again.combatVitals,again.equipment);
 assert.deepEqual(duplicate.handled,again.handled);assert.deepEqual(duplicate.vitals,again.combatVitals);assert.deepEqual(duplicate.equipment,again.equipment);
 console.log('legacy old writer → new reader', {slot,joinedBeforeUpdate:joined,shells:count,rewardFlags:duplicate.handled.filter(id=>id.startsWith('kyubi-shell')),glints:'claimed hidden',duplicateReward:false});
};
test('published c8ea pre-join one shell survives update and releases introduction and first reward after joining',()=>verifyLegacy(false,1,1));
test('published c8ea joined three shells survive update and unlock introduction and both rewards once',()=>verifyLegacy(true,3,2));
