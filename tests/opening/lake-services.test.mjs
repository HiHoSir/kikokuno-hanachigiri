import assert from 'node:assert/strict';
import {test} from 'node:test';
import * as T from '../../game/assets/three.mjs';
import {LAKE_ROOM_PLOTS,LOCAL_START,LOCAL_GATE,BRIDGES,OBSERVE,stepLake,crossedLakeRoom} from '../../game/lakeside.mjs';
import {VILLAGE_GATE,VILLAGE_OUT,VILLAGE_RETURN,travelAt} from '../../game/overland.mjs';
import {buildLakeside} from '../../game/lakeside-scene.mjs';
import {buyLakeDumpling,restAtLakeInn,villagerRelief,INN_PRICE,travelProceeds,DUMPLING_PRICE,MAX_MONEY} from '../../game/lake-economy.mjs';
import {heroGrowth} from '../../game/hero-growth.mjs';
import {loadSuspend,writeSuspend} from '../../game/suspend.mjs';

test('field arrival is before the bridge, leaves clues ahead, and each exit matches its approach',()=>{
 assert.ok(LOCAL_GATE.z>LOCAL_START.z&&LOCAL_START.z>BRIDGES[0].z+BRIDGES[0].length/2);
 assert.ok(LOCAL_START.z>OBSERVE.z);
 assert.equal(travelAt('world',VILLAGE_GATE,true,VILLAGE_OUT),undefined);
 assert.deepEqual(travelAt('world',VILLAGE_GATE,true,VILLAGE_OUT.map(n=>-n)).position,LOCAL_START);
 assert.equal(travelAt('lake',LOCAL_START,true),undefined);
 assert.equal(travelAt('lake',LOCAL_GATE,true,[0,-1]),undefined);
 assert.deepEqual(travelAt('lake',LOCAL_GATE,true,[0,1]).position,VILLAGE_RETURN);
 assert.equal(travelAt('world',VILLAGE_RETURN,true),undefined);
});
test('the bridge and every room threshold are reachable with actual props, not through walls',()=>{
 for(const soft of [false,true]){
  const stage=buildLakeside(new T.Scene(),soft,true,true);
  const found=new Set(), markers=new Set(), queue=[{...LOCAL_START}],d=.35;
  for(let i=0;i<queue.length&&found.size<LAKE_ROOM_PLOTS.length;i++){
   const p=queue[i];
   for(const {id,door} of LAKE_ROOM_PLOTS){
    if(found.has(id))continue;
    // Join the exact door approach from the coarse village navigation grid.
    const dx=door.x-p.x,dz=door.z+.075-p.z,dist=Math.hypot(dx,dz);
    if(dist>.62||p.z<=door.front+.43)continue;
    const next={...p};
    if(dist>.001&&stepLake(next,dx/dist,dz/dist,dist,stage.obstacles)<dist-.002)continue;
    const before={...next};
    stepLake(next,0,-1,.34,stage.obstacles);
    if(crossedLakeRoom(before,next)?.id===id)found.add(id);
   }
   for(const [x,z] of [[1,0],[-1,0],[0,1],[0,-1]]){
    const key=[Math.round((p.x-LOCAL_START.x)/d)+x,Math.round((p.z-LOCAL_START.z)/d)+z].join(',');
    if(markers.has(key))continue;
    const next={...p};
    if(stepLake(next,x,z,d,stage.obstacles)>d-.008 && Math.abs(stage.height(next.x,next.z)-stage.height(p.x,p.z))<.39){
     queue.push(next);markers.add(key);
    }
   }
  }
  assert.deepEqual([...found].sort(),LAKE_ROOM_PLOTS.map(p=>p.id).sort());
  for(const p of LAKE_ROOM_PLOTS){
   assert.equal(crossedLakeRoom({x:p.door.x,z:p.door.front-.15},p.door),undefined);
   assert.ok(Math.abs(stage.height(p.door.x,p.door.front)-stage.height(p.door.x,p.door.z))<.25);
  }
 }
});
test('the inn charges for full recovery, and the tea shop uses earned money and real inventory',()=>{
 const tired={hp:1,mp:0,items:0},hero=heroGrowth(0);
 assert.equal(restAtLakeInn(0,tired,hero).vitals,tired);
 assert.equal(restAtLakeInn(INN_PRICE-1,tired,hero).money,INN_PRICE-1);
 const rested=restAtLakeInn(INN_PRICE,tired,hero);
 assert.equal(rested.money,0);
 assert.deepEqual(rested.vitals,{hp:42,mp:15,items:0});
 assert.equal(restAtLakeInn(INN_PRICE,rested.vitals,hero).money,0);
 assert.equal(buyLakeDumpling(0,tired).vitals,tired);
 const paid=travelProceeds(0,'frog','win');
 assert.equal(paid.money,DUMPLING_PRICE);
 const bought=buyLakeDumpling(paid.money,tired);
 assert.equal(bought.money,0);assert.deepEqual(bought.vitals,{...tired,items:1});
 assert.equal(buyLakeDumpling(99,{...tired,items:2}).money,99);
 assert.deepEqual(travelProceeds(0,'frog','flee'),{money:0,gain:0});
 assert.deepEqual(travelProceeds(MAX_MONEY-1,'crab','win'),{money:MAX_MONEY,gain:1});
});
test('old saves still load and a new balance survives a suspend',()=>{
 const slot={zone:'lake',...LOCAL_START,face:[0,-1],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:false,heart:0,combatVitals:{hp:1,mp:0,items:0}};
 const storage={getItem(){return this.data;},setItem(key,v){this.data=v;}};
 assert.ok(writeSuspend(storage,slot));assert.deepEqual(loadSuspend(storage),slot);
 assert.ok(writeSuspend(storage,{...slot,money:8}));assert.equal(loadSuspend(storage).money,8);
 for(const money of [-1,MAX_MONEY+1,2.4])assert.equal(writeSuspend(storage,{...slot,money}),false);
 assert.equal(loadSuspend(storage).money,8);
});

test('villager relief prevents a no-money, no-item lockout without giving free full recovery',()=>{
 const hero=heroGrowth(0),tired={hp:1,mp:0,items:0};
 const relieved=villagerRelief(0,tired,hero);
 assert.deepEqual(relieved,{hp:21,mp:8,items:0});
 assert.equal(villagerRelief(0,relieved,hero),relieved);
 assert.equal(villagerRelief(INN_PRICE,tired,hero),tired);
 const above={hp:29,mp:0,items:0};
 assert.deepEqual(villagerRelief(0,above,hero),{hp:29,mp:8,items:0});
});
