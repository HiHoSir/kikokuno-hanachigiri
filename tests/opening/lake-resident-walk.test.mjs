import test from 'node:test';
import assert from 'node:assert/strict';
import {inflateSync} from 'node:zlib';
import {readFileSync} from 'node:fs';
import * as T from '../../game/assets/three.mjs';
import * as motion from '../../game/lake-resident-walk.mjs';
import {LAKE_RESIDENTS,lakeResidentsFor} from '../../game/lake-residents.mjs';
import {lakeAction,walkable,OBSERVE} from '../../game/lakeside.mjs';
import {buildLakeside} from '../../game/lakeside-scene.mjs';

const bytes=name=>readFileSync(new URL('../../game/assets/lake-'+name,import.meta.url));
test('all adopted residents have a genuine closed-loop leg and arm animation with a standing reference',()=>{
 for(const {asset} of LAKE_RESIDENTS){
  const clip=motion.decodeResidentWalk(inflateSync(bytes(asset+'-walk.bin.z')));
  const mesh=bytes(asset+'-uv.bin'),n=mesh.readUInt32LE(4);
  assert.equal(clip.vertices,n);
  assert.equal(clip.frames,12);
  assert.ok(clip.offsets.every(Number.isFinite));
  assert.ok(clip.offsets.slice(0,n*3).every(x=>x===0));
  let leg=0,arms=0,i=4*n*3;
  for(let v=0;v<n;v++){
   const x=mesh.readInt16LE(12+v*10)/8192,y=mesh.readInt16LE(14+v*10)/8192;
   if(y<.25&&Math.abs(clip.offsets[i+3*v+2])>.05)leg++;
   if(y>.48&&y<1.02&&Math.abs(x)>.15&&Math.abs(clip.offsets[i+3*v+2])>.022)arms++;
  }
  assert.ok(leg>100&&arms>30,asset+' articulates legs and arms');
 }
});
test('patrols stay on dry walkable ground in the ordinary maps, finish a crossing, and stop by the player',()=>{
 for(const soft of [false,true]){
  const world=new T.Scene();Object.assign(world.userData,{lakeFrontEntry:true,lakeCarpentry:true,lakeExteriors:true,lakeJoinery:true,lakeInnDetail:true,sawaneRegional:true});
  const s=buildLakeside(world,soft,true,false);
  for(const actor of lakeResidentsFor(true)){
   const to=motion.LAKE_PATROL[actor.id]?.end;
   if(actor.id==='waterwheel-worker'){assert.equal(to,undefined);assert.equal(motion.startPatrol(actor),null);continue;}
   assert.ok(to,actor.id+' still walks');
   let reached=false,p=motion.startPatrol(actor);
   for(let i=0;i<375;i++){
    motion.stepPatrol(p,.04,undefined,(a,b)=>walkable(b.x,b.z,.21)&&!s.obstacles.blocks(a.x,a.z,b.x,b.z,.21));
    assert.ok(walkable(p.x,p.z,.21),actor.id);
    reached||=Math.hypot(to.x-p.x,to.z-p.z)<.02;
   }
   assert.ok(reached,actor.id+' reaches the far end of its lane');
   const here={x:p.x+.1,z:p.z};
   const old={x:p.x,z:p.z};
   motion.stepPatrol(p,.04,here,()=>true);
   assert.deepEqual({x:p.x,z:p.z},old);
  }
 }
});
test('villagers do not set off together on arrival, later turns, or after a conversation',()=>{
 const cast=lakeResidentsFor(true).map(actor=>({id:actor.id,patrol:motion.startPatrol(actor)})).filter(a=>a.patrol);
 const pacer=motion.createPatrolPacer(), history=[], waits=new Map();
 const dt=.05, duration=70;
 for(let i=0;i<duration/dt;i++){
  const now=i*dt,paused=now>=22&&now<24;
  pacer.tick(dt);
  for(const {id,patrol} of cast){
   const moving=patrol.travel>0,goal=patrol.goal;
   pacer.step(patrol,dt,null,()=>true,paused);
   if(!moving&&patrol.travel>0)history.push({id,now});
   if(goal!==patrol.goal)waits.set(id,patrol.wait);
   if(paused)assert.equal(patrol.travel,0);
  }
 }
 for(const {id} of cast)assert.ok(history.filter(x=>x.id===id).length>=4,id+' keeps walking');
 assert.ok(new Set(waits.values()).size>2,'different people linger for different amounts of time');
 for(let i=1;i<history.length;i++)assert.ok(history[i].now-history[i-1].now>=.5-1e-6,JSON.stringify(history.slice(i-1,i+1)));
});
test('moving villagers talk from their current locations and the new waterwheel worker cannot mask the clue',()=>{
 const cast=lakeResidentsFor(true);assert.equal(cast.length,5);
 const mill=cast.find(actor=>actor.id==='waterwheel-worker');assert.ok(mill);
 assert.ok(!lakeResidentsFor('prior-face').some(actor=>actor.id==='waterwheel-worker'));
 const p={x:8,z:-25};
 const current=new Map([['hamlet',p]]);
 assert.equal(lakeAction(p,true,current)?.id,'hamlet');
 assert.notEqual(lakeAction(LAKE_RESIDENTS[0].approach,true,current)?.id,'hamlet');
 assert.equal(lakeAction(OBSERVE,true)?.id,'upstream');
});
