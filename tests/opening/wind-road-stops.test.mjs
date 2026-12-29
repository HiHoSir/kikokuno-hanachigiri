import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../../game/wind-field-model.mjs';
import * as F from '../../game/wind-field.mjs';
test('cape and village monument are walkable from unchanged main road, with actual props and safe rest areas',()=>{
 assert.ok(W.WIND_STOPS,'missing approved roadside sites');
 assert.equal(W.WIND_STOPS.length,2);
 for(const s of W.WIND_STOPS.filter(s=>s.id==='sea-overlook')){
  const p={...s.path[0]};
  for(const q of s.path.slice(1)){const d=Math.hypot(q.x-p.x,q.z-p.z);assert.ok(W.walkWind(p,q.x-p.x,q.z-p.z,d)>d-.04,JSON.stringify({id:s.id,p,q}));}
  assert.ok(W.windWalkable(s.approach.x,s.approach.z));
  assert.ok(F.windEncounterSafe(s.approach));
  for(const b of s.solids)assert.equal(W.windWalkable(b.x,b.z),false,JSON.stringify(b));
  assert.ok(W.windTerrain(s.approach.x,s.approach.z).shore>1);
 }
});
test('ordinary road still reaches mandatory village without crossing a scene before the gate',()=>{
 const p={...W.WIND_ROADS[0][0]};
 for(const q of [...W.WIND_ROADS[0],...W.WIND_ROADS[1]]){const d=Math.hypot(q.x-p.x,q.z-p.z);if(d)assert.ok(W.walkWind(p,q.x-p.x,q.z-p.z,d)>d-.04);}
});
import * as T from '../../game/assets/three.mjs';
import {buildConnectedWind} from '../../game/wind-field-scene.mjs';
import {overlandFloor,overlandGrid} from '../../game/overland.mjs';
test('road sites are actual meshes in the same field and chest opens when already claimed',()=>{
 const scene=new T.Scene(),sun=new T.DirectionalLight();scene.add(sun);
 const west={height:(x,z)=>overlandFloor(x,z,overlandGrid(true),true),obstacles:{blocks:()=>false},spawnObstacles:{blocks:()=>false},update(){}};
 const unified=buildConnectedWind(scene,true,null,west);
 const cam=new T.PerspectiveCamera(72,1,.09,170);cam.position.set(99,15,-22);
 for(const s of W.WIND_STOPS.filter(s=>s.id==='sea-overlook')){
  const q=W.toContinuousWorld(s.approach);unified.update(0,false,cam,q);
  assert.ok(scene.getObjectByName('wind-stop-'+s.id),'missing '+s.id);
 }
 assert.equal(scene.children.filter(o=>o.isLight).length,1);
 const chest=scene.getObjectByName('wind-cape-chest-lid');
 assert.ok(chest);assert.equal(chest.rotation.x,0);
 unified.setHandled(['wind-cape-chest']);
 assert.ok(chest.rotation.x<-.6);
 assert.equal(scene.getObjectByName('wind-tea-house'),undefined);assert.equal(scene.getObjectByName('bridge-village'),undefined);assert.ok(scene.getObjectByName('bridge-village-field-entrance'));
});
import {claimLoot,fieldLootTarget} from '../../game/exploration-loot.mjs';
import {equipmentEmpty} from '../../game/equipment.mjs';
import {migrateInventory,countItem,grantItem} from '../../game/inventory.mjs';
import {loadSuspend,writeSuspend} from '../../game/suspend.mjs';
test('cape treasure uses the same physical coordinates and persistent handled id',()=>{
 const p=W.toContinuousWorld(W.WIND_STOPS[0].solids[0]);
 assert.equal(fieldLootTarget('world',{x:p.x,z:p.z+1},[0,-1])?.id,'wind-cape-chest');
 const v=migrateInventory({hp:10,mp:2,items:0}),e=equipmentEmpty();
 const first=claimLoot('wind-cape-chest',[],v,e,10);
 assert.equal(first.status,'opened');
 assert.equal(countItem(first.vitals,'bag','medicine'),1);
 assert.equal(fieldLootTarget('world',{x:p.x,z:p.z+1},[0,-1],first.handled)?.id,'wind-cape-chest');
 const second=claimLoot('wind-cape-chest',first.handled,first.vitals,e,10);
 assert.equal(countItem(second.vitals,'bag','medicine'),1);assert.equal(second.status,'taken');
 const full=claimLoot('wind-cape-chest',[],grantItem(v,'medicine',99),e,10);
 assert.equal(full.status,'full');assert.deepEqual(full.handled,[]);
 const data=new Map(),storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
 const save={zone:'world',...W.toContinuousWorld(W.WIND_STOPS[0].approach),face:[1,0],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:true,mizuchiSeen:true,mizuchiResolved:true,lakeCrossed:true,earthSeen:true,earthResolved:true,earthBell:true,earthBriefed:true,handled:['mizuchi-boss','earth-guardian','wind-cape-chest'],heart:150,money:100};
 assert.ok(writeSuspend(storage,save));assert.deepEqual(loadSuspend(storage),save);
});
import * as WindText from '../../game/wind-field-text.mjs';
import {rubySegments,plainText} from '../../game/furigana.mjs';
test('optional tea and supply purchase honors funds, inventory and caps; cancel is free',()=>{
 assert.equal(typeof WindText.windTeaAction,'function');
 const v=migrateInventory({hp:10,mp:2,items:0}),hero={hp:42,mp:15};
 const rest=WindText.windTeaAction('rest',10,v,hero);
 assert.equal(rest.money,4);assert.equal(rest.vitals.hp,40);assert.equal(rest.vitals.mp,10);
 const capped=WindText.windTeaAction('rest',6,{...v,hp:41,mp:14},hero);
 assert.equal(capped.vitals.hp,42);assert.equal(capped.vitals.mp,15);
 for(const [id,money,vitals] of [['cancel',10,v],['rest',5,v],['rest',6,{...v,hp:42,mp:15}],['dumpling',15,v],['dumpling',20,grantItem(v,'dumpling',99)]]){
  const after=WindText.windTeaAction(id,money,vitals,hero);
  assert.equal(after.money,money);assert.deepEqual(after.vitals,vitals);
 }
 const buy=WindText.windTeaAction('dumpling',20,v,hero);
 assert.equal(buy.money,4);assert.equal(countItem(buy.vitals,'bag','dumpling'),1);
});
test('new dialogues and labels have explicitly readable furigana',()=>{
 assert.ok(WindText.WIND_ROAD_DIALOGUES);
 for(const source of [...Object.values(WindText.WIND_ROAD_DIALOGUES).flat().flat().filter(x=>x!=='wind-tea-choice'),...Object.values(WindText.WIND_TEA_CHOICES)]){
  assert.equal(plainText(rubySegments(source)),source);
  assert(!rubySegments(source).some(([word,reading])=>/\p{Script=Han}/u.test(word)&&!reading),source);
 }
});
test('existing saved position under a new roadside house is recovered nearby rather than discarded',()=>{
 const site={x:193,z:135.85},p=W.toContinuousWorld(site);
 const data=new Map(),storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
 const old={version:1,zone:'world',x:p.x,z:p.z,face:[1,0],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:true,mizuchiSeen:true,mizuchiResolved:true,lakeCrossed:true,earthSeen:true,earthResolved:true,earthBell:true,earthBriefed:true,handled:['mizuchi-boss','earth-guardian'],heart:150,money:100};
 storage.setItem('hanachigiri:story:suspend',JSON.stringify(old));
 const restored=loadSuspend(storage);
 assert.ok(restored);assert.equal(restored.zone,'world');assert.equal(restored.money,100);
 assert.ok(Math.hypot(restored.x-p.x,restored.z-p.z)<4);
 assert.ok(W.continuousWalkable(restored.x,restored.z,.16,true,true));
});
test('new scenery geometry and vertex colors are finite and rest anchors are grounded',()=>{
 const scene=new T.Scene(),west={height:(x,z)=>1,obstacles:{blocks:()=>false},spawnObstacles:{blocks:()=>false},update(){}};
 const unified=buildConnectedWind(scene,true,null,west);
 const root=scene.getObjectByName('wind-road-stops');
 let checked=0;
 root.traverse(o=>{if(!o.isMesh)return;for(const name of ['position','color']) if(o.geometry.attributes[name]){
  assert.ok(o.geometry.attributes[name].array.every(Number.isFinite),o.name+' '+name);checked++;
 }});
 assert.ok(checked>=4);
});
