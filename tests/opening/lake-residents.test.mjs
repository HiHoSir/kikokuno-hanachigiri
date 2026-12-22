import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from '../../game/assets/three.mjs';
import {LAKE_RESIDENTS,residentTalk,decodeLakeResident} from '../../game/lake-residents.mjs';
import {LAKE_PLOTS,OBSERVE,lakeAction,stepLake} from '../../game/lakeside.mjs';
import {buildLakeside} from '../../game/lakeside-scene.mjs';
import {lakesidePose,lakesideSceneryPose} from '../../game/lakeside-view.mjs';
import {applyWalkingLens,portraitCenterShift} from '../../game/walking-camera.mjs';
import {readFile} from 'node:fs/promises';

test('the four spots have distinct roles and approachable talk spots without masking doors or waterwheel',()=>{
 assert.equal(new Set(LAKE_RESIDENTS.map(n=>n.asset)).size,4);
 for(const n of LAKE_RESIDENTS){
  assert.equal(lakeAction(n.approach,true)?.id,n.id);
  assert.ok(residentTalk(n.id)?.lines.length||n.id==='hamlet');
 }
 assert.equal(lakeAction(OBSERVE,true)?.id,'upstream');
 for(const id of ['shore-boy','errand-girl']){
  const n=LAKE_RESIDENTS.find(r=>r.id===id);
  assert.ok(n);
  assert.equal(lakeAction(n.approach,'previous'),undefined);
  assert.equal(lakeAction(n.approach,false),undefined);
 }
 for(const plot of LAKE_PLOTS)assert.equal(lakeAction(plot.door,true)?.room,undefined);
 assert.equal(lakeAction({x:16,z:1},true),undefined);
});

test('published bodies are distinct indexed character meshes with grounded feet',async()=>{
 const bodies=await Promise.all(LAKE_RESIDENTS.map(async ({asset,id})=>{
  const b=await readFile(new URL('../../game/assets/lake-'+asset+'.bin',import.meta.url));
  assert.ok(b.byteLength<400000);
  const g=decodeLakeResident(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength));
  assert.ok(g.index.count>2000);
  assert.ok(g.boundingBox.min.y>=-.025&&g.boundingBox.min.y<.03&&g.boundingBox.max.y>1.06&&g.boundingBox.max.y<1.85);
  if(id==='shore-boy'||id==='errand-girl')assert.ok(g.boundingBox.max.y<1.23);
  else assert.ok(g.boundingBox.max.y>1.30);
  return b;
 }));
 for(let i=0;i<bodies.length;i++)for(let j=0;j<i;j++)assert.equal(bodies[i].equals(bodies[j]),false);
});

test('the scenery leaves the new residents visible and the village lane permits approach',async()=>{
 for(const soft of [false,true]){
  const world=new T.Scene();Object.assign(world.userData,{sawaneRegional:!soft,lakeFrontEntry:true,lakeCarpentry:true,lakeJoinery:true,lakeExteriors:true,lakeInnDetail:true});
  const stage=buildLakeside(world,soft,true,false);world.updateMatrixWorld(true);
  for(const n of LAKE_RESIDENTS){
   const a={...n.approach},dx=n.x-a.x,dz=n.z-a.z,d=Math.hypot(dx,dz),moved=stepLake(a,dx/d,dz/d,.23,stage.obstacles);
   assert.ok(moved>.20,n.id+' approach is blocked');
   for(const aspect of [.46,2.17])for(const make of [lakesidePose,lakesideSceneryPose]){
    const p=n.approach,shot=make(p,stage.height,aspect,aspect<1?62.18:52);
    const cam=new T.PerspectiveCamera(shot.fov,aspect,.09,160);cam.position.fromArray(shot.eye);cam.lookAt(...shot.focus);cam.updateMatrixWorld();
    applyWalkingLens(cam,portraitCenterShift(cam,shot,p,stage.height(p.x,p.z)+.7,true));
    const q=new T.Vector3(n.x,stage.height(n.x,n.z)+(n.id==='shore-boy'||n.id==='errand-girl'?.78:.98),n.z),screen=q.clone().project(cam);
    assert.ok(Math.abs(screen.x)<.97,n.id+' cropped on '+aspect);
    const ray=new T.Raycaster(cam.position,q.clone().sub(cam.position).normalize(),.10,q.distanceTo(cam.position)-.06);
    assert.equal(ray.intersectObjects(world.children,true).length,0,n.id+' hidden on '+aspect);
   }
  }
 }
});

test('the four villagers leave room for the lane and populate both sides of the bridge',()=>{
 for (const [i,a] of LAKE_RESIDENTS.entries()) for(const b of LAKE_RESIDENTS.slice(i+1))
  assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>=3.5,a.id+' crowds '+b.id);
 assert.ok(LAKE_RESIDENTS.find(n=>n.id==='shore-boy').z>-10);
});

