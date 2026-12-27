import test from 'node:test';
import assert from 'node:assert/strict';
import {SAWANE_HOUSE,SAWANE_FRONT,SAWANE_PORCH,SAWANE_PRIMARY,SAWANE_VERANDA,SAWANE_SIDE_WINDOWS,makeSawanePlan,sawaneExitKey,SAWANE_OPENINGS} from '../../game/sawane-house-layout.mjs';
import {foundations,surfaceHeight} from '../../game/foundation.mjs';
import {canWalk,step,terrain} from '../../game/world.mjs';
import {TEA,TEA_SEAT} from '../../game/valley-tea.mjs';
import {planTeaApproach} from '../../game/valley-interaction.mjs';
const p=makeSawanePlan(),f=foundations.house;
const rear=SAWANE_HOUSE.z-SAWANE_HOUSE.d/2,left=SAWANE_HOUSE.x-SAWANE_HOUSE.w/2;
const worldX=x=>left+x*.01,worldZ=z=>rear+z*.01;
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);
test('the veranda and stairs are walkable and rendered only in the exterior',()=>{
 assert.ok(p.floors.every(([kind,x,z,w,d])=>worldZ(z+d)<=SAWANE_FRONT+1e-8||kind==='stone'&&x===SAWANE_OPENINGS.primary.left));
 for(const z of [488,515,535,570,610,650])for(const x of [320,377,390,600])assert.equal(p.clear(x,z),false,JSON.stringify({x,z}));
 for(const x of [7.4,8.05,8.56,9.5,10.8])assert.ok(canWalk(x,SAWANE_FRONT+.65));
 near(surfaceHeight(TEA_SEAT.x,TEA_SEAT.z),f.porch-.001);
 near(surfaceHeight(TEA.x,TEA.z),f.porch-.001);
 assert.equal(f.treads.length,4);
 for(const t of f.treads)near(surfaceHeight(SAWANE_PORCH.stairX,(t.far+t.near)/2),t.y);
 near(f.treads.at(-1).far,SAWANE_PORCH.near);
});
test('the shoji contact leads directly between living room and exterior veranda, with no stair duplication',()=>{
 const [{line:primary},{line:veranda}]=p.exits;
 near(worldZ(primary[2]),SAWANE_PRIMARY.line);
 near(worldX((veranda[0]+veranda[1])/2),SAWANE_VERANDA.x);
 near((veranda[1]-veranda[0])*.005,SAWANE_VERANDA.halfWidth);
 assert.ok(worldZ(veranda[2])<=SAWANE_FRONT);
 for(const {key,line} of p.exits){
  for(const x of [line[0]+3,(line[0]+line[1])/2,line[1]-3]){
   const z=line[2];assert.ok(p.path(...p.spawn,x,z+1).length,key);
   assert.equal(sawaneExitKey({x,z:z-2},{x,z:z+2}),key);
   assert.equal(sawaneExitKey({x,z:z+2},{x,z:z-2}),null);
  }
 }
 const outside={...SAWANE_VERANDA.returnPoint};
 assert.ok(outside.z>SAWANE_VERANDA.line&&outside.z<SAWANE_PORCH.near);
 assert.ok(canWalk(outside.x,outside.z));
 near(surfaceHeight(outside.x,outside.z),f.porch-.001);
 for(let i=0;i<25;i++)step(outside,0,-1,.024,'ink',null,[]);
 assert.ok(outside.z<SAWANE_VERANDA.line);
 assert.ok(planTeaApproach({...SAWANE_VERANDA.returnPoint}));
});
test('old indoor deck and stair saves recover to the living room, not an invalid exterior duplicate',async()=>{
 const {roomArrival}=await import('../../prototypes/current/dist/lake-interior-3d/live-room.mjs');
 for(const [x,z] of [[377,535],[390,610],[600,520]]){
  const arrived=roomArrival(p,{bridge:{interior:{id:p.id,x,z,heading:0}}});
  assert.deepEqual(arrived,p.arrivals.veranda);
  assert.equal(p.level(...arrived),35);
  assert.ok(p.clear(...arrived));
 }
});
test('the open entrance has a real deep recess, not a flat board behind the aperture',async()=>{
 const T=await import('../../game/assets/three.mjs');
 const {buildFarmhouse}=await import('../../game/architecture.mjs');
 const group=buildFarmhouse(f);group.updateMatrixWorld(true);
 const ray=new T.Raycaster(new T.Vector3(SAWANE_PRIMARY.x,f.doma+1,SAWANE_FRONT+.5),new T.Vector3(0,0,-1));
 const hit=ray.intersectObjects(group.children,false)[0];
 assert.ok(hit&&hit.distance>1.6,'the view at torso level reaches into the dirt-floor room');
 const down=new T.Raycaster(new T.Vector3(SAWANE_PRIMARY.x,f.doma+.35,SAWANE_FRONT-.55),new T.Vector3(0,-1,0));
 assert.ok(down.intersectObjects(group.children,false).some(h=>Math.abs(h.point.y-f.doma)<.04),'recess has a floor on the dirt-floor datum');
});
test('outdoor support includes the actual dirt-door apron and does not let a player climb raised stair sides',()=>{
 const z=SAWANE_PRIMARY.line;
 near(surfaceHeight(SAWANE_PRIMARY.x,z),f.doma);
 const right=SAWANE_PORCH.stairX+SAWANE_PORCH.stairHalf;
 const top=f.treads.at(-1),high={x:right+.28,z:(top.near+top.far)/2};
 for(let i=0;i<25;i++)step(high,-1,0,.025,'ink',null,[]);
 assert.ok(high.x>=right-1e-8,'a waist-high exposed stone side is not a walkable jump');
 const low=f.treads[0],ground={x:right+.28,z:(low.near+low.far)/2};
 for(let i=0;i<25;i++)step(ground,-1,0,.025,'ink',null,[]);
 assert.ok(ground.x<right,'lowest tread adjoins walkable yard ground');
});
test('two approved east-side window apertures appear at the matching exterior z and height, and no west-side window is invented',async()=>{
 const T=await import('../../game/assets/three.mjs');
 const {buildFarmhouse}=await import('../../game/architecture.mjs');
 const group=buildFarmhouse(f);group.updateMatrixWorld(true);
 const ray=new T.Raycaster(),right=left+SAWANE_HOUSE.w,windows=p.walls.filter(w=>w[4]==='sawane-side-window');
 assert.equal(windows.length,2);
 for(const [i,[x,z,X,Z]] of windows.entries()){
  assert.equal(x,X);near(worldX(x),right-.12);
  const opening=SAWANE_SIDE_WINDOWS[i];assert.deepEqual([z,Z],[opening.startCM,opening.endCM]);
  const y=f.doma+(opening.sillCM+opening.topCM)*.005,center=worldZ((z+Z)/2);
  for(const zz of [worldZ(z)-.07,center,worldZ(Z)+.07])assert.ok(!['stream','paddy'].includes(terrain(right+.24,zz).type),'window sill remains over the actual dry side bank');
  ray.set(new T.Vector3(right+.5,y,center),new T.Vector3(-1,0,0));
  const [hit]=ray.intersectObjects(group.children,false);
  assert.ok(hit&&hit.distance<.65,'east opening has paper/window joinery in the real wall');
  assert.equal(hit.object.name,'shoji-and-boards','opaque weatherboards and structural posts must not cross the approved window span');
  ray.set(new T.Vector3(left-.5,y,center),new T.Vector3(1,0,0));
  const [west]=ray.intersectObjects(group.children,false);
  assert.ok(west&&west.distance<.65);
  assert.equal(west.object.name,'porch-and-timber','approved plan has no matching window in the west wall');
 }
});
