import test from 'node:test';
import assert from 'node:assert/strict';
import * as lake from '../../game/lakeside.mjs';
import * as voyage from '../../game/lake-voyage.mjs';
import {writeSuspend,loadSuspend} from '../../game/suspend.mjs';
import {shirotaeBeat} from '../../game/tenyo-shirotae-story.mjs';

test('only the restored lake offers travel, and each dock leads to the other',()=>{
 assert.equal(lake.lakeAction(lake.PIER_LOOK,false,undefined,false).id,'pier-boat');
 assert.equal(lake.lakeAction(lake.PIER_LOOK,false,undefined,true).id,'boat-cross');
 assert.equal(lake.lakeAction(voyage.FAR_LOOK,false,undefined,true).id,'boat-return');
 assert.notEqual(lake.lakeAction(voyage.FAR_LOOK,false,undefined,false)?.id,'boat-return');
 for(const far of [false,true]){
  const start=far?voyage.FAR_LOOK:lake.PIER_LOOK, end=far?lake.PIER_LOOK:voyage.FAR_LOOK;
  const a=voyage.voyagePose(0,far,start),b=voyage.voyagePose(voyage.VOYAGE_SECONDS,far,start);
  assert.deepEqual([a.hero.x,a.hero.z],[start.x,start.z]);
  assert.deepEqual([b.hero.x,b.hero.z],[end.x,end.z]);
  for(let t=1.3;t<voyage.VOYAGE_SECONDS-1.3;t+=.15){const p=voyage.voyagePose(t,far,start);assert(lake.lakeEdge(p.boat.x,p.boat.z)<-.55);assert.equal(p.hero.x,p.boat.x);assert.equal(p.hero.z,p.boat.z);}
 }
});
test('the far bank path is continuous and never grants land passage before restoration',()=>{
 const p={...voyage.FAR_LOOK};
 assert(lake.walkable(p.x,p.z,.16,true));assert(!lake.walkable(p.x,p.z,.16,false));
 const end=voyage.FAR_EXIT;
 assert(lake.stepLake(p,1,0,end.x-p.x,undefined,true)>end.x-voyage.FAR_LOOK.x-.25);
 assert(Math.abs(p.x-end.x)<.3);
 assert(lake.stepLake(p,-1,0,end.x-voyage.FAR_LOOK.x,undefined,true)>end.x-voyage.FAR_LOOK.x-.25);
 assert(lake.walkable(voyage.FAR_STONE.x,voyage.FAR_STONE.z,.16,true));
 assert(!lake.walkable(16,-29,.16,true));
});
test('crossing and trace survive suspension and unlock only a new conversation',()=>{
 const diskMap=new Map(),disk={getItem:k=>diskMap.get(k)??null,setItem:(k,v)=>diskMap.set(k,v)};
 const base={zone:'lake',x:voyage.FAR_LOOK.x,z:voyage.FAR_LOOK.z,face:[1,0],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:true,mizuchiSeen:true,mizuchiResolved:true,handled:['mizuchi-boss'],lakeCrossed:true,farStoneSeen:true,shirotaeFlags:3};
 assert(writeSuspend(disk,base));assert.deepEqual(loadSuspend(disk),base);
 const beat=shirotaeBeat(base);assert.equal(beat.stage,'far-trace');assert.equal(beat.join,false);assert.equal(beat.flags,7);
 assert(!writeSuspend(disk,{...base,lakeCrossed:false}));
});

test('the real scenery keeps the east trail clear and connects it to the field',async()=>{
 const T=await import('../../game/assets/three.mjs');
 const {buildLakeside}=await import('../../game/lakeside-scene.mjs');
 const {buildOverland}=await import('../../game/overland-scene.mjs');
 const {walkOverland}=await import('../../game/overland.mjs');
 const scene=new T.Scene();Object.assign(scene.userData,{sawaneRegional:true,natureScenery:true,lakeCarpentry:true,lakeExteriors:true,lakeFrontEntry:true});
 const stage=buildLakeside(scene,true,true,false);
 assert(scene.getObjectByName('lake-far-pier'));assert(scene.getObjectByName('far-bank-two-petals'));
 const p={...voyage.FAR_LOOK},exit=voyage.FAR_EXIT;
 assert(lake.stepLake(p,1,0,exit.x-p.x,stage.obstacles,true)>exit.x-voyage.FAR_LOOK.x-.25);
 const route=voyage.farTravelAt('lake',p,true,[1,0],true);
 assert.equal(route.map,'world');
 const world=new T.Scene(),worldStage=buildOverland(world,true,true,false);
 const q={...route.position};
 assert(walkOverland(q,-.1,-Math.sqrt(.99),1.4,worldStage.obstacles)>1.25);
 assert.equal(voyage.farTravelAt('world',q,true,[0,-1],true)?.map,'lake');
 assert(!voyage.farTravelAt('world',q,true,[0,-1],false));
});

test('the opposite-bank walking camera stays above the terrain on both viewport shapes',async()=>{
 const {farBankPose}=await import('../../game/lakeside-view.mjs');
 for(const soft of [true,false])for(const aspect of [.46,2.16])for(let x=voyage.FAR_LOOK.x;x<=voyage.FAR_EXIT.x;x+=.22){
  const p={x,z:voyage.FAR_LOOK.z},h=(x,z)=>lake.floorAt(x,z,lake.grid(soft));
  const pose=farBankPose(p,h,aspect,53),anchor=h(p.x,p.z)+.79;
  for(let n=1;n<=8;n++){
   const t=n/10,xx=pose.eye[0]+(p.x-pose.eye[0])*t,zz=pose.eye[2]+(p.z-pose.eye[2])*t;
   assert(pose.eye[1]+(anchor-pose.eye[1])*t>=h(xx,zz)+.34);
  }
 }
});

test('a player returning along either edge of the bank can step onto the broad landing',()=>{
 for(const side of [-1,1]){
  const p={x:27.17,z:voyage.FAR_LOOK.z+side*1.285};
  assert(lake.stepLake(p,-1,0,.23,undefined,true)>.20);
  // A diagonal approach naturally narrows toward the regular pier.
  assert(lake.stepLake(p,-.8,-side*.6,1.5,undefined,true)>1.35);
  assert(lake.walkable(p.x,p.z,.16,true));
 }
});
