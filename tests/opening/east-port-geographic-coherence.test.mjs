import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../../game/wind-field-model.mjs';
import {INNER_PORTS,innerHullClear,innerPortTravel} from '../../game/inner-sea-route.mjs';
import {BRIDGE_FIELD_SITE as WEST,EAST_PORT_FIELD_SITE as EAST,fieldSettlementContains} from '../../game/field-settlement.mjs';
import {EAST_PORT_GATE,EAST_PORT_HARBOR_GATE as H} from '../../game/east-port-layout.mjs';
import {walkingRoutes,walkingTransition} from '../../game/map-transitions.mjs';
import {windAction,windMarkers} from '../../game/wind-field.mjs';
import {loadSuspend,writeSuspend,SUSPEND_KEY} from '../../game/suspend.mjs';
import { checkpoint } from '../../tools/party-qa-fixtures.mjs';
const progress={lakeCrossed:true,earthResolved:true,windStoryFlags:31};
test('both compact villages meet the physical bridge and the eastern one reaches real southern seawater',()=>{
 const west=W.bridgeCoordinates(WEST.north),east=W.bridgeCoordinates(EAST_PORT_GATE.field),length=W.bridgeCoordinates(W.WIND_BRIDGE.b).along;
 assert(Math.abs(west.side)<1.0&&Math.abs(west.along)<8);
 assert(Math.hypot(east.side,east.along-length-W.WIND_BRIDGE.extend)<1.7);
 assert(EAST.bounds.maxX-EAST.bounds.minX<9&&EAST.bounds.maxZ-EAST.bounds.minZ<10);
 assert(fieldSettlementContains(EAST,{x:210.2,z:67.1})&&W.windTerrain(210.2,67.1).shore<.2);
 assert(fieldSettlementContains(EAST,{x:210.2,z:66.5})&&W.windTerrain(210.2,66.5).shore>0);
 for(const p of [{x:225,z:46},{x:222,z:64},{x:221,z:57.8}])assert(W.windWalkable(p.x,p.z),JSON.stringify(p));
});
test('east-port has two distinct physical field/local contact lines, crossed in both directions with both shoulders',()=>{
 for(const zone of ['world','windfield','east-port'])for(const r of walkingRoutes(zone,progress).filter(r=>r.id.startsWith('east-port-'))){
  const [u,v]=r.through;
  for(const lateral of [-.75,0,.75]){
   const p={x:r.at.x-u*.55-v*r.halfWidth*lateral,z:r.at.z-v*.55+u*r.halfWidth*lateral},before={...p};
   if(zone==='east-port')W.walkEastPort(p,u,v,.83);
   else if(zone==='world')W.walkContinuous(p,u,v,.83,null,true,true,true);
   else W.walkWind(p,u,v,.83,null);
   assert.equal(walkingTransition(zone,before,p,progress)?.id,r.id,JSON.stringify({zone,r,lateral,before,p}));
  }
 }
});
test('separate harbor is connected to the genuine sea and reachable through field east gate but is absent from the village',()=>{
 const pier=INNER_PORTS.wind.pier;
 assert(!fieldSettlementContains(EAST,pier.a));assert(!fieldSettlementContains(EAST,pier.b));
 assert(W.windTerrain(pier.a.x,pier.a.z).shore>0&&W.windTerrain(pier.b.x,pier.b.z).shore<0);
 const road=W.WIND_ROADS.find(row=>row[0]===H.field),p={...H.back};assert(road);
 for(const q of road.slice(2)){const len=Math.hypot(q.x-p.x,q.z-p.z);assert(W.walkWind(p,q.x-p.x,q.z-p.z,len)>len-.04,JSON.stringify(q));}
 assert(Math.hypot(p.x-INNER_PORTS.wind.board.x,p.z-INNER_PORTS.wind.board.z)<.04);
 for(const q of [{x:pier.b.x+.22,z:pier.b.z},{x:pier.b.x-.35,z:pier.b.z+pier.width+.30}])assert(!W.windWalkable(q.x,q.z),JSON.stringify(q));
 assert.equal(W.eastPortLocalTerrain(p.x,p.z).kind,'land');
 assert(Math.hypot(W.eastPortFieldPoint(p).x-p.x,W.eastPortFieldPoint(p).z-p.z)>5);
 assert.equal(windAction(p,[1,0],'windfield')?.id,'wind-dock');assert(!windMarkers(p,'east-port').includes('wind-dock'));
 assert.equal(innerPortTravel('world','land',INNER_PORTS.wind).map,'world');
 assert(innerHullClear(INNER_PORTS.wind.berth,p=>W.windTerrain(p.x,p.z)));
 for(const q of [...road.slice(1,-1)].reverse()){const len=Math.hypot(q.x-p.x,q.z-p.z);assert(W.walkWind(p,q.x-p.x,q.z-p.z,len)>len-.04);}
});
test('actual ground never penetrates the walkable pier width',()=>{
 const p=INNER_PORTS.wind.pier;
 for(let x=p.a.x;x<=p.b.x;x+=.1)for(let z=p.a.z-p.width;z<=p.a.z+p.width;z+=.1)
  assert(W.windGroundFloor({x,z})<=p.y-.025,JSON.stringify({x,z,ground:W.windGroundFloor({x,z})}));
 assert(W.windWalkable(INNER_PORTS.wind.board.x,INNER_PORTS.wind.board.z));
});
test('old local-pier suspension resumes on the real field deck with unchanged progress and a reopened inland field saves in place',()=>{
 const old={...checkpoint('east-port',INNER_PORTS.wind.board,2),version:1,settlementLayout:2};
 const disk={getItem:k=>k===SUSPEND_KEY?JSON.stringify(old):null};
 const r=loadSuspend(disk);assert(r);assert.equal(r.zone,'world');
 assert.deepEqual({x:r.x,z:r.z},W.toContinuousWorld(INNER_PORTS.wind.board));
 assert.equal(r.money,old.money);assert.deepEqual(r.handled,old.handled);assert.equal(r.windFlags,old.windFlags);
 const inland=checkpoint('world',W.toContinuousWorld({x:219.1,z:57.75}),2),mem=new Map(),store={getItem:k=>mem.get(k),setItem:(k,v)=>mem.set(k,v)};
 assert(writeSuspend(store,inland));assert.deepEqual(loadSuspend(store),inland);
 const local=checkpoint('east-port',INNER_PORTS.wind.board,2);
 assert(W.eastPortWalkable(local.x,local.z));assert(writeSuspend(store,local));assert.deepEqual(loadSuspend(store),local,'a new inland save at equivalent numeric coordinates must stay in the local village');
});

