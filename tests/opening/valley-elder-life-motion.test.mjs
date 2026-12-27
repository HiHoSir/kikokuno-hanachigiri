import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {decodeElder} from '../../game/valley-cast.mjs';
import {createElderLifeMotion,planElderWalk,sampleElderWalk,sampleElderInspect,sampleElderSettle,sampleElderLook,sampleElderGround} from '../../game/valley-elder-life-motion.mjs';

function elder(role) {
 const b=readFileSync(new URL('../../game/assets/valley-elder-'+(role==='farmer'?'m':'f')+'-astra.bin',import.meta.url));
 return decodeElder(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength));
}
function near(a,b,slack=1e-5){assert.ok(Math.abs(a-b)<=slack,`${a} ≠ ${b}`);}
const cases=[
 ['farmer',13643,13973,9450],
 ['host',13137,13467,9036]
];
test('only the current ASTRA assets may receive the component-specific skinning',()=>{
 for(const [role,, ,n] of cases){
  const source=elder(role),act=createElderLifeMotion(source,role);
  assert.ok(act);
  assert.equal(act.geometry.index.count,source.index.count);
  assert.deepEqual(act.geometry.attributes.color.array,source.attributes.color.array);
  const old=source.attributes.position.array.slice();
  assert.ok(act.update(sampleElderInspect(1.66,role)).contact);
  assert.deepEqual(source.attributes.position.array,old);
  assert.equal(createElderLifeMotion(source,role==='farmer'?'host':'farmer'),null);
  source.attributes.position.array[n*3]+=.003;
  assert.equal(createElderLifeMotion(source,role),null);
 }
});
test('distance-driven consecutive steps hold each planted foot in world space and return to neutral',()=>{
 for(const [role,left,right,head] of cases) {
  const src=elder(role),act=createElderLifeMotion(src,role);
  const p=planElderWalk(1.42,role),original=src.attributes.position.array;
  const triangleVertices=(from,to)=>[from,from+12,to-2];
  assert.ok(p.distance>.20&&p.step<.16);
  let prev=null;
  for(let i=0;i<=600;i++){
   const d=i*p.distance/600,pose=sampleElderWalk(p,d);
   const state=act.update(pose);
   const g=act.geometry.attributes, q=g.position.array;
   assert.ok(pose.feet.every(f=>f.y>=0)&&pose.feet.some(f=>f.planted));
   for(const [k,V] of [[0,left],[1,right]]) {
    const foot=pose.feet[k];
    for(const j of triangleVertices(V,V+330)){
     near(q[j*3],original[j*3]);
     near(q[j*3+1]-original[j*3+1],foot.y);
     near(q[j*3+2]-original[j*3+2],foot.z);
    }
    if(prev&&prev.k[k].planted&&foot.planted)near(foot.z+d,prev.k[k].z+prev.d);
   }
   assert.ok(state.knees.every(k=>k.flexion>=0&&k.flexion<1.34));
   assert.ok(state.elbows.every(k=>k.flexion>=0&&k.flexion<1.3));
   // Facial geometry is only rigidly reoriented; cheek/eye/skin geometry cannot distort.
   for(const j of [30,114,head-5]){
    const L=a=>Math.hypot(...[0,1,2].map(k=>a[j*3+k]-a[k]));
    near(L(q),L(original));
   }
   prev={d,k:pose.feet};
  }
  assert.deepEqual(act.geometry.attributes.position.array,original);
  assert.ok(Array.from(act.geometry.attributes.normal.array).every(Number.isFinite));
 }
});
test('inspection poses are bounded, use no ghost pickup, and settle both soles',()=>{
 for(const [role,L,R] of cases){
  const src=elder(role),act=createElderLifeMotion(src,role);
  assert.equal(sampleElderInspect(-1,role).contact,false);
  for(let i=0;i<200;i++){
   const p=sampleElderInspect(i*.025,role), state=act.update(p);
   const g=act.geometry.attributes.position.array;
   near(g[L*3+1],0);near(g[R*3+1],0);
   if(state.contact){
    assert.ok(state.hand[2]>.25&&state.hand[2]<.58);
    assert.ok(state.hand[1]>.45&&state.hand[1]<.76);
   }
  }
  assert.deepEqual(act.geometry.attributes.position.array,src.attributes.position.array);
  assert.equal(planElderWalk(0,role),null);
 }
});
test('a blocked step settles the lifted sole vertically without translating either foot',()=>{
 for(const [role,L,R] of cases){
  const act=createElderLifeMotion(elder(role),role),plan=planElderWalk(1.13,role);
  const moving=sampleElderWalk(plan,plan.step*.46);
  const planted=moving.feet.findIndex(v=>v.planted), lifted=1-planted;
  let old=moving.feet[lifted].y, anchor=null;
  for(let frame=0;frame<25;frame++){
   const pose=sampleElderSettle(moving,frame/70);
   act.update(pose);
   const arr=act.geometry.attributes.position.array;
   const a=[L,R].map(v=>[arr[v*3],arr[v*3+1],arr[v*3+2]]);
   if(!anchor)anchor=a;
   assert.ok(pose.feet[lifted].y<=old+1e-7);
   for(const k of [0,1]){
    near(a[k][0],anchor[k][0]);near(a[k][2],anchor[k][2]);
   }
   near(a[planted][1],0);
   old=pose.feet[lifted].y;
  }
  const stopped=sampleElderSettle(moving,.6);
  assert.ok(stopped.feet.every(f=>f.planted&&f.y===0));
  assert.equal(sampleElderSettle(moving,0),moving);
 }
});
test('look overlay turns face and shoulders only during a fully planted pause, rigid face and fixed soles and waist',()=>{
 for(const [role,L,R,head] of cases){
  const act=createElderLifeMotion(elder(role),role),p=planElderWalk(1.13,role);
  const moving=sampleElderWalk(p,p.step*.46);
  assert.equal(sampleElderLook(moving,1),moving);
  const hold=sampleElderSettle(moving,.26);
  act.update(hold);const old=act.geometry.attributes.position.array.slice();
  for(const sign of [-1,1]){
   act.update(sampleElderLook(hold,sign*2));
   const q=act.geometry.attributes.position.array;
   assert.deepEqual(q.slice(L*3,(L+330)*3),old.slice(L*3,(L+330)*3));
   assert.deepEqual(q.slice(R*3,(R+330)*3),old.slice(R*3,(R+330)*3));
   const waist=role==='farmer'?10444:10030;assert.deepEqual(q.slice(waist*3,(waist+120)*3),old.slice(waist*3,(waist+120)*3));
   for(const j of [30,114,head-5]){
    const V=b=>Math.hypot(...[0,1,2].map(k=>b[j*3+k]-b[k]));near(V(q),V(old));
   }
   const faceDelta=Math.atan2(q[0]-q[3*114],q[2]-q[3*114+2])-Math.atan2(old[0]-old[3*114],old[2]-old[3*114+2]);
   near(Math.atan2(Math.sin(faceDelta),Math.cos(faceDelta)),sign*55*Math.PI/180);
   const shoulder=role==='farmer'?10690:10280;
   assert.ok(Math.abs(q[shoulder*3+2]-old[shoulder*3+2])>.008);
  }
  act.update(sampleElderLook(hold,0));assert.deepEqual(act.geometry.attributes.position.array,old);
 }
});
test('per-foot terrain correction uses actual adopted sole centre and is bounded, never disturbs root yaw or foot XZ',()=>{
 for(const [role,L,R] of cases){
  const act=createElderLifeMotion(elder(role),role),p=planElderWalk(1.13,role);
  const hold=sampleElderSettle(sampleElderWalk(p,p.step*.46),.26);
  act.update(hold);const old=act.geometry.attributes.position.array.slice();
  const q=sampleElderGround(hold,role,(x,z)=>x<0?.034:-.24);
  assert.deepEqual(q.feet,hold.feet);
  assert.deepEqual(q.ground,[.034,-.10]);
  act.update(q);const arr=act.geometry.attributes.position.array;
  for(const [j,dy] of [[L,.034],[R,-.10]]){
   near(arr[j*3+1]-old[j*3+1],dy);
   near(arr[j*3],old[j*3]);near(arr[j*3+2],old[j*3+2]);
  }
 }
});
test('interrupted harvest can acknowledge a visitor while its reaching hand and attached fruit stay put',()=>{
 for(const [role,L,R,head] of cases){
  const act=createElderLifeMotion(elder(role),role),pose=sampleElderInspect(1.66,role);
  const before=act.update(pose),old=act.geometry.attributes.position.array.slice();
  for(const a of [-1,1]){
   const viewed=act.update(sampleElderLook(pose,a)),now=act.geometry.attributes.position.array;
   assert.deepEqual(viewed.hand,before.hand);
   assert.equal(viewed.contact,before.contact);
   assert.deepEqual(now.slice(L*3,(L+660)*3),old.slice(L*3,(L+660)*3));
   const j=114,V=b=>Math.hypot(...[0,1,2].map(k=>b[j*3+k]-b[k]));near(V(now),V(old));
   assert.ok(Math.abs(now[0]-old[0])>.01);
  }
 }
});
