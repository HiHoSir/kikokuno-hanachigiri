import {test} from 'node:test';
import assert from 'node:assert/strict';
import {canWalk,step,house,shrine,route,streamX,bands,paddyGauge,paddyLip} from '../../game/world.mjs';
import {foundations,seatedTerrain,surfaceHeight,meshGroundHeight,terrainGrid} from '../../game/foundation.mjs';
import {resolveValleyInteraction} from '../../game/valley-interaction.mjs';
import {sampleOpening} from '../../game/opening.mjs';
import {buildObstacleIndex} from '../../game/walk-obstacles.mjs';

test('porch boards support the feet across their actual outer lip; stairs preserve a walkable approach',()=>{
 const f=foundations.house;
 assert.equal(surfaceHeight(house.x,f.front+.465),f.porch-.001);
 const p={x:house.x,z:f.treads[0].near+.20};
 for(let i=0;i<70;i++)step(p,0,-1,.024);
 assert.ok(p.z<f.front+.47&&p.z>f.front);
 assert.equal(surfaceHeight(p.x,p.z),f.porch-.001);
});
test('the stone plinth at the shrine and the house side do not accept afoot overlap',()=>{
 const sf=foundations.shrine,hf=foundations.house;
 assert.equal(canWalk(shrine.x,sf.front+sf.ez-shrine.d*.5+.10),false);
 assert.equal(canWalk(house.x-hf.ex-.10,house.z),false);
});
test('both player heights use the rendered ground triangle, including at the sloped bank',()=>{
 for(const cell of [terrainGrid(true),terrainGrid(false)]){
  for(const [x,z] of [[12.1,5.2],[3,1],[-9,11]]){
   const x0=-27+Math.floor((x+27)/cell)*cell,z0=-24+Math.floor((z+24)/cell)*cell;
   const u=(x-x0)/cell,v=(z-z0)/cell,a=seatedTerrain(x0,z0).y,c=seatedTerrain(x0+cell,z0+cell).y;
   const y=u>=v?a*(1-u)+seatedTerrain(x0+cell,z0).y*(u-v)+c*v:a*(1-v)+seatedTerrain(x0,z0+cell).y*(v-u)+c*u;
   assert.ok(Math.abs(meshGroundHeight(x,z,cell)-y)<1e-9);
   assert.ok(Math.abs(surfaceHeight(x,z,cell)-y)<1e-9);
  }
 }
});
test('running cannot cross a sizeable rock or tree trunk, either along or across its cell boundary',()=>{
 const index=buildObstacleIndex([{x:-7,z:13,rx:.30,rz:.5,angle:.24},{x:-3,z:9,rx:.24,rz:.24}]);
 const p={x:-7,z:14.4};
 step(p,0,-1,6,'ink',index);
 assert.ok(p.z>13.55&&p.z<13.75,p.z);
 const q={x:-4,z:9};
 step(q,1,0,4,'toon',index);
 assert.ok(q.x>=-3.45&&q.x<=-3.37,q.x);
});

test('steep wooded slopes enclose both sides without intruding into the terrace path or brook',()=>{
 for(const x of [-25,23])for(const z of [-10,0,12]) {
  assert.equal(seatedTerrain(x,z).type,'hillside');
  assert.ok(seatedTerrain(x,z).rise>3);
 }
 for(const [x,z] of route)assert.equal(canWalk(x,z),true);
 for(const z of [-8,-3,0,5])assert.equal(seatedTerrain(streamX(z),z).type,'stream');
});

