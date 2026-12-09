import assert from 'node:assert/strict';
import {test} from 'node:test';
test('the ominous keep is an isolated study with a wide road, real fissures and solid walls',async()=>{
 globalThis.location={search:'?field=citadel'};
 try{
  const {studyProfile}=await import('../prototypes/current/dist/world-study/study-profile.mjs');
  const map=studyProfile();assert.equal(map?.id,'citadel');
  const m=await import('../prototypes/current/dist/world-study/model.mjs');
  const tour=m.trip(map.start,map.goal,true);assert.equal(tour.length,4);
  let counted=0;const blocked=[];
  for(const leg of m.landRoutes.filter(r=>Object.hasOwn(map.marks,r.a))){
   for(let j=1;j<leg.points.length;j++){
    const [x,z]=leg.points[j-1],[u,v]=leg.points[j],a=u-x,b=v-z,len=Math.hypot(a,b);
    for(let i=0;i<10;i++)for(const offset of [-.27,0,.27]){
     const px=x+i*a/10-b/len*offset,pz=z+i*b/10+a/len*offset;
     const qx=px+.05*a/len,qz=pz+.05*b/len;counted++;
     if(!m.canTraverse(px,pz,qx,qz)||!m.canTraverse(qx,qz,px,pz))blocked.push({id:leg.a,px,pz});
    }
   }
  }
  assert.ok(counted>300);assert.deepEqual(blocked,[]);
  assert.ok(m.support(...m.point(map.goal))>m.support(...m.point(map.start))+.20);
  assert.equal(m.walkable(102.9,33.9),false,'keep wall');
  assert.equal(m.walkable(102.4,40.4),false,'open fissure');
  assert.equal(m.walkable(...m.point('keepSpan')),true,'physical basalt crossing');
  globalThis.location.search='?field=cape&extent=highland';
  assert.equal(studyProfile().id,'cape');
 }finally{delete globalThis.location;}
});
