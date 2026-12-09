import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as base from '../prototypes/current/dist/world-study/model.mjs';
const impl='../prototypes/current/dist/world-study/ridge-form.mjs';

test('the pass relief is one continuous surface, localized away from village and lake',async()=>{
 const {ridgeForm}=await import(impl);
 const H=(x,z)=>ridgeForm(x,z,base.terrain(x,z),base.pathInfo(x,z).d);
 assert.equal(H(29,24),base.terrain(29,24));
 assert.equal(H(38.5,17.55),base.terrain(38.5,17.55));
 assert.ok(H(34.95,14.1)>H(37.9,14.1)+.46);
 assert.ok(H(38.10,14.6)>H(39.7,16.4)+.09);
 for(let x=31.5;x<42.55;x+=.067){
  const v=H(x,14.1),next=H(x+.012,14.1);
  assert.ok(Number.isFinite(v)&&Math.abs(v-next)<.035,'height is continuous');
 }
});

test('real movement climbs the replacement trail in both directions and cannot cut straight over the escarpment',async()=>{
 globalThis.location={search:'?route=ridge'};
 try{
  const world=await import('../prototypes/current/dist/world-study/model.mjs?v=ridge-physics-test');
  const route=world.landRoutes.find(r=>r.a==='autumn'&&r.b==='pass');
  assert.ok(world.terrain(34.95,14.1)>base.terrain(34.95,14.1)+.12);
  assert.ok(route.points.slice(1).every((p,i)=>world.canTraverse(...route.points[i],...p)&&world.canTraverse(...p,...route.points[i])));
  assert.ok(world.canTraverse(38.10,14.60,37.70,13.95));
  assert.equal(world.canTraverse(38.10,14.6,34.1,14.6),false);
  assert.equal(world.terrain(49,22),base.terrain(49,22));
 }finally{delete globalThis.location;}
});
