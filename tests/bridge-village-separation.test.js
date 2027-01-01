import test from 'node:test';
import assert from 'node:assert/strict';
import * as model from '../game/wind-field-model.mjs?v=shoreLanding1';
import {walkingRoutes,walkingTransition} from '../game/map-transitions.mjs?v=shoreLanding1';
import {roomPlotsFor,roomExteriorPoint} from '../game/room-entrances.mjs?v=bridgeVillageSeparate1';
import {innCheckpoint} from '../game/inn-checkpoint.mjs?v=bridgeVillageSeparate1';
import {BRIDGE_VILLAGE,BRIDGE_VILLAGE_PEOPLE} from '../game/wind-village-layout.mjs?v=bridgeVillageSeparate1';
import {WIND_STOPS,WIND_STOP_MARKERS} from '../game/wind-road-stops.mjs?v=bridgeVillageSeparate1';
const progress={lakeCrossed:true,earthResolved:true,windStoryFlags:0};
test('village is required; the bridgehead is a compact actual field settlement',()=>{
 assert.equal(BRIDGE_VILLAGE.name,'橋守の村');
 assert.ok(model.windWalkable(186,131,.16));
 assert.ok(model.windWalkable(189,112,.16));
 assert.ok(model.windWalkable(model.VILLAGE_GATES.southReturn.x,model.VILLAGE_GATES.southReturn.z,.16));
 assert.ok(model.windWalkable(model.VILLAGE_GATES.northReturn.x,model.VILLAGE_GATES.northReturn.z,.16));
});
test('directed contact lines enter village and require permit only for north departure',()=>{
 const routes=walkingRoutes('world',progress);
 const enter=routes.find(r=>r.id==='bridge-village-enter-south');
 assert.ok(enter);assert.equal(enter.map,'bridge-village');
 assert.ok(walkingTransition('world',{x:enter.at.x,z:enter.at.z+.2},{x:enter.at.x,z:enter.at.z-.2},progress));
 assert.equal(walkingTransition('world',{x:enter.at.x,z:enter.at.z-.2},{x:enter.at.x,z:enter.at.z+.2},progress),undefined);
 const inside=walkingRoutes('bridge-village',progress);
 assert.ok(inside.some(r=>r.id==='bridge-village-exit-south'));
 assert.ok(!inside.some(r=>r.id==='bridge-village-exit-north'));
 const permitted=walkingRoutes('bridge-village',{...progress,windStoryFlags:7});
 assert.ok(permitted.some(r=>r.id==='bridge-village-exit-north'));
 assert.ok(routes.some(r=>r.id==='bridge-village-enter-north'));
 for(const r of permitted)assert.ok(model.bridgeVillageWalkable(r.at.x,r.at.z,.16));
});
test('all bridge rooms only open from village and tea room removed',()=>{
 assert.equal(roomPlotsFor('bridge-village').length,6);
 assert.ok(roomPlotsFor('world').every(p=>!p.id.startsWith('bridge-')&&p.id!=='tea'));assert.equal(roomPlotsFor('windfield').length,0);
 assert.equal(innCheckpoint('bridge-inn').zone,'bridge-village');
 for(const p of roomPlotsFor('bridge-village')){const door=roomExteriorPoint('bridge-village',p.id);assert.ok(model.bridgeVillageWalkable(door.x,door.z,.16),p.id);}
 assert.ok(!WIND_STOPS.some(s=>s.id==='ridge-teahouse'));
 assert.ok(!WIND_STOP_MARKERS.some(s=>s.id==='wind-bridge-keeper'||s.id==='wind-tea-host'||s.id==='wind-traveler'));
 assert.ok(BRIDGE_VILLAGE_PEOPLE.some(n=>n.id==='wind-bridge-keeper'));
});
import {loadSuspend,writeSuspend,SUSPEND_KEY} from '../game/suspend.mjs?v=kyubiReunion1';
const snapshot={version:1,face:[0,-1],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:true,mizuchiSeen:true,mizuchiResolved:true,lakeCrossed:true,earthSeen:true,earthResolved:true,handled:['mizuchi-boss','earth-guardian'],heart:150,money:100};
const storage=(v)=>({getItem:()=>JSON.stringify(v)});
test('old village room and former teahouse saves restore safely without losing money',()=>{
 const p=roomExteriorPoint('bridge-village','bridge-gear-shop'),old=model.toContinuousWorld(p);
 const restored=loadSuspend(storage({...snapshot,...old,zone:'world',interior:{id:'bridge-gear-shop',x:210,z:130,heading:Math.PI}}));
 assert.equal(restored?.zone,'bridge-village');assert.equal(restored?.interior.id,'bridge-gear-shop');assert.equal(restored?.money,100);
 const tea=loadSuspend(storage({...snapshot,...model.toContinuousWorld({x:193.72,z:137.93}),zone:'world',interior:{id:'tea',x:200,z:130,heading:Math.PI}}));
 assert.equal(tea?.zone,'bridge-village');assert.equal(tea?.interior,undefined);assert.equal(tea?.money,100);
});
import {sceneMusic} from '../game/bgm.mjs?v=bridgeVillageSeparate1';
test('local village uses existing village BGM',()=>assert.equal(sceneMusic('off',false,'bridge-village'),'lake'));
import * as T from '../game/assets/three.mjs';
import {buildWindField,buildBridgeVillage} from '../game/wind-field-scene.mjs?v=shoreLanding1';
test('wide scene has only village proxy; local scene has six detailed houses and bounded chunks',()=>{
 const world=new T.Scene(),wide=buildWindField(world,true,null),camera=new T.PerspectiveCamera(52,1,.1,160);
 const gate=model.VILLAGE_GATES.southReturn;camera.position.set(gate.x,8,gate.z+6);
 wide.update(0,false,camera,gate);
 assert.ok(world.getObjectByName('bridge-village-field-entrance'));assert.equal(world.getObjectByName('bridge-village'),undefined);
 const local=new T.Scene(),village=buildBridgeVillage(local,true,null),hero=model.VILLAGE_GATES.southInside;
 camera.position.set(hero.x,5,hero.z+5);village.update(0,false,camera,hero);
 assert.ok(local.getObjectByName('bridge-village'));assert.ok(village.chunkCount()>0&&village.chunkCount()<=9);
 for(const p of BRIDGE_VILLAGE.plots)assert.ok(local.getObjectByName(p.id));
 assert.equal(local.getObjectByName('wind-bridge').visible,false);
 assert.ok(wide.chunkCount()>village.chunkCount());
 wide.releaseWindChunks();assert.equal(wide.chunkCount(),0);
 village.releaseWindChunks();assert.equal(village.chunkCount(),0);
});
test('physical walk crosses both gates only after permit on north; no field bypass even along cliffs',()=>{
 const G=model.VILLAGE_GATES,p={...G.southInside};
 const distance=G.southExit.z-p.z+.1;
 assert.ok(model.walkBridgeVillage(p,0,1,distance,null,false)>distance-.02);
 assert.equal(walkingTransition('bridge-village',G.southInside,p,progress)?.map,'world');
 const north={...G.northInside};model.walkBridgeVillage(north,0,-1,4,null,false);assert.ok(north.z>=G.northExit.z+.16);
 const from={...north};model.walkBridgeVillage(north,0,-1,.9,null,true);assert.equal(walkingTransition('bridge-village',from,north,{...progress,windStoryFlags:7})?.id,'bridge-village-exit-north');
 // Explore the whole corridor at half-metre resolution, independent of the
 // authored road. No alternative connection to the north shore may exist.
 const queue=[[186,131]],seen=new Set();
 while(queue.length){const [x,z]=queue.pop(),key=x+','+z;if(seen.has(key))continue;seen.add(key);
  if(x<145||x>245||z<60||z>176||!model.windWalkable(x,z,.16))continue;
  assert.ok(!(model.windBridgeAt({x,z},.16)&&model.bridgeCoordinates({x,z}).along>6),`field bypass ${x},${z}`);
  for(const [dx,dz] of [[.5,0],[-.5,0],[0,.5],[0,-.5]])queue.push([x+dx,z+dz]);
 }
});
