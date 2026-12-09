import assert from 'node:assert/strict';
import {test} from 'node:test';
import {studyProfile} from '../prototypes/current/dist/world-study/study-profile.mjs';
import {cameras} from '../prototypes/current/dist/webgl/camera.mjs';
import {curveIslandHeight} from '../prototypes/current/dist/world-study/globe.mjs';
const area=p=>{let n=0;for(let z=28;z<56;z+=.25)for(let x=88;x<116;x+=.25)if(p.coast(x,z)>0)n++;return n;};
test('expanded cape preserves the south, more than doubles land area, and connects real high ground',async()=>{
 globalThis.location={search:'?field=cape'};
 try{
  const original=studyProfile();
  globalThis.location.search='?field=cape&extent=highland';
  const wide=studyProfile();
  assert.ok(area(wide)>area(original)*2);
  assert.equal(wide.heightAt(103.44,51.85),original.heightAt(103.44,51.85));
  const m=await import('../prototypes/current/dist/world-study/model.mjs?v=test-highland');
  const route=m.trip('capeStart','capeHigh',true);
  assert.ok(route?.length>=4);
  for(const r of m.landRoutes.filter(r=>r.a.startsWith('cape'))){
   for(let i=1;i<r.points.length;i++){
    const a=r.points[i-1],b=r.points[i];
    assert.ok(m.canTraverse(...a,...b)&&m.canTraverse(...b,...a),r.a+' → '+r.b+' '+JSON.stringify({a,b}));
    assert.equal(curveIslandHeight(cameras.islandHighland,m.X(a[0]),m.Z(a[1])),0);
   }
  }
  assert.ok(m.support(...m.point('capeHigh'))>m.support(...m.point('capeGlen'))+.43);
  assert.equal(m.walkable(99.21,39.45),false,'lake water');
  assert.equal(m.canTraverse(97.35,37.45,98.74,38.29),false,'the rock face is not a shortcut');
 }finally{delete globalThis.location;}
});
