import test from 'node:test';
import assert from 'node:assert/strict';
import * as A from '../../game/architecture.mjs';
import * as C from '../../game/clay-scenery.mjs';
import * as W from '../../game/wind-village-scene.mjs';
import * as V from '../../game/wind-field-scene.mjs';
import {BRIDGE_VILLAGE} from '../../game/wind-village-layout.mjs';
import {EAST_PORT} from '../../game/east-port-layout.mjs';
import {windTerrain} from '../../game/wind-field-model.mjs';
import {meshData} from '../../game/ink-props.mjs';
import * as T from '../../game/assets/three.mjs';
test('settlement exteriors use their actual approved room template instead of generic fisher',()=>{
 assert.equal(typeof W.settlementCarpentryProfile,'function');
 assert.equal(W.settlementCarpentryProfile(BRIDGE_VILLAGE,BRIDGE_VILLAGE.plots.find(p=>p.id==='bridge-home-a')),'cedar-home');
 assert.equal(W.settlementCarpentryProfile(BRIDGE_VILLAGE,BRIDGE_VILLAGE.plots.find(p=>p.id==='bridge-home-b')),'plaster-home');
 for(const p of EAST_PORT.plots)assert.equal(W.settlementCarpentryProfile(EAST_PORT,p),p.template==='home'?'fisher':p.template);
});
test('terrain-following rails connect both sloped posts, not floating horizontal cubes',()=>{
 assert.equal(typeof A.settlementFenceSpans,'function');
 const points=[{x:0,z:0},{x:.75,z:0},{x:1.5,z:0},{x:3,z:0}],spans=A.settlementFenceSpans(points,(x,z)=>x*.45);
 assert.equal(spans.length,2);
 assert.equal(spans[0].a[1],.42);assert.ok(Math.abs(spans[0].b[1]-(.75*.45+.42))<1e-9);
 const g=meshData();A.appendSettlementFence(g,points,(x,z)=>x*.45);assert.ok(g.p.length>points.length*36*3);assert.ok(g.p.every(Number.isFinite));
 const connected=meshData();A.appendSettlementFence(connected,points,(x,z)=>x*.45,{anchor:{x:-.6,z:0}});assert.ok(connected.p.length>g.p.length);
});
test('open workshop uses real continuous structural roof surfaces and fired clay has continuous tone',()=>{
 assert.equal(typeof A.appendWorkshopRoof,'function');const g=meshData();
 A.appendWorkshopRoof(g,{x:0,y:2,z:0,w:4.45,d:2.5,h:2.12});
 assert.ok(g.p.length>900);assert.ok(Math.max(...g.p.filter((_,i)=>i%3===1))>4.12);
 assert.equal(typeof C.firedClayTint,'function');
 const a=C.firedClayTint(.5,.4,1),b=C.firedClayTint(.501,.401,1);
 assert.ok(Math.abs(a.r-b.r)+Math.abs(a.g-b.g)+Math.abs(a.b-b.b)<.003);
 assert.equal(typeof C.firedClayMaterial,'function');assert.ok(C.firedClayMaterial().vertexColors);
});
test('local paint uses authored paths and existing contact shading without moving terrain or sea',()=>{
 assert.equal(typeof V.localVillageSurface,'function');const surface=V.localVillageSurface(BRIDGE_VILLAGE);
 const p=BRIDGE_VILLAGE.plots[1],a=windTerrain(p.x,p.z),b=surface.terrain(p.x,p.z);
 assert.equal(a.y,b.y);assert.equal(a.shore,b.shore);assert.equal(a.kind,b.kind);
 assert.ok(surface.contact(p.x,p.z)<.81);assert.equal(surface.contact(p.x+30,p.z),1);
 const sea=surface.terrain(200,83);assert.equal(sea.y,windTerrain(200,83).y);
});
import {mountSettlementDaylight} from '../../game/local-settlement-light.mjs';
import {localShadowProfile} from '../../game/local-directional-shadow.mjs';
test('local daylight matches the established lake rig without enabling field or Wind shadows',()=>{
 const scene=new T.Scene(),sun=mountSettlementDaylight(scene);
 const sky=scene.children.find(o=>o.isHemisphereLight);
 assert.deepEqual([sky.intensity,sun.intensity],[1.29,1.42]);assert.deepEqual(sun.position.toArray(),[-22,28,14]);
 for(const area of ['bridge-village','east-port','world','windfield'])assert.equal(localShadowProfile(area),null);
});