test('ordinary houses are grounded beside existing routes, with working doors and no blocks on the lane',async()=>{
 const {LAKE_COTTAGES,ROAD,walkable}=await import('../../game/lakeside.mjs');
 assert.equal(LAKE_COTTAGES.length,2);
 const world=new T.Scene();Object.assign(world.userData,{lakeFrontEntry:true,lakeCarpentry:true,lakeJoinery:true,lakeExteriors:true,lakeInnDetail:true});
 const stage=buildLakeside(world,true,true,false);
 assert.ok(world.getObjectByName('lakeside-cottages').geometry.attributes.position.count/3<8000);
 for(const p of LAKE_COTTAGES){
  assert.ok(walkable(p.door.x,p.door.z));
  assert.equal(lakeAction(p.door,true)?.room,undefined);
  assert.ok(stage.obstacles.blocks(p.x,p.z+p.d*.85,p.x,p.z));
 }
 for(const [i,[x,z]] of ROAD.slice(2,-1).entries()){
  const [u,v]=ROAD[i+3];
  for(let k=0;k<1;k+=.1){
   const a=x+(u-x)*k,b=z+(v-z)*k;
   for(const p of LAKE_COTTAGES)
    assert.ok(Math.abs(a-p.x)>p.w*.58+.45||Math.abs(b-p.z)>p.d*.60+.45);
  }
 }
});

test('lake villagers match the approved field head scale without moving their feet or adding geometry',async()=>{
 const {fitLakeHead}=await import('../../game/lake-residents.mjs');
 const hero=await readFile(new URL('../../authoring/hizuki-c2/2026-12-17/field/hizuki-c2-mesh.bin',import.meta.url));
 const sliceWidth=(p,y0,y1=Infinity)=>{
  let lo=Infinity,hi=-Infinity;
  for(let i=0;i<p.length;i+=3)if(p[i+1]>=y0&&p[i+1]<=y1){lo=Math.min(lo,p[i]);hi=Math.max(hi,p[i]);}
  return hi-lo;
 };
 const n=hero.readUInt32LE(4),heroPoints=new Float32Array(hero.buffer,hero.byteOffset+12,n*3);
 // The shoulder and horn are outside this sample of Hizuki's head silhouette.
 const reference= sliceWidth(heroPoints,1.22,1.37);
 const band={'fisher-indigo':1.23,'dyer-rust':1.15,'shore-boy':.86,'errand-girl':.83};
 for(const {asset,child} of LAKE_RESIDENTS){
  const file=await readFile(new URL('../../game/assets/lake-'+asset+'.bin',import.meta.url));
  const g=decodeLakeResident(file.buffer.slice(file.byteOffset,file.byteOffset+file.byteLength));
  const p=g.getAttribute('position'),old=p.array.slice(),idx=g.index.array;
  const height=g.boundingBox.max.y;
  fitLakeHead(g,asset);
  const pre=sliceWidth(old,band[asset]);
  assert.ok(sliceWidth(p.array,band[asset])/pre<=1.07,asset+' head artificially widened');
  const expected=child?[.67,.84]:[.80,.95];
  const ratio=sliceWidth(p.array,band[asset])/reference;
  assert.ok(ratio>=expected[0]&&ratio<=expected[1],asset+' ratio '+ratio);
  assert.equal(g.index.array,idx);
  assert.ok(Math.abs(g.boundingBox.max.y-height)<.005);
  for(let i=0;i<old.length;i+=3)if(old[i+1]<height*.67)
   assert.deepEqual(p.array.subarray(i,i+3),old.subarray(i,i+3));
 }
});


test('all supported casts omit the retired mill hand but leave the waterwheel clue',async()=>{
 const {lakeResidentsFor}=await import('../../game/lake-residents.mjs');
 for(const mode of [true,false,'previous','unfit'])assert.ok(lakeResidentsFor(mode).every(n=>n.id!=='mill-hand'));
 assert.equal(residentTalk('mill-hand'),null);
 assert.equal(lakeAction(OBSERVE,true)?.id,'upstream');
});

test('adopted villagers have UV-mapped materials from the approved Blender bases',async()=>{
 for(const {asset} of LAKE_RESIDENTS){
  const read=ext=>readFile(new URL('../../game/assets/lake-'+asset+ext,import.meta.url));
  const mesh=await read('-uv.bin'),tex=await read('.webp');
  assert.equal(mesh.toString('ascii',0,4),'LNC2');
  assert.equal(tex.toString('ascii',8,12),'WEBP');
  assert.ok(mesh.length+tex.length<240000,asset);
  const g=decodeLakeResident(mesh.buffer.slice(mesh.byteOffset,mesh.byteOffset+mesh.byteLength));
  const uv=g.getAttribute('uv');
  assert.equal(uv.count,g.getAttribute('position').count);
  assert.ok(g.index.count>2000&&uv.array.every(x=>x>=0&&x<=1));
  assert.ok(new Set(uv.array).size>1000,'UVs must not be replaced by flat or per-vertex color');
 }
});
