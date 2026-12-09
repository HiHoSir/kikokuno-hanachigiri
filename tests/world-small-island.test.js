import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as normal from '../prototypes/current/dist/world-study/model.mjs';
test('study island is opt-in, isolated from the released route graph, and walkable in both directions',async()=>{
 assert.ok(normal.coast(106,48).d<0);
 assert.ok(!normal.landRoutes.some(r=>r.a.startsWith('study')));
 globalThis.location={search:'?island=study'};
 try{
  const m=await import('../prototypes/current/dist/world-study/model.mjs?v=island-test');
  const r=m.landRoutes.filter(r=>r.a.startsWith('study'));
  assert.ok(r.length>=4);
  for(const seg of r){
   assert.ok(seg.b.startsWith('study'));
   for(let i=1;i<seg.points.length;i++){
    const a=seg.points[i-1],b=seg.points[i];
    assert.ok(m.canTraverse(...a,...b)&&m.canTraverse(...b,...a),JSON.stringify({a,b}));
   }
  }
  assert.ok(m.support(...m.point('studyShelf'))>m.support(...m.point('studyBeach'))+.35);
  assert.equal(m.walkable(112.35,49.2),false);
  assert.equal(m.canTraverse(104.95,48.5,107.00,48.5),false,'cannot bypass the bridge through the stream');
  assert.equal(m.terrain(38.50,17.55),normal.terrain(38.50,17.55));
 }finally{delete globalThis.location;}
});
