import assert from 'node:assert/strict';
import {test} from 'node:test';

test('the cape path is wide enough to be walked by hand, not only down the centerline',async()=>{
 globalThis.location={search:'?field=cape&extent=highland'};
 try{
  const m=await import('../prototypes/current/dist/world-study/model.mjs');
  const h=await import('../prototypes/current/dist/world-study/highland-form.mjs');
  const blocked=[];let samples=0;
  for(const r of m.landRoutes.filter(r=>r.a.startsWith('cape'))){
   for(let i=1;i<r.points.length;i++){
    const [x,z]=r.points[i-1],[b,c]=r.points[i],u=b-x,v=c-z,len=Math.hypot(u,v);
    for(let n=1;n<=9;n++)for(const shoulder of [-.28,.28]){
     const t=n/10, px=x+u*t-v/len*shoulder,pz=z+v*t+u/len*shoulder;
     if(h.track(px,pz).d>.30)continue;
     const qx=px+.06*u/len,qz=pz+.06*v/len;
     samples++;
     if(!m.canTraverse(px,pz,qx,qz)||!m.canTraverse(qx,qz,px,pz))blocked.push({from:r.a,to:r.b,px,pz});
    }
   }
  }
  assert.ok(samples>800);
  assert.deepEqual(blocked,[],'painted shoulders must stay traversable, including switchbacks and both wet banks');
  assert.equal(m.walkable(99.21,39.45),false,'wetland water remains solid');
  assert.equal(m.walkable(108.31,48.96),false,'tide pool remains solid');
  assert.equal(m.canTraverse(97.35,37.45,98.74,38.29),false,'highland face is not a shortcut');
  // Walking squarely east into this shallow bank used to stop, even
  // though an uphill tangent remained clear.
  const a={...m.player('capeLake'),x:99.55,z:40.38},b={...a};
  assert.equal(m.step(a,.06,0,false),false);
  assert.equal(m.step(b,.06,0,true),true);
  assert.ok(b.x>a.x&&b.z!==a.z);
  assert.ok(b.dist<=m.groundDistance(.06,0));
  assert.ok(m.canTraverse(a.x,a.z,b.x,b.z)&&m.canTraverse(b.x,b.z,a.x,a.z));
  const y=h.heightAt(96.74,39.21);
  assert.ok(Math.abs(y-h.heightAt(96.765,39.21))<.020&&Math.abs(y-h.heightAt(96.74,39.235))<.020,'no discontinuity between the switchback and its shoulder');
 }finally{delete globalThis.location;}
});
