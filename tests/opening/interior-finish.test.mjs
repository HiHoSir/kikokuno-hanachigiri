import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {makePlans} from '../../prototypes/current/dist/lake-interior-3d/plans.mjs';
import {buildInterior,lightRoom} from '../../prototypes/current/dist/lake-interior-3d/scene.mjs';
import {readFileSync} from 'node:fs';

test('shared indoor surfaces have distinct deterministic, bounded and reused textures',async()=>{
 const {interiorTexture,INTERIOR_SURFACES}=await import('../../game/interior-materials.mjs');
 assert.deepEqual(INTERIOR_SURFACES,['plank','wood','tatami','paper','plaster','fabric','stone','clay','metal','earth']);
 const hashes=new Set();
 for(const kind of INTERIOR_SURFACES){
  const texture=interiorTexture(kind),{width,height,data}=texture.image;
  assert.equal(interiorTexture(kind),texture);
  assert.equal(width,256);assert.equal(height,256);assert.equal(data.length,256*256*4);
  assert.ok(new Set(data.filter((_,i)=>i%4===0)).size>12,kind);
  assert.equal(texture.colorSpace,T.SRGBColorSpace);assert.equal(texture.wrapS,T.RepeatWrapping);
  hashes.add(Buffer.from(data).subarray(0,1024).toString('base64'));
 }
 assert.equal(hashes.size,INTERIOR_SURFACES.length);
});
test('tatami repeat count follows real room footprint, not arbitrary square texture seams',async()=>{
 const {tatamiRepeat}=await import('../../game/interior-materials.mjs');
 assert.deepEqual(tatamiRepeat(3.6,2.7),[2,3]);
 assert.deepEqual(tatamiRepeat(.75,.65),[1,1]);
});
test('shared batch keeps actual dimensions, vertex color, receiving and casting shadows',async()=>{
 const {finishInteriorBatch,interiorMaterial}=await import('../../game/interior-materials.mjs');
 const g=new T.Group();
 for(const [x,c] of [[1,0x885533],[-1,0x665544]]){
  const m=new T.Mesh(new T.BoxGeometry(),interiorMaterial('wood',c));m.position.set(x,.5,0);m.scale.set(.9,1,.4);m.castShadow=true;m.receiveShadow=true;m.userData.roomStatic=true;g.add(m);
 }
 g.updateMatrixWorld(true);const before=new T.Box3().setFromObject(g);
 const stats=finishInteriorBatch(g);assert.equal(stats.source,2);assert.equal(stats.batches,1);
 const after=new T.Box3().setFromObject(g);assert.ok(before.min.distanceTo(after.min)<1e-6);assert.ok(before.max.distanceTo(after.max)<1e-6);
 const mesh=g.children[0];assert.ok(mesh.castShadow&&mesh.receiveShadow);assert.equal(mesh.material.vertexColors,true);assert.ok(mesh.geometry.getAttribute('uv'));assert.ok(mesh.geometry.getAttribute('color'));
});
test('all six actual room models use common material batches and no new light/render target',()=>{
 const data=JSON.parse(readFileSync(new URL('../../prototypes/current/dist/home-study/plans.json',import.meta.url),'utf8'));
 for(const plan of Object.values(makePlans(data.fish,data))){
  const scene=new T.Scene();lightRoom(scene);const stage=buildInterior(scene,plan);
  assert.ok(stage.stats?.source>20,plan.id);
  assert.ok(stage.stats?.batches<stage.stats?.source/3,plan.id);
  const lights=scene.children.filter(x=>x.isLight);
  assert.equal(lights.filter(x=>x.castShadow).length,1);
  assert.equal(lights.length,3);
  assert.ok(scene.getObjectByName('interior-room-finishes'),plan.id);
  assert.ok(plan.clear(...plan.spawn));
  for(const [name,x,z] of plan.targets){assert.ok(plan.clear(x,z),name);assert.ok(plan.path(...plan.spawn,x,z).length,name);}
  if(plan.edgeWater||plan.pond){let water;scene.traverse(o=>{if(o.material?.userData?.waterFamily==='sawane')water=o;});assert.ok(water,plan.id);assert.ok(water.geometry.getAttribute('waterDepth'));stage.update(2);assert.equal(water.material.uniforms.clock.value,2);}
 }
});
test('ordinary fisherman home can be placed inland: no scenic water or sea window, porch remains reachable',()=>{
 const data=JSON.parse(readFileSync(new URL('../../prototypes/current/dist/home-study/plans.json',import.meta.url),'utf8')),plan=makePlans(data.fish,data).home;
 assert.ok(!plan.edgeWater);assert.ok(plan.windows.every(w=>w.kind!=='water'));
 assert.ok(plan.targets.every(([label])=>!label.includes('海')));
 const porch=plan.targets.find(([name])=>name==='縁側');assert.ok(porch);assert.ok(plan.clear(porch[1],porch[2]));assert.ok(plan.path(...plan.spawn,porch[1],porch[2]).length);
 assert.ok(plan.walls.filter(w=>w[4]==='rail').length>=3);
 const scene=new T.Scene();lightRoom(scene);buildInterior(scene,plan);
 let waters=0;scene.traverse(o=>{if(o.material?.userData?.waterFamily==='sawane')waters++;});assert.equal(waters,0);
});
test('the inn pond stays inside its authored movement guard and below walking grade',()=>{
 const d=JSON.parse(readFileSync(new URL('../../prototypes/current/dist/home-study/plans.json',import.meta.url),'utf8')),plan=makePlans(d.fish,d).inn;
 const scene=new T.Scene();lightRoom(scene);buildInterior(scene,plan);
 let water;scene.traverse(o=>{if(o.material?.userData?.waterFamily==='sawane')water=o;});
 const size=new T.Box3().setFromObject(water).getSize(new T.Vector3());
 assert.ok(size.x<2*plan.pond[2]*plan.scale&&size.x>plan.pond[2]*plan.scale);assert.ok(size.z<2*plan.pond[3]*plan.scale&&size.z>plan.pond[3]*plan.scale);assert.ok(new T.Box3().setFromObject(water).max.y<-.08);assert.ok(scene.getObjectByName('room-garden-ground-cutout'));
});
test('fisher veranda and all rough or boarded floors use the same actual plank joinery',async()=>{
 const {interiorFloorSurface}=await import('../../game/interior-materials.mjs');
 for(const kind of ['base','boards','rough','slats','wharf','work'])assert.equal(interiorFloorSurface(kind),'plank');
 assert.equal(interiorFloorSurface('tatami'),'tatami');assert.equal(interiorFloorSurface('earth'),'earth');
});