test('both map styles keep interactive destinations linked with the rendered rock and tree layouts',async()=>{
 const T=await import('../../game/assets/three.mjs');
 const {build}=await import('../../game/scene.mjs');
 const {spawn,interact}=await import('../../game/world.mjs');
 const {valleyAssetFor}=await import('./valley-audit-assets.mjs');
 const {decodeElder}=await import('../../game/valley-cast.mjs');
 const load=T.TextureLoader.prototype.load;
 T.TextureLoader.prototype.load=()=>new T.Texture();
 try{
  const elders=Object.fromEntries(['farmer','host'].map(role=>[role,decodeElder(valleyAssetFor(role))]));
  for(const soft of [true,false])for(const ink of [true,false])for(const openingStory of [false,true]){
   const scene=new T.Scene(),variant=ink?'ink':'toon',stage=build(scene,soft,ink,elders,true,openingStory);
   if(openingStory){
    assert.ok(scene.getObjectByName('veranda-tea-tray'));
    assert.ok(scene.getObjectByName('old-waystone'));
    let last=sampleOpening(14.5,1.7).arrival;
    assert.equal(stage.obstacles.blocks(last.x,last.z,last.x,last.z),false);
    for(let t=14.54;t<22;t+=.04){
     const p=sampleOpening(t,1.7).arrival;
     assert.equal(stage.obstacles.blocks(last.x,last.z,p.x,p.z),false,JSON.stringify({soft,ink,t,p}));
     last=p;
    }
   }
   const visit=[{...spawn}],seen=new Set(),reached=new Set(),actions=new Set(),stride=.27;
   for(let i=0;i<visit.length;i++){
    const p=visit[i];
    const where=interact(p);if(where)reached.add(where.id);
    for(const state of ['unmet','asked','helped']){
     const pick=resolveValleyInteraction(p,{cast:stage.castPositions,story:openingStory,state});
     if(pick)actions.add(pick.id);
    }
    if(openingStory)for(const tea of ['invited','heard']){
     const pick=resolveValleyInteraction(p,{cast:stage.castPositions,story:true,state:'helped',tea});
     if(pick)actions.add(pick.id);
    }
    if(Math.hypot(p.x-8,p.z+8.28)<.34)reached.add('porch');
    for(const [dx,dz] of [[1,0],[0,1],[-1,0],[0,-1]]){
     const k=Math.round((p.x+dx*stride-spawn.x)/stride)+','+Math.round((p.z+dz*stride-spawn.z)/stride);
     if(seen.has(k))continue;
     const q={...p};
     const distance=step(q,dx,dz,stride,variant,stage.obstacles,stage.castPositions);
     if(distance<stride-.015)continue;
     seen.add(k);visit.push(q);
    }
   }
   assert.deepEqual([...actions].sort(),openingStory?['farmer','help-gate','host','mirror','tea','trail-stone','valley-exit','water']:['farmer','help-gate','host','mirror','water']);
   assert.ok(stage.obstacles.size>100,'includes actual scene solids');
   assert.deepEqual([...reached].sort(),['house','mirror','porch','sluice'],JSON.stringify({soft,ink,openingStory,count:visit.length}));
   // Check actual tilted terrain triangles, not just the analytical height.
   scene.traverse(m=>{
    if(!m.isMesh)return;
    const color=m.geometry.getAttribute('color');
    if(color)assert.ok(color.array.every(Number.isFinite),'a scenery material has invalid vertex colors');
   });
   const ground=scene.children.filter(m=>m.userData.surface);
   const ray=new T.Raycaster();
   for(const [x,z] of [[-8,15],[-6.1,11.7],[2,1],[12.1,5.2]]){
    ray.set(new T.Vector3(x,30,z),new T.Vector3(0,-1,0));
    const [hit]=ray.intersectObjects(ground,false);
    assert.ok(hit&&Math.abs(hit.point.y-meshGroundHeight(x,z,terrainGrid(soft)))<.0001);
   }
  }
 } finally {T.TextureLoader.prototype.load=load;}
});

test('terraces have continuous straight lips and chamfered corners rather than an oval',()=>{
 for(const b of bands){
  const start=paddyLip(b,-.50),mid=paddyLip(b,0),end=paddyLip(b,.50),cut=paddyLip(b,.98);
  assert.ok(Math.abs((start[1]+end[1])*.5-mid[1])<.001);
  assert.ok(Math.abs(paddyGauge(b,...end)-.982)<1e-9);
  assert.ok(Math.abs(paddyGauge(b,...cut)-.982)<1e-9);
  assert.ok(paddyGauge(b,b.x+b.w*.8,b.z+b.h*.52)<.86);
 }
});
