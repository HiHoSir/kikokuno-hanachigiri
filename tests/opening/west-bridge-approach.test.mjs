import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {WIND_BRIDGE,VILLAGE_GATES,bridgeCoordinates,windTerrain,windGroundFloor,windWalkable,toContinuousWorld,walkContinuous} from '../../game/wind-field-model.mjs';
import {BRIDGE_FIELD_SITE,fieldSettlementContains} from '../../game/field-settlement.mjs';
import {walkingTransition} from '../../game/map-transitions.mjs';
import {buildWindField} from '../../game/wind-field-scene.mjs';
const progress={lakeCrossed:true,earthResolved:true,windStoryFlags:31};
const {a,b,extend}=WIND_BRIDGE,L=Math.hypot(b.x-a.x,b.z-a.z),u=(b.x-a.x)/L,v=(b.z-a.z)/L;
const at=(along,side=0)=>({x:a.x+along*u-v*side,z:a.z+along*v+u*side});
test('the west village meets the true dry bank, and the timber bridge starts at its open gate rather than inside the village',()=>{
 const gate=VILLAGE_GATES.northField,tip=at(-extend),q=bridgeCoordinates(gate);
 assert.ok(windTerrain(gate.x,gate.z).shore>.7,'the bridge gate must not stand at sea');
 assert.ok(Math.abs(q.side)<.02&&q.along>=-extend&&q.along-(-extend)<1.25,'west deck may only overlap the village threshold, not interior houses');
 assert.ok(Math.hypot(gate.x-tip.x,gate.z-tip.z)<1.25);
 for(const house of BRIDGE_FIELD_SITE.houses) {
  assert.ok(fieldSettlementContains(BRIDGE_FIELD_SITE,{x:house.x,z:house.z},-Math.max(house.w,house.d)/2),'house remains within the compact village');
  const p=bridgeCoordinates(house);
  assert.ok(p.along<-extend-.4||Math.abs(p.side)>WIND_BRIDGE.width+Math.hypot(house.w,house.d)/2,'bridge deck does not intersect a miniature house');
 }
});
test('the close bridge west approach has no miniature crossbar blocking passage, while side boundaries remain',()=>{
 const scene=new T.Scene(),stage=buildWindField(scene,true,null);
 const gate=VILLAGE_GATES.northField,hero=VILLAGE_GATES.northReturn;
 const cam=new T.PerspectiveCamera(45,2.17,.09,160);cam.position.set(hero.x+4,5,hero.z+4);
 stage.update(0,false,cam,hero);scene.updateMatrixWorld(true);
 // Check actual triangles at the gate, excluding ground, deck, and side rails.
 const candidates=[];scene.traverse(o=>{if(o.isMesh&&o.name==='bridge-village-field-entrance'&&Math.abs(o.position.z-gate.z)<.1)candidates.push(o)});
 assert.equal(candidates.length,1,'a visible gate still marks the village crossing');
 const ray=new T.Raycaster();
 for(const side of [-.75,0,.75])for(const height of [.35,.8,1.15,1.55]){
  const origin=new T.Vector3(gate.x+v*side+u*1.4,WIND_BRIDGE.y+height,gate.z-u*side+v*1.4);
  ray.set(origin,new T.Vector3(-u,0,-v));ray.far=2.8;
  assert.equal(ray.intersectObjects(candidates,false).length,0,'no wooden crossbar at accessible height: '+side+'/'+height);
 }
 // Entry contact remains on the physical deck for center and both shoulders.
 for(const side of [-.9,0,.9]){
  const p=toContinuousWorld(at(bridgeCoordinates(gate).along+1,side));let entered=null;
  for(let i=0;i<36&&!entered;i++){const before={...p};walkContinuous(p,-u,-v,.075,null,true,true,true);entered=walkingTransition('world',before,p,progress);}
  assert.equal(entered?.id,'bridge-village-enter-north','entry from '+side);
 }
});

test('the changed western gate preserves existing bridge saves and restores only impassable positions',async()=>{
 const {checkpoint}=await import('../../tools/party-qa-fixtures.mjs');
 const {loadSuspend,writeSuspend}=await import('../../game/suspend.mjs');
 const memory=new Map(),storage={getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v)};
 // The old doorway/return position remains in the same physical bridge,
 // and a newly reopened actual coastal clearing does not teleport on resume.
 for(const point of [{x:198.65,z:85.5},{x:192.26,z:86.785},VILLAGE_GATES.northReturn]){
  const saved={...checkpoint('world',toContinuousWorld(point),2),windFlags:31,handled:['mizuchi-boss','earth-guardian','wind-tengu']};
  assert.ok(windWalkable(point.x,point.z));
  assert.ok(writeSuspend(storage,saved));
  const resumed=loadSuspend(storage);
  assert.deepEqual({x:resumed.x,z:resumed.z,zone:resumed.zone,windFlags:resumed.windFlags,handled:resumed.handled},
    {x:saved.x,z:saved.z,zone:saved.zone,windFlags:saved.windFlags,handled:saved.handled});
 }
});
test('no exposed natural ground penetrates any traversable part of the new west deck',()=>{
 const gate=bridgeCoordinates(VILLAGE_GATES.northField);
 let inspected=0;
 for(let along=gate.along-.6;along<gate.along+5;along+=.15)for(let side=-1.1;side<=1.1;side+=.15){
  const p=at(along,side);if(!windWalkable(p.x,p.z))continue;
  inspected++;assert.ok(windGroundFloor(p)<=WIND_BRIDGE.y+.015,JSON.stringify(p));
 }
 assert.ok(inspected>350);
});
test('shortening the abandoned west extension preserves Tengu’s existing encounter positions',async()=>{
 const {BRIDGE:old}=await import('../../game/world-expedition-model.mjs');
 const {WIND_TENGU_TRIGGER,windBridgePoint,windTenguEvent}=await import('../../game/wind-tengu-event.mjs');
 const oldPoint=f=>({x:old.a.x+(old.b.x-old.a.x)*f,z:old.a.z+(old.b.z-old.a.z)*f});
 const start=oldPoint(.42),end=oldPoint(.58),actual=windBridgePoint(WIND_TENGU_TRIGGER);
 assert.ok(Math.hypot(actual.x-start.x,actual.z-start.z)<.001);
 const e=windTenguEvent('windfield',windBridgePoint(WIND_TENGU_TRIGGER-.1),windBridgePoint(WIND_TENGU_TRIGGER+.1),7);
 assert.ok(e&&Math.hypot(e.x-end.x,e.z-end.z)<.001);
});
