import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import * as A from '../../game/world-expedition-model.mjs';
import {COASTS} from '../../game/world-expedition-geography.mjs';
import {windTerrain,toContinuousWorld,continuousWalkable} from '../../game/wind-field-model.mjs';
import {buildConnectedWind} from '../../game/wind-field-scene.mjs';
import {overlandFloor,overlandGrid,shore} from '../../game/overland.mjs';

const future=Object.keys(COASTS).filter(id=>id!=='west'&&id!=='wind');
const anchors=Object.fromEntries(future.map(id=>{
 const pts=COASTS[id].map(([x,z])=>({x:x*A.UNIT,z:z*A.UNIT}));
 const minX=Math.floor(Math.min(...pts.map(p=>p.x))),maxX=Math.ceil(Math.max(...pts.map(p=>p.x)));
 const minZ=Math.floor(Math.min(...pts.map(p=>p.z))),maxZ=Math.ceil(Math.max(...pts.map(p=>p.z)));
 let best=null;
 for(let x=minX;x<=maxX;x++)for(let z=minZ;z<=maxZ;z++){
  const t=A.coastAt(x,z);if(t.region===id&&t.shore>0&&(!best||t.shore>best.shore))best={x,z,shore:t.shore};
 }
 assert.ok(best,id);return [id,best];
}));
test('all approved future island outlines exist at the original atlas metres, and are not unlocked on foot',()=>{
 for(const [id,p] of Object.entries(anchors)){
  const t=windTerrain(p.x,p.z),w=toContinuousWorld(p);
  assert.equal(t.kind,'land',id);assert.equal(t.outlineIsland,id);
  if(id!=='forest'){assert.equal(t.forest,0,id+' outline only');assert.ok(t.y<2,id+' no detailed mountains yet');}else assert.equal(t.region,'forest','the approved next island is now developed');
  assert.ok(shore(w.x,w.z)<0,id+' no overlay on the original west');
  assert.equal(continuousWalkable(w.x,w.z,.16,true,true),false,id+' not unlocked');
 }
});
test('each future island has real drawable terrain in the same connected scene, loaded locally',()=>{
 const scene=new T.Scene();
 const old=new T.Mesh(new T.BoxGeometry(),new T.MeshBasicMaterial());old.name='preserved-west';scene.add(old);
 const west={height:(x,z)=>overlandFloor(x,z,overlandGrid(true),true),obstacles:{blocks:()=>false},spawnObstacles:{blocks:()=>false},update(){}};
 const world=buildConnectedWind(scene,true,null,west),camera=new T.PerspectiveCamera(44,1,.09,160);
 for(const [id,p] of Object.entries(anchors)){
  const w=toContinuousWorld(p);camera.position.set(w.x,15,w.z+9);camera.lookAt(w.x,0,w.z);camera.updateMatrixWorld();
  world.update(0,false,camera,w);scene.updateMatrixWorld(true);
  const surfaces=[];scene.traverse(o=>{if(o.isMesh&&o.geometry?.attributes.soilPaint&&o.visible)surfaces.push(o);});
  const hit=new T.Raycaster(new T.Vector3(w.x,50,w.z),new T.Vector3(0,-1,0)).intersectObjects(surfaces,false)[0];
  assert.ok(hit,id+' real ground');assert.ok(Math.abs(hit.point.y-world.height(w.x,w.z))<.02,id+' geometry agrees with terrain height');
  assert.ok(world.chunkCount()<100,'local chunks, not the entire world');assert.equal(scene.getObjectByName('preserved-west'),old);
 }
 world.releaseWindChunks();
});
