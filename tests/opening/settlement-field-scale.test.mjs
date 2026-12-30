import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import * as W from '../../game/wind-field-model.mjs';
import {buildWindField,buildBridgeVillage,buildEastPort,buildConnectedWind} from '../../game/wind-field-scene.mjs';
import {buildOverland} from '../../game/overland-scene.mjs';
import {EAST_PORT_GATE} from '../../game/east-port-layout.mjs';
import * as I from '../../game/inner-sea-route.mjs';
import {readFileSync} from 'node:fs';
const app=readFileSync(new URL('../../game/app.mjs',import.meta.url),'utf8');
test('field proxies are compact hamlet houses, not actual-size village buildings',()=>{
 assert.ok(W.WIND_STRUCTURES.length>=6);
 for(const p of W.WIND_STRUCTURES){
  assert.ok(p.w<=1.77&&p.d<=1.23&&p.h<=1.11,JSON.stringify(p));
  assert.ok(W.windTerrain(p.x,p.z).shore>1.2,p.id);
 }
 assert.ok(W.WIND_STRUCTURES.some(p=>p.id.startsWith('bridge-village-proxy')));
 assert.ok(W.WIND_STRUCTURES.some(p=>p.id.startsWith('east-port-proxy')));
});
test('field entrance is a compact landmark, unlike the local entrance',()=>{
 const scene=new T.Scene(),stage=buildWindField(scene,true,null);
 const gate=scene.getObjectByName('bridge-village-field-entrance');
 assert.ok(gate);
 gate.geometry.computeBoundingBox();
 assert.ok(gate.geometry.boundingBox.max.y-gate.geometry.boundingBox.min.y<2.25);
 const local=new T.Scene(),v=buildBridgeVillage(local,true,null);
 assert.ok(local.getObjectByName('bridge-village'));
 assert.equal(local.getObjectByName('bridge-village-field-entrance'),undefined);
 stage.releaseWindChunks();v.releaseWindChunks();
});
test('world has the real walkable wind pier, and the village does not duplicate the harbor',()=>{
 const world=new T.Scene(),stage=buildConnectedWind(world,true,null,buildOverland(world,true,true,false,false,true));
 assert.ok(world.getObjectByName('windfield-pier-landmark'));
 assert.equal(world.getObjectByName('windfield-pier'),undefined);
 const local=new T.Scene(),port=buildEastPort(local,true,null);
 assert.equal(local.getObjectByName('windfield-pier'),undefined);
 assert.equal(local.getObjectByName('windfield-pier-landmark'),undefined);
 stage.releaseWindChunks();port.releaseWindChunks();
});
test('inner sailing only fades when crossing actual scene boundaries',()=>{
 assert.equal(typeof I.innerPortTravel,'function');
 const wind=I.INNER_PORTS.wind,forest=I.INNER_PORTS.forest;
 assert.equal(I.innerPortTravel('east-port','board',wind).sceneChange,true);
 assert.equal(I.innerPortTravel('world','land',wind).sceneChange,false);
 assert.equal(I.innerPortTravel('world','board',forest).sceneChange,false);
 assert.equal(I.innerPortTravel('world','land',forest).sceneChange,false);
 assert.equal(I.innerPortTravel('world','land',wind).map,'world');
 assert.equal(I.innerPortTravel('world','board',wind).sceneChange,false);
 assert.equal(I.innerPortTravel('east-port','board',wind).map,'world');
 assert.match(app,/if\(trip\.sceneChange\)return Boolean\(travelOldRoad\(/);
});
