import {test} from 'node:test';
import assert from 'node:assert/strict';
import {landRoutes,canTraverse,walkable,pathInfo} from '../prototypes/current/dist/world-study/model.mjs';
import {landSample} from '../prototypes/current/dist/world-study/landform.mjs';
const load=()=>import('../prototypes/current/dist/world-study/pass-route-ink.mjs');
test('slope tread starts on the real route, above the village and before the pass',async()=>{
 const {PASS_APPROACH,passTread}=await load();
 const route=landRoutes.find(r=>r.a==='autumn'&&r.b==='pass');
 assert.ok(walkable(...PASS_APPROACH));
 assert.ok(canTraverse(...PASS_APPROACH,...route.points[4]));
 assert.ok(route.points.slice(1).every((p,i)=>canTraverse(...route.points[i],...p)&&canTraverse(...p,...route.points[i])));
 assert.ok(passTread(...PASS_APPROACH,pathInfo(...PASS_APPROACH).d,true)>.5);
 assert.equal(passTread(33.65,14.36,.1,false),0);
 assert.equal(passTread(45,14.36,.03,true),0);
});
test('visible cliff footprints are confined to the existing blocked mountain face',async()=>{
 const {mountainScarp}=await load();
 const faces=mountainScarp(walkable,landSample);
 assert.ok(faces.length>=24&&faces.length<200);
 for(const face of faces){
  assert.ok(face.points.every(p=>p.every(Number.isFinite)));
  const [a,b,c]=face.points;
  for(let i=0;i<=5;i++)for(let j=0;j<=5-i;j++){
   const u=i/5,v=j/5,q=(k)=>a[k]*(1-u-v)+b[k]*u+c[k]*v;
   assert.equal(walkable(q(0),q(2)),false);
  }
 }
 assert.ok(walkable(34.38,14.40));
 assert.ok(!canTraverse(35.4,14.4,33.7,14.4));
});


test('slate at the approach lip follows the swept-foot stop, not the remote summit',async()=>{
 const {passToeStops,passToe}=await load();
 const stops=passToeStops(canTraverse);
 assert.ok(stops.length>=13);
 for(const [x,z] of stops){
  assert.equal(canTraverse(x,z,x-.035,z),false);
  assert.ok(passToe(x-.095,z,stops)>.9);
 }
 assert.equal(passToe(36.5,14.49,stops),0);
});
