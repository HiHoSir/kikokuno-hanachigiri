import assert from 'node:assert/strict';
import {test} from 'node:test';

test('the bamboo variant shares the spring valley and only blocks at actual stem bases',async()=>{
 globalThis.location={search:'?field=springs&grove=bamboo'};
 try{
  const {studyProfile}=await import('../prototypes/current/dist/world-study/study-profile.mjs');
  const profile=studyProfile();assert.equal(profile?.bamboo,true);
  const bamboo=profile.props.filter(o=>o.type==='bamboo');
  assert.ok(bamboo.length>14);
  const m=await import('../prototypes/current/dist/world-study/model.mjs');
  for(const p of bamboo)for(const {x,z,radius} of p.stems){
   assert.ok(profile.track(x,z).d>=.51+radius);
   assert.equal(m.walkable(x,z),false);
  }
  assert.equal(profile.props.some(p=>p.type==='ancient'),true);
  assert.equal(profile.props.some(p=>p.type==='springBroad'&&p.z<40),true);
  const oldHeight=profile.heightAt(104.62,42.94);
  const samples=[];
  for(const leg of m.landRoutes.filter(r=>r.a==='springGrove'||r.a==='springVista')){
   for(let j=1;j<leg.points.length;j++){
    const [x,z]=leg.points[j-1],[u,v]=leg.points[j],a=u-x,b=v-z,len=Math.hypot(a,b);
    for(let i=0;i<10;i++)for(const width of [-.27,0,.27]){
     const px=x+i*a/10-b/len*width,pz=z+i*b/10+a/len*width;
     const qx=px+.05*a/len,qz=pz+.05*b/len;
     if(!m.canTraverse(px,pz,qx,qz)||!m.canTraverse(qx,qz,px,pz))samples.push({from:leg.a,px,pz});
    }
   }
  }
  assert.deepEqual(samples,[]);
  globalThis.location.search='?field=springs';
  assert.equal(studyProfile().bamboo,undefined);
  assert.equal(studyProfile().heightAt(104.62,42.94),oldHeight);
 }finally{delete globalThis.location;}
});
