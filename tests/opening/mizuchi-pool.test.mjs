import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import * as lake from '../../game/lakeside.mjs';
import {buildLakeside} from '../../game/lakeside-scene.mjs';
import {loadSuspend,writeSuspend,SUSPEND_KEY} from '../../game/suspend.mjs';

test('a visible old path branches from the existing bridge approach to a safe viewing bank at the upstream pool',()=>{
 const {MIZUCHI_TRAIL:trail,MIZUCHI_LOOK:look,MIZUCHI_POOL:pool}=lake;
 assert.ok(trail.length>=5&&pool.x<trail[0][0]-10);
 assert.ok(lake.walkable(look.x,look.z));
 assert.equal(lake.walkable(pool.x,pool.z),false,'deep pool is never walkable');
 assert.equal(lake.lakeAction(look,true)?.id,'mizuchi-pool');
 const last=trail.at(-1);assert.ok(Math.hypot(last[0]-look.x,last[1]-look.z)<1.2);
 for(const soft of [false,true]){
  const scene=new T.Scene();Object.assign(scene.userData,{lakeFrontEntry:true,lakeCarpentry:true,lakeExteriors:true,lakeJoinery:true,lakeInnDetail:true,sawaneRegional:true,natureCraft:true});
  const stage=buildLakeside(scene,soft,true,false);
  const points=[...trail.map(([x,z])=>({x,z})),look];
  for(const route of [points,points.slice().reverse()]){
   let pos={...route[0]};
   for(const target of route.slice(1)){
    for(let i=0;i<300&&Math.hypot(target.x-pos.x,target.z-pos.z)>.035;i++){
     const dx=target.x-pos.x,dz=target.z-pos.z,d=Math.hypot(dx,dz);
     const travel=lake.stepLake(pos,dx/d,dz/d,Math.min(.08,d),stage.obstacles);
     assert.ok(travel>.001,'trail blocked at '+JSON.stringify(pos));
    }
    assert.ok(Math.hypot(target.x-pos.x,target.z-pos.z)<.06);
   }
  }
 }
});
test('old save data is compatible and suspension at the new bank remembers the first encounter',()=>{
 const data=new Map(),disk={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 const base={zone:'lake',x:lake.MIZUCHI_LOOK.x,z:lake.MIZUCHI_LOOK.z,face:[0,-1],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:false};
 assert.ok(writeSuspend(disk,base));
 assert.deepEqual(loadSuspend(disk),base);
 assert.ok(writeSuspend(disk,{...base,mizuchiSeen:true}));
 assert.deepEqual(loadSuspend(disk),{...base,mizuchiSeen:true});
 assert.equal(writeSuspend(disk,{...base,mizuchiSeen:'yes'}),false);
});

test('the first encounter reveals itself progressively, repeat dialogue stays short and the cause is not decided yet',async()=>{
 const {mizuchiBeat,mizuchiReveal}=await import('../../game/mizuchi-encounter.mjs');
 for(const heard of [true,false]){
  const pages=mizuchiBeat(false,heard);
  assert.ok(pages.some(([name])=>name==='蛟'));
  assert.ok(pages.some(([name,line])=>name==='緋月'&&line.includes('里の人')));
 }
 assert.equal(mizuchiBeat(true,true).length,1);
 assert.equal(mizuchiReveal(false,5000),0);
 assert.equal(mizuchiReveal(true,0),0);
 assert.ok(mizuchiReveal(true,700)>0&&mizuchiReveal(true,700)<1);
 assert.equal(mizuchiReveal(true,2000),1);
 assert.equal(mizuchiReveal(true,0,true),1);
});
