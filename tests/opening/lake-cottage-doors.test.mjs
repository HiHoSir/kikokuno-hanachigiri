import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../../game/assets/three.mjs';
import {lakeAction,walkable,LAKE_COTTAGES,LAKE_PLOTS} from '../../game/lakeside.mjs';
import {buildLakeside} from '../../game/lakeside-scene.mjs';
import {writeSuspend,loadSuspend,canRecordAt} from '../../game/suspend.mjs';
import {roomSession} from '../../prototypes/current/dist/lake-interior-3d/live-room.mjs';
import {makePlans,crossedRoomExit,relativeArea} from '../../prototypes/current/dist/lake-interior-3d/plans.mjs';

const study=JSON.parse(readFileSync(new URL('../../prototypes/current/dist/home-study/plans.json',import.meta.url)));
test('the two cottage doors open the matching existing plan, without a story flag or fee',()=>{
 for(const plot of LAKE_COTTAGES){
  assert.equal(lakeAction(plot.door,true)?.room,plot.id,plot.id);
  assert.equal(roomSession('?live=lake',{room:plot.id})?.room,plot.id);
 }
});
test('all five entrances can be walked up to without being obstructed by landscaping or the house',()=>{
 const scene=new T.Scene();
 Object.assign(scene.userData,{lakeFrontEntry:true,lakeCarpentry:true,lakeExteriors:true,lakeJoinery:true,lakeInnDetail:true,sawaneRegional:true});
 const stage=buildLakeside(scene,true,true,false);
 for(const plot of [...LAKE_PLOTS,...LAKE_COTTAGES]){
  const {x,z}=plot.door, a={x,z:z+.57},b={x,z:z+.075};
  for(let i=0;i<10;i++){
   const from={x,z:a.z+(b.z-a.z)*i/10},to={x,z:a.z+(b.z-a.z)*(i+1)/10};
   assert.ok(walkable(to.x,to.z)&&!stage.obstacles.blocks(from.x,from.z,to.x,to.z),plot.id);
  }
  assert.equal(lakeAction(b,true)?.room,plot.id);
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
