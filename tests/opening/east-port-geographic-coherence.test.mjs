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
 assert(!W.eastPortWalkable(p.x,p.z));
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
