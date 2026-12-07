import {test} from 'node:test';
import assert from 'node:assert/strict';
import {localHeroHeight,localHeroHeightForViewport,localStageZoom,localViewOrigin,C2_BODY_PX} from '../prototypes/current/dist/local-camera.mjs';

test('local size responds to screen orientation, not what fraction of the map fits',()=>{
 assert.equal(C2_BODY_PX,112);
 assert.ok(Math.abs(localHeroHeightForViewport(393,852)-39.693)<1e-10);
 assert.ok(Math.abs(localHeroHeightForViewport(852,393)-44.016)<1e-10);
 assert.equal(localHeroHeightForViewport(1365,936),72);
 const outer={innerWidth:852,innerHeight:393},frame={innerWidth:852,innerHeight:321,top:outer};
 assert.equal(localHeroHeight(frame),localHeroHeight(outer));
 for(const [css,world,native] of [[373,660,26.4],[452,660,38],[750,660,37]]){
  assert.ok(Math.abs(localStageZoom(outer,css,world,native)*css/world*native-localHeroHeight(outer))<1e-9);
 }
});

test('follow crop holds a view anchor when possible and clamps to the map without stretching',()=>{
 const [x,y]=localViewOrigin(320,219,660,420,2.5);
 assert.ok(Math.abs((320-x)*2.5-660*.52)<1e-9);
 assert.ok(Math.abs((219-y)*2.5-420*.58)<1e-9);
 assert.deepEqual(localViewOrigin(10,12,660,420,2.5),[0,0]);
 assert.deepEqual(localViewOrigin(650,407,660,420,2.5),[396,252]);
});
