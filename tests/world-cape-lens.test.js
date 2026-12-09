import assert from 'node:assert/strict';
import {test} from 'node:test';
import {capeView,projectCape,fieldCurve,fromLensXZ} from '../prototypes/current/dist/world-study/cape-view.mjs';

test('field curvature is a view effect with a stable playing area and an anchored horizon',()=>{
 const p={x:7,foot:.28,z:3}, flat=capeView(p,p.foot,false),lens=capeView(p,p.foot,true);
 const local=fromLensXZ(lens,.5,.7,.18),far=fromLensXZ(lens,0,4.5,.18),side=fromLensXZ(lens,2.6,4.5,.18);
 assert.deepEqual(projectCape(lens,...local),projectCape(flat,...local));
 const closeProjection=projectCape(lens,...lens.target);
 assert.ok(Math.hypot(closeProjection[0]-330,closeProjection[1]-210)<1e-9);
 assert.ok(projectCape(lens,...far)[1]>projectCape(flat,...far)[1]+40);
 assert.equal(projectCape(lens,...far)[2],projectCape(flat,...far)[2]);
 assert.ok(fieldCurve(lens,side[0],side[2])>fieldCurve(lens,far[0],far[2]));
 const moved={...p,x:p.x+3,z:p.z-2};
 const movedLens=capeView(moved,moved.foot,true);
 assert.deepEqual(projectCape(movedLens,...fromLensXZ(movedLens,0,4.5,.18)).map(x=>+x.toFixed(9)),projectCape(lens,...far).map(x=>+x.toFixed(9)));
 assert.notEqual(fieldCurve(movedLens,far[0],far[2]),fieldCurve(lens,far[0],far[2]));
});

test('the camera-effect ocean mesh has a level surface, unlike the previous baked curve',async()=>{
 const {addCurvedSea,GLOBE_SEA}=await import('../prototypes/current/dist/world-study/globe.mjs');
 const {cameras}=await import('../prototypes/current/dist/webgl/camera.mjs');
 const flat=[],curved=[];
 addCurvedSea(flat,cameras.islandHighland,true);addCurvedSea(curved,cameras.islandHighland);
 assert.equal(flat.length,curved.length);
 let differs=false;
 for(let i=0;i<flat.length;i+=6){
  assert.equal(flat[i],curved[i]);assert.equal(flat[i+2],curved[i+2]);
  assert.equal(flat[i+1],GLOBE_SEA-.002);
  differs||=flat[i+1]!==curved[i+1];
 }
 assert.ok(differs);
});
