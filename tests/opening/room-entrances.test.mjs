import test from 'node:test';
import assert from 'node:assert/strict';
import * as Rooms from '../../game/room-entrances.mjs';
import {WIND_STOPS} from '../../game/wind-road-stops.mjs';
import {LAKE_ROOM_PLOTS} from '../../game/lakeside.mjs';
import {EARTH_HOUSES} from '../../game/earth-journey.mjs';
import {toContinuousWorld,windWalkable,continuousWalkable,walkWind,walkContinuous,bridgeVillageWalkable,walkBridgeVillage} from '../../game/wind-field-model.mjs';
import {loadSuspend,writeSuspend,writeRecord} from '../../game/suspend.mjs';

test('new village tool-shop doorway uses real directed common contact and old tea doorway is gone',()=>{
 const zone='bridge-village',plot=Rooms.roomPlotFor(zone,'bridge-tool-shop'),door=plot.door,exit=Rooms.roomExteriorPoint(zone,plot.id),line=door.front+.43;
 assert.equal(Rooms.roomPlotFor('world','tea'),undefined);
 assert.equal(Rooms.roomPlotFor('windfield','tea'),undefined);
 assert.ok(bridgeVillageWalkable(exit.x,exit.z));
 for(const offset of [-.34,0,.34]){const p={x:door.x+offset,z:exit.z+.25},from={...p};assert.ok(walkBridgeVillage(p,0,-1,from.z-line+.04)>0);assert.equal(Rooms.crossedRoomEntrance(zone,from,p)?.id,plot.id);assert.equal(Rooms.crossedRoomEntrance(zone,p,from),undefined);}
 assert.equal(Rooms.crossedRoomEntrance(zone,{x:door.x+.6,z:exit.z+.15},{x:door.x+.6,z:line-.03}),undefined);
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
test('the discontinued tea room migrates old suspend without retaining a nonexistent room',()=>{
 const storage={contents:new Map(),getItem(k){return this.contents.get(k)??null},setItem(k,v){this.contents.set(k,v)}};
 const state={version:1,zone:'world',...toContinuousWorld({x:193.72,z:137.93}),face:[0,-1],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:true,mizuchiSeen:true,mizuchiResolved:true,lakeCrossed:true,earthSeen:true,earthResolved:true,earthBell:true,handled:['mizuchi-boss','earth-guardian'],interior:{id:'tea',x:200,z:170,heading:Math.PI}};
 storage.setItem('hanachigiri:story:suspend',JSON.stringify(state));
 assert.equal(writeSuspend(storage,state),false);
 const resumed=loadSuspend(storage);assert.equal(resumed.zone,'bridge-village');assert.equal(resumed.interior,undefined);assert.ok(bridgeVillageWalkable(resumed.x,resumed.z));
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
