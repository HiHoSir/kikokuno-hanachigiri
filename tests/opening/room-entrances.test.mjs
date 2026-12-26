import test from 'node:test';
import assert from 'node:assert/strict';
import * as Rooms from '../../game/room-entrances.mjs';
import {WIND_STOPS} from '../../game/wind-road-stops.mjs';
import {LAKE_ROOM_PLOTS} from '../../game/lakeside.mjs';
import {EARTH_HOUSES} from '../../game/earth-journey.mjs';
import {toContinuousWorld,windWalkable,continuousWalkable,walkWind,walkContinuous} from '../../game/wind-field-model.mjs';
import {loadSuspend,writeSuspend,writeRecord} from '../../game/suspend.mjs';

test('wind tea doorway uses actual carpentry and translation, common directed contact on reachable doorway',()=>{
 const house=WIND_STOPS.find(s=>s.id==='ridge-teahouse').solids.find(s=>s.id==='wind-tea-house');
 const atlas=Rooms.roomPlotFor('windfield','tea');
 const world=Rooms.roomPlotFor('world','tea');
 assert.equal(atlas.door.x,house.x+house.w*.20);
 assert.ok(atlas.door.front>house.z+house.d/2);
 assert.deepEqual({x:world.door.x,z:world.door.z},toContinuousWorld({x:atlas.door.x,z:atlas.door.z}));
 for(const [zone,walkable,walk] of [
  ['world',(x,z)=>continuousWalkable(x,z,.16,true,true),(p,u,v,d)=>walkContinuous(p,u,v,d,null,true,true)],
  ['windfield',windWalkable,walkWind]]){
  const plot=Rooms.roomPlotFor(zone,'tea'),door=plot.door,exit=Rooms.roomExteriorPoint(zone,'tea'),line=door.front+.43;
  assert.equal(plot.title,'峠の茶屋');
  assert.ok(walkable(exit.x,exit.z));
  assert.ok(exit.z>line);
  for(const offset of [-.34,0,.34]){
   const p={x:door.x+offset,z:exit.z+.25},from={...p};
   assert.ok(walk(p,0,-1,from.z-line+.04)>0);
   assert.equal(Rooms.crossedRoomEntrance(zone,from,p)?.id,'tea');
   assert.equal(Rooms.crossedRoomEntrance(zone,p,from),undefined);
   assert.equal(Rooms.crossedRoomEntrance(zone,p,p),undefined);
  }
  const p={x:door.x+.6,z:exit.z+.15};
  assert.equal(Rooms.crossedRoomEntrance(zone,p,{x:p.x,z:line-.03}),undefined);
  assert.equal(Rooms.crossedRoomEntrance(zone,{x:door.x-.7,z:line+.2},{x:door.x+.7,z:line+.2}),undefined);
  assert.equal(Rooms.crossedRoomEntrance(zone,{x:door.x-.29,z:line+.18},{x:door.x+.30,z:line-.18})?.id,'tea');
 }
});
test('common room lookup/crossing preserves existing lake and earth plot boundaries',()=>{
 for(const [zone,plots] of [['lake',LAKE_ROOM_PLOTS],['earth',EARTH_HOUSES]]){
  for(const plot of plots){
   const {door}=plot,line=door.front+.43;
   assert.deepEqual(Rooms.roomPlotFor(zone,plot.id),plot);
   assert.equal(Rooms.crossedRoomEntrance(zone,{x:door.x,z:line+.15},{x:door.x,z:line-.15})?.id,plot.id);
   assert.deepEqual(Rooms.roomExteriorPoint(zone,plot.id),{x:door.x,z:door.z+.075});
  }
 }
 assert.equal(Rooms.roomPlotFor('valley','tea'),undefined);
 assert.equal(Rooms.roomPlotFor('world','inn'),undefined);
});
test('wind tea interior can suspend/resume at the actual exit but cannot write旅 record',()=>{
 const storage={contents:new Map(),getItem(k){return this.contents.get(k)??null},setItem(k,v){this.contents.set(k,v)}};
 const exit=Rooms.roomExteriorPoint('world','tea');
 const state={zone:'world',...exit,face:[0,-1],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:true,mizuchiSeen:true,mizuchiResolved:true,lakeCrossed:true,earthSeen:true,earthResolved:true,earthBell:true,handled:['mizuchi-boss','earth-guardian'],interior:{id:'tea',x:200,z:170,heading:Math.PI}};
 assert.ok(writeSuspend(storage,state));
 const resumed=loadSuspend(storage);
 assert.deepEqual(resumed.interior,state.interior);
 assert.equal(resumed.x,exit.x);assert.equal(resumed.z,exit.z);
 assert.equal(writeRecord(storage,state),false);
 assert.equal(writeSuspend(storage,{...state,interior:{...state.interior,id:'inn'}}),false);
 assert.equal(writeSuspend(storage,{...state,x:0,z:0}),false);
});
import {roomService} from '../../prototypes/current/dist/lake-interior-3d/live-room.mjs';
test('wind indoor tea service uses the same six-ryo rest callback, not inn overnight or new stock',()=>{
 const el=()=>({children:[],textContent:'',hidden:true,disabled:false,append(...c){this.children.push(...c)},replaceChildren(...c){this.children=c}});
 const fields=new Map(),doc={createElement:el},dialog={ownerDocument:doc,open:false,querySelector(s){if(!fields.has(s))fields.set(s,el());return fields.get(s)},addEventListener(){},showModal(){this.open=true}};
 let rest=0,shop={money:10,hp:1,maxHp:42,mp:1,maxMp:15,items:0,itemName:'回復団子',price:16,itemRecovery:50,maxItems:99,goods:[]};
 const bridge={room:'tea',zone:'world',readShop:()=>shop,buyDumpling:()=>{throw new Error('unexpected buy')},restTea:()=>{rest++;shop={...shop,money:4,hp:31,mp:9};return 'お茶で一息ついた。'}};
 const open=roomService(dialog,{room:'tea',bridge},()=>{},()=>({}),()=>{throw new Error('unexpected overnight')});
 open();
 const list=dialog.querySelector('[data-gear-goods]');
 assert.equal(dialog.querySelector('h2').textContent,'茶屋の店員');
 const button=list.children[0].children[1];assert.equal(button.textContent,'お茶で休む');assert.equal(button.disabled,false);
 button.onclick();
 assert.equal(rest,1);assert.equal(dialog.querySelector('[data-result]').textContent,'お茶で一息ついた。');
 assert.equal(list.children[0].children[1].disabled,true);
});
