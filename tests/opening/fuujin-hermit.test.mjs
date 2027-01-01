import test from 'node:test';import assert from 'node:assert/strict';
import {innerSeaTerrain,innerSeaFootWalkable,windTerrain,windGroundFloor} from '../../game/wind-field-model.mjs';
import {innerHullClear,innerShoreAt,INNER_PORTS} from '../../game/inner-sea-route.mjs';
import * as D from '../../game/inner-detours.mjs';
import * as F from '../../game/fuujin.mjs';
import {windAction} from '../../game/wind-field.mjs';
const t=(p)=>innerSeaTerrain(p);
test('hermit cottage is on a small separate island north of wind pass, with dry NPC approach',()=>{const i=D.FUUJIN_ISLET;assert(i);assert.equal(i.x,188);assert.equal(i.z,78);assert.equal(t(i).kind,'land');assert.equal(t({x:188,z:84}).kind,'sea');assert(t(i.hermit).kind==='land');assert(innerSeaFootWalkable(i.approach));assert(!innerSeaFootWalkable(i.hut));assert(windGroundFloor(i.hermit)>-.2);});
test('natural landing on hermit beach gives a walkable anchor; actual boat can depart',()=>{const i=D.FUUJIN_ISLET;let port=null;for(let x=183;x<=193&&!port;x+=.5)for(let z=72;z<=75&&!port;z+=.5){const p={x,z,yaw:0};if(innerHullClear(p,t)){const q=innerShoreAt(p,t,innerSeaFootWalkable,2);if(q&&Math.hypot(q.land.x-i.x,q.land.z-i.z)<4)port=q;}}assert(port);assert(innerSeaFootWalkable(port.land));assert(innerHullClear(port.berth,t,2));});
test('hermit is registered as a reachable world conversation, and mastery id persists once',()=>{const i=D.FUUJIN_ISLET;assert.equal(windAction(i.approach,[0,-1],'world',[]).id,i.hermit.id);assert.equal(F.fuujinLearned([]),false);assert.equal(F.fuujinLearned(F.grantFuujin([])),true);assert.equal(F.grantFuujin(F.grantFuujin(['previous'])).length,2);});
test('actual hull can sail the northern route from east port, land, walk around the cottage and return to the same port',async()=>{
 const {steerInner,innerPortAt}=await import('../../game/inner-sea-route.mjs'),{toContinuousWorld,walkContinuous}=await import('../../game/wind-field-model.mjs');
 const route=[[236,50],[238,48],[240,46],[240,44],[238,42],[236,40],[234,38],[232,36],[230,34],[228,32],[226,30],[224,28],[222,26],[220,24],[218,24],[216,24],[214,24],[212,24],[210,26],[208,28],[206,30],[204,32],[202,34],[200,36],[198,38],[196,40],[194,42],[192,44],[190,46],[188,48],[186,50],[184,52],[182,54],[180,56],[178,58],[176,60],[174,62],[174,64],[174,66],[176,68],[178,70],[180,72],[182,74]];
 const p={...INNER_PORTS.wind.berth};const sail=waypoints=>{for(const [x,z] of waypoints){const dx=x-p.x,dz=z-p.z;steerInner(p,dx,dz,Math.hypot(dx,dz),t);assert.ok(Math.hypot(p.x-x,p.z-z)<.6);}};sail(route);const shore=innerShoreAt(p,t,innerSeaFootWalkable);assert(shore);const actor=toContinuousWorld(shore.land);for(const [x,z] of [[185.25,78.9],[187,79.4],[188.7,79.55]]){const q=toContinuousWorld({x,z}),dx=q.x-actor.x,dz=q.z-actor.z;walkContinuous(actor,dx,dz,Math.hypot(dx,dz),null,true,true,true);assert.ok(Math.hypot(actor.x-q.x,actor.z-q.z)<.05);}sail([...route].reverse().concat([[235.1,52.54]]));assert.equal(innerPortAt(p,t)?.id,'wind');
});
test('hermit island uses a close local camera only on dry ground and accepts nearby conversation from any bearing',async()=>{const {roadsideCameraWeight}=await import('../../game/walking-camera.mjs'),{toContinuousWorld}=await import('../../game/wind-field-model.mjs');const i=D.FUUJIN_ISLET;assert.equal(roadsideCameraWeight(toContinuousWorld(i.approach)),1);assert.equal(roadsideCameraWeight(toContinuousWorld({x:182,z:74})),0);for(const face of [[1,0],[-1,0],[0,1],[0,-1]])assert.equal(windAction(i.approach,face,'world',[]).id,i.hermit.id);});
test('wind blade can be saved and resumed on the island and sailing, while old saves remain unlearned',async()=>{
 const {checkpoint}=await import('../../tools/party-qa-fixtures.mjs'),{writeSuspend,loadSuspend}=await import('../../game/suspend.mjs'),{toContinuousWorld}=await import('../../game/wind-field-model.mjs'),{innerBoatFrame}=await import('../../game/inner-sea-route.mjs');
 const berth={x:240,z:53,yaw:0},initial={...checkpoint('world',toContinuousWorld(innerBoatFrame(berth).hero),2),windFlags:31,handled:['mizuchi-boss','earth-guardian','wind-tengu'],innerSail:berth};
 const bytes={},storage={setItem:(k,v)=>bytes[k]=v,getItem:k=>bytes[k]??null,removeItem:k=>delete bytes[k]};
 assert(writeSuspend(storage,initial));assert(!F.fuujinLearned(loadSuspend(storage).handled));
 assert(writeSuspend(storage,{...initial,handled:F.grantFuujin(initial.handled)}));assert(F.fuujinLearned(loadSuspend(storage).handled));
 const dock={x:182,z:74,yaw:Math.PI/4},shore=innerShoreAt(dock,t,innerSeaFootWalkable),p=toContinuousWorld(D.FUUJIN_ISLET.approach);const landed={...initial,...p,innerSail:undefined,innerVesselDock:'shore',innerMooring:{berth:dock,board:shore.land},handled:F.grantFuujin(initial.handled)};
 assert(writeSuspend(storage,landed));assert(F.fuujinLearned(loadSuspend(storage).handled));
});
