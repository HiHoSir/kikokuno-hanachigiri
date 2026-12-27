import test from 'node:test';
import assert from 'node:assert/strict';
import {SAWANE_HOUSE,SAWANE_PORCH,SAWANE_PRIMARY,SAWANE_VERANDA,SAWANE_SIDE_WINDOWS,makeSawanePlan,sawaneExitKey} from '../../game/sawane-house-layout.mjs';
import {foundations,surfaceHeight} from '../../game/foundation.mjs';
import {canWalk,step,terrain} from '../../game/world.mjs';
import {TEA,TEA_SEAT} from '../../game/valley-tea.mjs';
import {planTeaApproach} from '../../game/valley-interaction.mjs';
const p=makeSawanePlan(),f=foundations.house;
const rear=SAWANE_HOUSE.z-SAWANE_HOUSE.d/2,left=SAWANE_HOUSE.x-SAWANE_HOUSE.w/2;
const worldX=x=>left+x*.01,worldZ=z=>rear+z*.01;
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);
test('interior veranda actual deck footprint and height match the exterior (threshold throat is separate)',()=>{
 const deck=p.floors.find(([kind,x,z,w,d])=>kind==='wood'&&Math.abs(worldZ(z)-SAWANE_PORCH.far)<1e-8&&Math.abs(worldX(x)-SAWANE_PORCH.left)<1e-8);
 assert.ok(deck,'77cm deck starts at the exterior plank edge, not the inside wall');
 const [,x,z,w,d,y]=deck;
 near(worldX(x+w),SAWANE_PORCH.right);near(worldZ(z+d),SAWANE_PORCH.near);
 near(y*.01,f.porch-f.doma);
 near(surfaceHeight(TEA_SEAT.x,TEA_SEAT.z),f.porch-.001);
 near(surfaceHeight(TEA.x,TEA.z),f.porch-.001);
});
test('four exposed stone treads share exact positions and relative elevations, with no tread under the deck',()=>{
 const steps=p.floors.filter(([kind,x,z])=>kind==='stone'&&worldZ(z)>=SAWANE_PORCH.near-1e-8).sort((a,b)=>b[2]-a[2]);
 assert.equal(steps.length,4,'the inner and outer renderers both use four treads');
 assert.equal(steps.length,f.treads.length);
 for(const [i,t] of f.treads.entries()){
  const [,x,z,w,d,y]=steps[i];
  near(worldX(x),SAWANE_PORCH.stairX-SAWANE_PORCH.stairHalf);
  near(worldX(x+w),SAWANE_PORCH.stairX+SAWANE_PORCH.stairHalf);
  near(worldZ(z),t.far);near(worldZ(z+d),t.near);
  near(y*.01,t.y-f.doma);near(p.level(x+w/2,z+d/2),y);
  near(surfaceHeight(SAWANE_PORCH.stairX,(t.far+t.near)/2),t.y);
  assert.ok(t.far>=SAWANE_PORCH.near-1e-8);
 }
 near(f.treads.at(-1).far,SAWANE_PORCH.near);
 assert.ok(SAWANE_VERANDA.returnPoint.z>f.treads[0].near&&canWalk(SAWANE_VERANDA.returnPoint.x,SAWANE_VERANDA.returnPoint.z));
});
test('both directed exits use their physical support and the indoor primary gate aligns with the outdoor doorway plane',()=>{
 const [{line:primary},{line:veranda}]=p.exits;
 near(worldZ(primary[2]),SAWANE_PRIMARY.line);
 near(worldX((primary[0]+primary[1])/2),SAWANE_PRIMARY.x);
 near((primary[1]-primary[0])*.005,SAWANE_PRIMARY.halfWidth);
 near(worldX((veranda[0]+veranda[1])/2),SAWANE_PORCH.stairX);
 near((veranda[1]-veranda[0])*.005,SAWANE_PORCH.stairHalf-.16);
 for(const {key,line} of p.exits){
  const x=(line[0]+line[1])/2,z=line[2];
  assert.ok(p.path(...p.spawn,x,z+1).length,key);
  assert.equal(sawaneExitKey({x,z:z-2},{x,z:z+2}),key);
  assert.equal(sawaneExitKey({x,z:z+2},{x,z:z-2}),null);
 }
 assert.ok(p.clear(377,535),'prior veranda save still resumes on deck');
 assert.ok(p.clear(390,610),'prior stair save still resumes on matching flight');
 const outside={...SAWANE_VERANDA.returnPoint};
 for(let i=0;i<90;i++)step(outside,0,-1,.024,'ink',null,[]);
 assert.ok(outside.z<SAWANE_PORCH.near&&outside.z>f.front-.01);
 assert.ok(planTeaApproach({...SAWANE_VERANDA.returnPoint}));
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