test('field fences use natural cliff and coast boundary without opening settlement collision',()=>{
 assert(W.windFieldFenceFooting(212,58));
 assert(!W.windFieldFenceFooting(209.65,65.8));
 assert(!W.windFieldFenceFooting(213.4,67.8));
 assert(!W.windFieldFenceFooting(210.2,67.8));
 assert(!W.windWalkable(209.7,65.8));
 assert(!W.windWalkable(213.4,67.7));
});

test('the visible northwest beach, shore exploration and harbor are connected around the compact village',()=>{
 const step=.5,start=[Math.round(H.back.x/step),Math.round(H.back.z/step)],key=(i,j)=>i+','+j,seen=new Set([key(...start)]),queue=[start];
 for(let c=0;c<queue.length;c++){const [i,j]=queue[c];for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){const a=i+di,b=j+dj,x=a*step,z=b*step,k=key(a,b);if(x<202||x>236||z<36||z>74||seen.has(k)||!W.windWalkable(x,z))continue;seen.add(k);queue.push([a,b]);}}
 for(const p of [{x:204,z:55},{x:207,z:49},{x:210,z:50},{x:221,z:54},{x:230.5,z:53.5},EAST_PORT_GATE.back]){const i=Math.round(p.x/step),j=Math.round(p.z/step);assert(seen.has(key(i,j)),JSON.stringify(p));}
});

test('the expanded east village uses the compact field site as its geographic reference, not the harbor coast',()=>{
 assert.equal(typeof W.eastPortFieldPoint,'function');
 for(const gate of [EAST_PORT_GATE,H]) {
  const q=W.eastPortFieldPoint(gate.exit);
  assert(Math.hypot(q.x-gate.field.x,q.z-gate.field.z)<1e-6,'both local gates map to their real field gates');
 }
 // There must be a real inland approach after the eastern local gate;
 // its immediate right-hand landscape corresponds to the field's dry road.
 for(const z of [H.exit.z-1,H.exit.z,H.exit.z+1,57])for(let x=230;x<=237;x++){
  const t=W.eastPortLocalTerrain(x,z),q=W.eastPortFieldPoint({x,z});
  assert.equal(t.kind,W.windTerrain(q.x,q.z).kind);
  assert.equal(t.kind,'land',JSON.stringify({x,z,t}));
  assert(t.shore>.8,JSON.stringify({x,z,t}));
 }
 // Existing southern dry beach remains a shoreline, not an inland wall.
 assert(W.eastPortLocalTerrain(218.5,69.1).shore>.32);
 assert(W.eastPortLocalTerrain(218.5,74).shore<0);
 // Local shore fix does not move the actual field pier.
 assert(W.windTerrain(INNER_PORTS.wind.pier.a.x,INNER_PORTS.wind.pier.a.z).shore>0);
 assert(W.windTerrain(INNER_PORTS.wind.pier.b.x,INNER_PORTS.wind.pier.b.z).shore<0);
});

