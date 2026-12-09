import assert from 'node:assert/strict';
import {test} from 'node:test';
import {cameras} from '../prototypes/current/dist/webgl/camera.mjs';
import {project} from '../prototypes/current/dist/corner/render.mjs';
import {curveIslandHeight,globeHorizon} from '../prototypes/current/dist/world-study/globe.mjs';
import {cameraTarget,atlasSettings,MAG} from '../prototypes/current/dist/world-study/camera.mjs';
import {X,Z,SEA} from '../prototypes/current/dist/world-study/model.mjs';

test('globe perspective leaves the playable island unchanged and lowers the distant sea',()=>{
 const c=cameras.islandGlobe;
 assert.ok(c.pitch>=23&&c.pitch<=32);
 assert.ok(c.pitch>cameras.islandHorizon.pitch);
 const route=[[102.15,48.67,.09],[106.04,47.72,.179],[109.12,45.9,.601],[110.45,48.53,.101],[105.25,45.58,.263]];
 const {scale,region}=atlasSettings('islandGlobe');
 for(const [x,z,foot] of route){
  const p={x:X(x),z:Z(z),foot};
  assert.equal(curveIslandHeight(c,p.x,p.z),0);
  const [,top]=cameraTarget(p,1,'islandGlobe');
  const horizon=(globeHorizon(c)*scale-region.top-top)/(420*scale/MAG);
  assert.ok(horizon>.10&&horizon<.64);
 }
 const [x,,z]=c.origin;
 assert.ok(curveIslandHeight(c,x,z-7)<curveIslandHeight(c,x,z-4));
 assert.ok(curveIslandHeight(c,x,z-4)<0);
 const line=globeHorizon(c);
 assert.ok(line>project('islandGlobe',x,SEA,z-15)[1]+15,'curve brings the geometric horizon lower than a flat sea');
 assert.ok(Number.isFinite(line));
});
