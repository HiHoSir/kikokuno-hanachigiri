import {test} from 'node:test';
import assert from 'node:assert/strict';
import {cameras} from '../prototypes/current/dist/webgl/camera.mjs';
import {project,unprojectSample,S,OX,OY} from '../prototypes/current/dist/corner/render.mjs';
import {cameraTarget,atlasSettings,horizonInput,MAG} from '../prototypes/current/dist/world-study/camera.mjs';
import {X,Z,SEA} from '../prototypes/current/dist/world-study/model.mjs';
test('island horizon is a separate perspective camera with a visible sky above the route',()=>{
 const c=cameras.islandHorizon;
 assert.ok(c?.pitch>0&&c.pitch<20&&c.lens);
 const {scale,region}=atlasSettings('islandHorizon'),crop=420*scale/MAG;
 const ey=(c.lens.centerY-S*c.lens.distance*c.lens.zoom*Math.tan(c.pitch*Math.PI/180))*scale-region.top;
 for(const [x,z,y] of [[102.15,48.67,.02],[106.04,47.72,.16],[109.12,45.9,.54],[110.45,48.53,.02]]){
  const p={x:X(x),z:Z(z),foot:y};
  const [,top]=cameraTarget(p,1,'islandHorizon');
  assert.ok((ey-top)/crop>.07, 'the horizon should not disappear above the crop');
  const [u,v,d]=project('islandHorizon',p.x,p.foot,p.z);
  assert.ok((v*scale-region.top-top)/crop<.94,'feet stay inside the viewport');
  const world=unprojectSample(c,u,v,d,S,OX+c.offset[0],OY+c.offset[1]);
  const [dx,dz]=horizonInput(p,0,-1);
  const [steerX,steerY]=project('islandHorizon',p.x+dx*.001,p.foot,p.z+dz*.001);
  assert.ok(Math.abs(steerX-u)<1e-5&&steerY<v,'up stays screen-up despite the diagonal view');
  assert.ok(world.every((n,i)=>Math.abs(n-[p.x,p.foot,p.z][i])<1e-6),'depth unprojects onto the original terrain');
 }
 assert.equal(cameras.worldAtlas.pitch,57);
 const near=project('islandHorizon',X(105),SEA,Z(50));
 const far=project('islandHorizon',X(105),SEA,Z(33));
 assert.ok(far[1]<near[1],'sea recedes towards the horizon');
});
