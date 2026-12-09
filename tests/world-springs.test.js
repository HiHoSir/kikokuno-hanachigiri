import assert from 'node:assert/strict';
import {test} from 'node:test';
test('the spring valley has two drops and a full-width loop without water shortcuts',async()=>{
 globalThis.location={search:'?field=springs'};
 try{
  const {studyProfile}=await import('../prototypes/current/dist/world-study/study-profile.mjs');
  const map=studyProfile();assert.equal(map?.id,'springs');
  const m=await import('../prototypes/current/dist/world-study/model.mjs');
  assert.ok(m.trip(map.start,map.goal,true)?.length>=2);
  const failures=[];
  for(const leg of m.landRoutes.filter(r=>Object.hasOwn(map.marks,r.a))){
   for(let j=1;j<leg.points.length;j++){
    const [x,z]=leg.points[j-1],[u,v]=leg.points[j],a=u-x,b=v-z,len=Math.hypot(a,b);
    for(let i=0;i<10;i++)for(const side of [-.27,0,.27]){
     const px=x+i*a/10-b/len*side,pz=z+i*b/10+a/len*side,qx=px+.05*a/len,qz=pz+.05*b/len;
     if(!m.canTraverse(px,pz,qx,qz)||!m.canTraverse(qx,qz,px,pz))failures.push({from:leg.a,px,pz});
    }
   }
  }
  assert.deepEqual(failures,[]);
  assert.ok(m.support(104.2,38.95)-m.support(104.32,40.45)>.18,'upper drop');
  assert.ok(m.support(104.35,41.0)-m.support(104.64,42.48)>.14,'lower drop');
  assert.equal(m.walkable(104.62,42.94),false,'deep basin');
  assert.equal(m.canTraverse(104.03,42.65,105.05,43.04),false);
  assert.ok(m.support(...m.point(map.goal))>m.support(...m.point(map.start))+.30);
  globalThis.location.search='?field=citadel';
  assert.equal(studyProfile().id,'citadel');
 }finally{delete globalThis.location;}
});
