import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../../game/earth-journey.mjs';
import * as W from '../../game/overland.mjs';
import {FAR_WORLD_START} from '../../game/lake-voyage.mjs';
const delta=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
test('pottery country lies substantially farther from the landing, with a separate mine entrance',()=>{
 assert(delta(E.EARTH_WORLD_GATE,FAR_WORLD_START)>26);
 assert(delta(E.CLAY_WORLD_GATE,E.EARTH_WORLD_GATE)>9);
 assert.equal(E.earthTravelAt('world',E.CLAY_WORLD_GATE,true,[0,-1],true,false)?.map,'clay');
 assert.equal(E.earthTravelAt('clay',E.CLAY_ENTRY,true,[0,1],true,false)?.map,'world');
 assert(!E.earthTravelAt('earth',E.CLAY_GATE,true,[0,-1],true,false));
});
test('the field fissure is actual lowered terrain and divides the reachable land until the flower bond',()=>{
 const z=-9,x=W.worldCrackCenter(z);
 assert(W.geography(x,z,false,true).y-W.geography(x,z,false,false).y>3);
 assert(!W.overlandWalkable(x,z,.16,false,false));
 assert(!W.overlandWalkable(E.EARTH_NEXT_GATE.x,E.EARTH_NEXT_GATE.z,.16,false,false));
 assert(W.overlandWalkable(x,z,.16,false,true));
 assert(W.overlandWalkable(E.EARTH_NEXT_GATE.x,E.EARTH_NEXT_GATE.z,.16,false,true));
 assert(!E.earthTravelAt('world',E.EARTH_NEXT_GATE,true,[1,0],true,false));
 assert.equal(E.earthTravelAt('world',E.EARTH_NEXT_GATE,true,[1,0],true,true)?.map,'windfield');
 assert.deepEqual(E.earthTravelAt('world',E.EARTH_NEXT_GATE,true,[1,0],true,true)?.position,E.EARTH_WIND_START);
});
test('the cave is a long narrowing passage into an enlarged rock chamber',()=>{
 assert(delta(E.CLAY_ENTRY,E.GUARDIAN_AT)>32);
 assert(E.earthTerrain('clay',0,20).wall<1);
 assert(E.earthTerrain('clay',5,20).wall>5);
 assert(E.earthTerrain('clay',10,-20).wall>4);
 assert(E.earthWalkable('clay',0,20));
});
test('actual field scenes allow the mine and village from the dock but deny every route across the fissure until restoration',async()=>{
 const T=await import('../../game/assets/three.mjs'),{buildOverland}=await import('../../game/overland-scene.mjs');
 for(const soft of [true,false]){
  const scene=new T.Scene();Object.assign(scene.userData,{sawaneRegional:true,natureCraft:true});
  const stage=buildOverland(scene,soft,true,false);
  for(const restored of [false,true]){
   stage.setResolved(restored);const step=.40,seen=new Set(),cells=new Set(),start=FAR_WORLD_START,q=[[Math.round(start.x/step),Math.round(start.z/step)]];
   for(let i=0;i<q.length;i++){
    const [ix,iz]=q[i],k=ix+','+iz,x=ix*step,z=iz*step;
    if(seen.has(k))continue;seen.add(k);
    if(!W.overlandWalkable(x,z,.16,false,restored)||stage.obstacles.blocks(x,z,x,z,.18))continue;
    cells.add(k);
    for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]])q.push([ix+dx,iz+dz]);
   }
   const near=p=>[...cells].some(k=>{const [x,z]=k.split(',').map(Number);return Math.hypot(x*step-p.x,z*step-p.z)<(p.r??.65);});
   for(const p of [E.EARTH_WORLD_GATE,E.CLAY_WORLD_GATE,E.CLAY_WORLD_RETURN,E.EARTH_WORLD_CRACK])assert(near(p),JSON.stringify(p));
   assert.equal(near(E.EARTH_NEXT_GATE),restored);
   assert.equal(scene.getObjectByName('world-earth-fissure').visible,!restored);
   assert.equal(scene.getObjectByName('world-earth-restored').visible,restored);
   assert.equal(scene.getObjectByName('world-fissure-rock-strata').visible,!restored);
   assert.equal(stage.height(W.worldCrackCenter(-9),-9),W.overlandFloor(W.worldCrackCenter(-9),-9,W.overlandGrid(soft),restored));
  }
 }
});
test('mine galleries have two optional supply pockets, solid partitions and separate approaches to guardian',()=>{
 assert(E.earthTerrain('clay',-5,10).wall>4);
 assert(!E.earthWalkable('clay',-5,10));
 assert(E.earthWalkable('clay',-8,13));
 assert(E.earthWalkable('clay',9,13));
 for(const c of E.CLAY_CACHES)assert(E.earthWalkable('clay',c.x,c.z));
});
test('dungeon supply caches are one-time, and a full item inventory does not consume the cache',async()=>{
 const {claimClayCache}=await import('../../game/clay-dungeon.mjs');
 const cash=claimClayCache('clay-money',[],0,2);
 assert.equal(cash.money,24);assert.deepEqual(cash.handled,['clay-money']);
 assert.equal(claimClayCache('clay-money',cash.handled,cash.money,2).money,24);
 assert.equal(claimClayCache('clay-dumpling',[],20,2).status,'full');
 const food=claimClayCache('clay-dumpling',[],20,1);assert.equal(food.items,2);assert.deepEqual(food.handled,['clay-dumpling']);
});
test('both mining galleries and boss are reachable with actual cave props and spawn viable shared-system encounters',async()=>{
 const T=await import('../../game/assets/three.mjs'),{buildEarthScene}=await import('../../game/earth-scene.mjs'),{clayEncounterSite}=await import('../../game/clay-dungeon.mjs');
 for(const soft of [false,true]){
  const stage=buildEarthScene(new T.Scene(),'clay',soft),step=.33,seen=new Set(),cells=new Set(),start=E.CLAY_START,q=[[Math.round(start.x/step),Math.round(start.z/step)]];
  let combat=null;
  for(let i=0;i<q.length;i++){
   const [ix,iz]=q[i],k=ix+','+iz,x=ix*step,z=iz*step;
   if(seen.has(k))continue;seen.add(k);
   if(!E.earthWalkable('clay',x,z)||stage.obstacles.blocks(x,z,x,z,.18))continue;
   cells.add(k);if(!combat&&z>6&&z<20)combat=clayEncounterSite({x,z},[0,-1],stage);
   for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]])q.push([ix+dx,iz+dz]);
  }
  for(const p of [...E.CLAY_CACHES,E.GUARDIAN_LOOK,E.CLAY_SITE,E.CLAY_TRACE,E.CLAY_ENTRY])assert([...cells].some(k=>{const [x,z]=k.split(',').map(Number);return Math.hypot(x*step-p.x,z*step-p.z)<p.r;}),JSON.stringify(p));
  assert(combat?.repeatable);assert(['moguri','nurikabe','crab','kawahime'].includes(combat.enemy));assert(combat.zone==='clay');
  stage.setHandled(['clay-money']);assert.equal(stage.setHandled!==undefined,true);
 }
});
test('old saves and world saves preserve the resolved state and one-time dungeon treasures',async()=>{
 const {writeSuspend,loadSuspend}=await import('../../game/suspend.mjs');
 const base={zone:'world',face:[1,0],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:true,mizuchiSeen:true,mizuchiResolved:true,lakeCrossed:true,handled:['mizuchi-boss','clay-money'],heart:150,money:50};
 let str;const disk={getItem:()=>str,setItem:(k,v)=>{str=v;}};
 assert(!writeSuspend(disk,{...base,...E.EARTH_NEXT_RETURN}));
 const restored={...base,...E.EARTH_NEXT_RETURN,earthSeen:true,earthResolved:true,handled:[...base.handled,E.EARTH_BOSS]};
 assert(writeSuspend(disk,restored));assert.deepEqual(loadSuspend(disk),restored);
 const old={...base,zone:'clay',x:0,z:3,version:1};str=JSON.stringify(old);
 const migrated=loadSuspend(disk);assert(migrated);assert(E.earthWalkable('clay',migrated.x,migrated.z));assert(migrated.handled.includes('clay-money'));
});
test('fixed world camera clears the expanded playable landscape before and after repair',()=>{
 for(const restored of [false,true])for(const soft of [true,false])for(const aspect of [.46,2.16]){
  const h=(x,z)=>W.overlandFloor(x,z,W.overlandGrid(soft),restored);
  for(let z=-28;z<21;z+=1)for(let x=31;x<W.WORLD_EAST_LIMIT;x+=1){
   if(!W.overlandWalkable(x,z,.16,false,restored))continue;
   const y=h(x,z),pose=W.lookOverland({x,z},y,aspect);
   for(let n=1;n<=16;n++){
    const t=n/16,xx=x+(pose.eye[0]-x)*t,zz=z+(pose.eye[2]-z)*t,line=y+.95+(pose.eye[1]-y-.95)*t;
    assert(line>=h(xx,zz)+.27,`blocked: ${x},${z}`);
   }
  }
 }
});
test('closer world camera clears the narrow eastern slopes at half-meter sampling',()=>{
 for(const repaired of [false,true])for(const soft of [true,false])for(const aspect of [.46,2.16]){
  const h=(x,z)=>W.overlandFloor(x,z,W.overlandGrid(soft),repaired);
  for(let z=1;z<=5;z+=.5)for(let x=36;x<=42;x+=.5){
   if(!W.overlandWalkable(x,z,.16,false,repaired))continue;
   const y=h(x,z),pose=W.lookOverland({x,z},y,aspect);
   for(let n=1;n<=32;n++){
    const t=n/32,xx=x+(pose.eye[0]-x)*t,zz=z+(pose.eye[2]-z)*t,line=y+.95+(pose.eye[1]-y-.95)*t;
    assert(line>=h(xx,zz)+.27,`blocked: ${x},${z}`);
   }
  }
 }
});
test('a foreground cavern rock fades instead of hiding the player and restores when the player moves',async()=>{
 const T=await import('../../game/assets/three.mjs'),{buildEarthScene}=await import('../../game/earth-scene.mjs');
 const world=new T.Scene(),stage=buildEarthScene(world,'clay',true);
 const {localExplorationPose}=await import('../../game/walking-camera.mjs');
 const target={x:-2,z:20},pose=localExplorationPose(target,stage.height,.46),cam=new T.PerspectiveCamera();cam.position.fromArray(pose.eye);
 const rocks=[];world.traverse(o=>{if(o.name?.startsWith('cave-solid-rock-'))rocks.push(o);});
 for(let t=0;t<10;t++)stage.updateCaveOcclusion(t*.1,cam,[target]);
 assert(rocks.some(o=>o.material.opacity<.5));assert(rocks.some(o=>o.material.opacity===1));
 const safe={x:0,z:22.95};cam.position.set(safe.x,stage.height(safe.x,safe.z)+8,safe.z);
 for(let t=10;t<25;t++)stage.updateCaveOcclusion(t*.1,cam,[safe]);
 assert(rocks.every(o=>o.material.opacity===1));
});