test('dirt work floor is a distinct compacted earth finish, not indoor wall plaster',async()=>{
 const {interiorTexture,interiorFloorSurface}=await import('../../game/interior-materials.mjs');
 assert.equal(interiorFloorSurface('earth'),'earth');
 assert.notEqual(interiorTexture('earth'),interiorTexture('plaster'));
 assert.equal(interiorFloorSurface('wood'),'plank','actual wooden floorboards display their joints');
});
test('Sawane side paper windows illuminate the floor inward, not the outside of the opening',async()=>{
 const {interiorWindowSources,interiorDaylightFactor}=await import('../../prototypes/current/dist/lake-interior-3d/scene.mjs');
 const d=JSON.parse(readFileSync(new URL('../../prototypes/current/dist/home-study/plans.json',import.meta.url),'utf8'));
 const plan=makePlans(d.fish,d)['sawane-home'],sources=interiorWindowSources(plan).filter(q=>q.nx===-1);
 assert.equal(sources.length,2);
 for(const q of sources){
  assert.ok(interiorDaylightFactor(q.x-.6,q.z,sources)>.45);
  assert.equal(interiorDaylightFactor(q.x+.6,q.z,sources),0);
  assert.ok(interiorDaylightFactor(q.x-.6,q.z,sources)>interiorDaylightFactor(q.x-3.2,q.z,sources));
 }
});
