import assert from 'node:assert/strict';
import {test} from 'node:test';
import {W,H} from '../prototypes/current/dist/corner/render.mjs';

test('centered cape camera tracks the leader without lag or atlas-edge clamping',async()=>{
 globalThis.location={search:'?field=cape&extent=highland'};
 try{
  const {centerFocus,follow,inView}=await import('../prototypes/current/dist/world-study/camera.mjs');
  const {avatar,landRoutes,player}=await import('../prototypes/current/dist/world-study/model.mjs');
  const {actorGround}=await import('../prototypes/current/dist/world-study/landform.mjs');
  let prior=null;
  for(const route of landRoutes.filter(r=>r.a.startsWith('cape'))){
   for(const [x,z] of route.points){
    const a=avatar({...player(route.a),x,z});
    const focus=centerFocus(a,actorGround(x,z,a.foot));
    const cam=follow(prior,focus,1/60,false,1,'islandHighland');
    const [u,v]=inView(cam,x,z,focus.foot);
    assert.ok(Math.abs(u-W/2)<1 && Math.abs(v-H/2)<1,JSON.stringify({x,z,u,v}));
    assert.equal(cam.viewScale,1);
    prior=cam.xy;
   }
  }
 }finally{delete globalThis.location;}
});