test('walking straight off the eastern bridge deck enters the east village without an intervening field walk',()=>{
 const {a,b,extend}=W.WIND_BRIDGE,len=Math.hypot(b.x-a.x,b.z-a.z),ux=(b.x-a.x)/len,uz=(b.z-a.z)/len;
 const tip={x:b.x+ux*extend,z:b.z+uz*extend};
 for(const zone of ['windfield','world']) {
  const convert=p=>zone==='world'?W.toContinuousWorld(p):p;
  for(const side of [-.7,0,.7]){
   const p=convert({x:tip.x-ux*.55-uz*side,z:tip.z-uz*.55+ux*side}),before={...p};
   if(zone==='world')W.walkContinuous(p,ux,uz,.83,null,true,true,true);
   else W.walkWind(p,ux,uz,.83,null);
   const route=walkingTransition(zone,before,p,progress);
   assert.equal(route?.map,'east-port',JSON.stringify({zone,before,p,tip,route}));
   assert.deepEqual(route.position,EAST_PORT_GATE.inside);
  }
 }
 const back=walkingRoutes('east-port',progress).find(r=>r.id==='east-port-exit');
 assert(back);
 const p=W.toWindAtlas(back.position);
 assert(Math.hypot(p.x-tip.x,p.z-tip.z)<.5,'village west exit returns directly onto the eastern bridge landing');
 assert(W.windBridgeAt(p));
});

import * as T from '../../game/assets/three.mjs';
import {buildEastPort} from '../../game/wind-field-scene.mjs';
test('actual local ground at the former eastern coast matches the new floor; no local pier or duplicate ship',()=>{
 const scene=new T.Scene(),stage=buildEastPort(scene,true);const camera=new T.PerspectiveCamera(45,1,.1,100);
 camera.position.set(220,20,65);camera.lookAt(230,1,53);
 stage.update(0,false,camera,H.inside);scene.updateMatrixWorld(true);
 const surfaces=[];scene.traverse(o=>{if(o.isMesh&&o.userData.surface)surfaces.push(o);});
 assert(surfaces.length>0);
 for(const p of [{x:233.5,z:53},{x:231.5,z:54.5},{x:235.2,z:53.4}]){
  const ray=new T.Raycaster(new T.Vector3(p.x,30,p.z),new T.Vector3(0,-1,0));
  const hit=ray.intersectObjects(surfaces,false)[0];
  assert(hit,JSON.stringify(p));assert(Math.abs(hit.point.y-stage.height(p.x,p.z))<.06,JSON.stringify({p,y:hit.point.y,floor:stage.height(p.x,p.z)}));
  assert.equal(W.eastPortLocalTerrain(p.x,p.z).kind,'land');
 }
 assert.equal(scene.getObjectByName('windfield-pier'),undefined);
 assert.equal(scene.getObjectByName('windfield-moored-boat'),undefined);
});

import {EAST_PORT} from '../../game/east-port-layout.mjs';
test('both local village gates lie outside every house footprint and enclose the residential area',()=>{
 const min=Math.min(...EAST_PORT.plots.map(p=>p.x-p.w/2));
 const max=Math.max(...EAST_PORT.plots.map(p=>p.x+p.w/2));
 assert(EAST_PORT_GATE.exit.x<=min-.65,'west gate must be beyond all houses, not between buildings');
 assert(H.exit.x>=max+.65,'harbor exit must be beyond all houses, not between buildings');
 for(const gate of [EAST_PORT_GATE,H]){
  const dir=gate===H?1:-1;
  assert(W.eastPortWalkable(gate.exit.x-dir*.6,gate.exit.z));
  assert(W.eastPortLocalFenceSegments().some(({a,b})=>Math.abs(a.x-gate.exit.x)<.03&&Math.abs(b.x-gate.exit.x)<.03),'gate must join the actual perimeter fence');
 }
});
