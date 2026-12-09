import assert from 'node:assert/strict';
import {test} from 'node:test';
import {cameras} from '../prototypes/current/dist/webgl/camera.mjs';
import {curveIslandHeight} from '../prototypes/current/dist/world-study/globe.mjs';
import * as baseline from '../prototypes/current/dist/world-study/model.mjs';
test('the cape is an independent globe-camera sample with safe footpaths and a blocked tide pool',async()=>{
 globalThis.location={search:'?field=cape&view=globe'};
 try{
  const m=await import('../prototypes/current/dist/world-study/model.mjs?v=cape-test');
  const route=m.landRoutes.filter(r=>r.a.startsWith('cape'));
  assert.ok(route.length>=5);
  assert.ok(route.every(r=>r.b.startsWith('cape')));
  assert.deepEqual(baseline.trip('capeStart','capeView'),null);
  assert.ok(m.trip('capeStart','capeView',true));
  assert.ok(m.trip('capeStart','capeCove',true));
  for(const r of route)for(let i=1;i<r.points.length;i++){
   const a=r.points[i-1],b=r.points[i];
   assert.ok(m.canTraverse(...a,...b)&&m.canTraverse(...b,...a),r.a+' → '+r.b+' '+JSON.stringify({a,b}));
   assert.equal(curveIslandHeight(cameras.islandGlobe,m.X(a[0]),m.Z(a[1])),0);
  }
  assert.ok(m.support(...m.point('capeView'))>m.support(...m.point('capeStart'))+.16);
  assert.equal(m.walkable(108.48,45.42),false,'the visible waystone has a footprint');
  assert.equal(m.walkable(108.35,48.92),false,'tide pool remains distinct from the footpath');
  assert.equal(m.walkable(113.5,47.5),false,'open sea is not walkable');
  assert.equal(m.terrain(35,17),baseline.terrain(35,17));
 }finally{delete globalThis.location;}
});
