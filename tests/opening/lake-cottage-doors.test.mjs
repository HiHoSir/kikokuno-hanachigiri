import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../../game/assets/three.mjs';
import * as lake from '../../game/lakeside.mjs';
import {lakeAction,walkable,stepLake,LAKE_COTTAGES,LAKE_PLOTS} from '../../game/lakeside.mjs';
import {buildLakeside} from '../../game/lakeside-scene.mjs';
import {writeSuspend,loadSuspend,canRecordAt} from '../../game/suspend.mjs';
import {roomSession} from '../../prototypes/current/dist/lake-interior-3d/live-room.mjs';
import {makePlans,crossedRoomExit,relativeArea} from '../../prototypes/current/dist/lake-interior-3d/plans.mjs';

const study=JSON.parse(readFileSync(new URL('../../prototypes/current/dist/home-study/plans.json',import.meta.url)));
test('town doors do not offer an A-button interaction',()=>{
 for(const plot of [...LAKE_PLOTS,...LAKE_COTTAGES]){
  assert.equal(lakeAction(plot.door,true)?.room,undefined,plot.id);
  assert.equal(roomSession('?live=lake',{room:plot.id})?.room,plot.id);
 }
});
test('walking straight into every actual doorway opens it, but waiting, going out, and passing alongside do not',()=>{
 const scene=new T.Scene();
 Object.assign(scene.userData,{lakeFrontEntry:true,lakeCarpentry:true,lakeExteriors:true,lakeJoinery:true,lakeInnDetail:true,sawaneRegional:true});
 const stage=buildLakeside(scene,true,true,false);
 for(const {id,door:{x,z,front}} of [...LAKE_PLOTS,...LAKE_COTTAGES]){
  const start={x,z:z+.57}, landing={x,z:z+.075}, close={x,z:front+.36};
  assert.equal(lake.crossedLakeRoom(start,start),undefined,id);
  assert.equal(lake.crossedLakeRoom(start,landing),undefined,id);
  assert.equal(lake.crossedLakeRoom(close,start),undefined,id);
  assert.equal(lake.crossedLakeRoom({...start,x:x+.55},{...close,x:x+.55}),undefined,id);
  assert.equal(lake.crossedLakeRoom({x:x-.50,z:front+.43},{x:x+.50,z:front+.43}),undefined,id);
  assert.equal(lake.crossedLakeRoom({x:x+.48,z:front+.63},{x:x+.28,z:front+.38})?.id,id,'diagonal through '+id);
  const hero={...start};
  let open;
  for(let i=0;i<30&&!open;i++){
   const prev={...hero};
   stepLake(hero,0,-1,.045,stage.obstacles);
   open=lake.crossedLakeRoom(prev,hero);
  }
  assert.equal(open?.id,id,id);
  assert.ok(walkable(landing.x,landing.z)&&!stage.obstacles.blocks(landing.x,landing.z,landing.x,landing.z),id);
 }
});
test('both cottage floor plans keep their original work area usable and a walk-out exit',()=>{
 const plans=makePlans(study.fish,study);
 for(const [id,kind] of [['cedar-home','hearth'],['plaster-home','loom']]){
  const p=plans[id];
  assert.ok(p?.props.some(([name])=>name===kind));
  assert.ok(relativeArea(p)<relativeArea(plans.home));
  assert.ok(p.clear(...p.spawn));
  for(const [name,x,z] of p.targets)assert.ok(p.clear(x,z)&&p.path(...p.spawn,x,z).length,id+" "+name);
  const [left,right,line]=p.exit;
  const x=(left+right)/2;
  assert.ok(p.clear(x,line+1));
  assert.ok(crossedRoomExit(p,{x,z:line-1},{x,z:line+1}));
  assert.ok(p.path(...p.spawn,x,line+1).length);
 }
});
test('cottage suspends can resume without making these houses journey-record points',()=>{
 for(const plot of LAKE_COTTAGES){
  const data={zone:'lake',x:plot.door.x,z:plot.door.z+.075,face:[0,-1],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:true,interior:{id:plot.id,x:110,z:272,heading:0}};
  let raw;
  const disk={getItem:()=>raw,setItem:(_,s)=>{raw=s;}};
  assert.ok(writeSuspend(disk,data),plot.id);
  assert.deepEqual(loadSuspend(disk)?.interior,data.interior);
  assert.equal(canRecordAt('lake',plot.id),false);
 }
});