test('hardware cavern walls blend entire obscuring sections at a common half-opacity',async()=>{
 const T=await import('../../game/assets/three.mjs'),{buildEarthScene}=await import('../../game/earth-scene.mjs');
 const {localExplorationPose}=await import('../../game/walking-camera.mjs');
 const world=new T.Scene(),stage=buildEarthScene(world,'clay',false);
 const target={x:-2,z:20},cam=new T.PerspectiveCamera();
 cam.position.fromArray(localExplorationPose(target,stage.height,.46).eye);
 for(let t=0;t<20;t++)stage.updateCaveOcclusion(t*.1,cam,[target]);
 const colors=[];world.traverse(o=>{if(o.name==='cave-fade-color'&&o.visible)colors.push(o);});
 assert.ok(colors.length>0,'foreground sections must fade');
 for(const o of colors){
  assert.equal(o.material.opacity,.46);
  const s={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#include <color_fragment>\n#include <alphatest_fragment>'};
  o.material.onBeforeCompile(s);
  assert.doesNotMatch(s.fragmentShader,/caveFocusA|caveFocusB|caveCutActive/);
 }
 const safe={x:0,z:22.95};cam.position.set(safe.x,stage.height(safe.x,safe.z)+8,safe.z);
 for(let t=20;t<40;t++)stage.updateCaveOcclusion(t*.1,cam,[safe]);
 assert.ok(colors.every(o=>!o.visible));
});
