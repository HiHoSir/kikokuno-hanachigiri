import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {mountEastPort,mountBridgeVillage} from '../../game/wind-village-scene.mjs';
test('wind shrine and village have many colourful wheels on thin bamboo shafts in a bounded draw batch',()=>{
 const scene=new T.Scene();mountEastPort(scene,false);
 const poles=[];scene.traverse(o=>{if(o.name==='pinwheel-pole')poles.push(o)});
 assert.ok(poles.reduce((n,o)=>n+(o.isInstancedMesh?o.count:1),0)>=24,'not enough decorations');
 assert.ok(poles.length<=2,'avoid draw-call growth per pinwheel');
 for(const o of poles){o.geometry.computeBoundingBox();const size=o.geometry.boundingBox.getSize(new T.Vector3());assert.ok(size.x<=.025&&size.z<=.025,'bamboo shaft too thick');}
});
import {EAST_PORT_PINWHEELS,WEST_PORT_PINWHEELS,mountWindPinwheels} from '../../game/wind-pinwheels.mjs';
import {EAST_PORT,EAST_PORT_SHRINE} from '../../game/east-port-layout.mjs';
import {BRIDGE_VILLAGE} from '../../game/wind-village-layout.mjs';
import {windTerrain,windFloor,eastPortWalkable,bridgeVillageWalkable} from '../../game/wind-field-model.mjs';
test('both settlements keep their pinwheels grounded away from house entrances and the shrine axis',()=>{
 for(const [sites,layout,walk] of [[EAST_PORT_PINWHEELS,EAST_PORT,eastPortWalkable],[WEST_PORT_PINWHEELS,BRIDGE_VILLAGE,bridgeVillageWalkable]]){
  assert.ok(sites.length>=8);
  assert.ok(new Set(sites.map(s=>s.color)).size>=6);
  for(const s of sites){
   assert.equal(windTerrain(s.x,s.z).kind,'land');
   assert.ok(walk(s.x,s.z,.025));
   for(const p of layout.plots)assert.ok(Math.hypot(s.x-p.door.x,s.z-p.door.z)>.65,p.id);
   if(s.z<47.1&&sites===EAST_PORT_PINWHEELS)assert.ok(Math.abs(s.x-EAST_PORT_SHRINE.x)>1.3);
  }
 }
});
test('spinning paper shares a single instanced batch with individually phased rotations and fixed thin poles',()=>{
 const scene=new T.Scene(),wind={time:{value:0}},batch=mountWindPinwheels(scene,EAST_PORT_PINWHEELS,{height:(x,z)=>windFloor({x,z}),wind});
 const mat=(o,i)=>{const m=new T.Matrix4();o.getMatrixAt(i,m);return m.toArray();};
 const a=mat(batch.rotors,0),b=mat(batch.rotors,1),stem=mat(batch.poles,0);
 wind.time.value=2.5;batch.update(2.5);
 assert.notDeepEqual(mat(batch.rotors,0),a);assert.notDeepEqual(mat(batch.rotors,1),b);
 assert.deepEqual(mat(batch.poles,0),stem);
 assert.equal(scene.children.length,3);
 assert.ok(batch.rotors.isInstancedMesh && batch.rotors.count===EAST_PORT_PINWHEELS.length);
 const p=EAST_PORT_PINWHEELS[0],position=new T.Vector3().setFromMatrixPosition(new T.Matrix4().fromArray(stem));
 assert.ok(Math.abs(position.y-p.h/2+.012-windFloor(p))<.001);
});

test('each actual village roof supports a small pinwheel on its ridge without floating or extra draw batches',()=>{
 for(const [layout,sites,mount] of [[EAST_PORT,EAST_PORT_PINWHEELS,mountEastPort],[BRIDGE_VILLAGE,WEST_PORT_PINWHEELS,mountBridgeVillage]]){
  const scene=new T.Scene();mount(scene,false);scene.updateMatrixWorld(true);
  const poles=scene.getObjectByName('pinwheel-pole'),sockets=scene.getObjectByName('pinwheel-ground-sockets'),rotors=scene.getObjectByName('pinwheel-folded-paper');
  assert.equal(poles.count,sites.length+layout.plots.length,'one extra windwheel per roof');
  assert.equal(rotors.count,poles.count);
  assert.equal(sockets.count,poles.count);
  const ray=new T.Raycaster(),m=new T.Matrix4(),p=new T.Vector3();
  for(const [i,plot] of layout.plots.entries()){
   sockets.getMatrixAt(sites.length+i,m);p.setFromMatrixPosition(m);
   const body=scene.getObjectByName(plot.id+'-carpentry');
   ray.set(new T.Vector3(p.x,p.y+3,p.z),new T.Vector3(0,-1,0));
   const hit=ray.intersectObject(body,false)[0];
   assert.ok(hit,plot.id+' roof exists under fastener');
   assert.ok(Math.abs(hit.point.y-(p.y-.014))<.045,plot.id+' roof mount does not float');
   assert.ok(p.y>windFloor(p)+2,plot.id+' above roof');
  }
 }
});
