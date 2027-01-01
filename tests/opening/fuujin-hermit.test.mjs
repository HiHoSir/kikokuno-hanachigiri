import test from 'node:test';import assert from 'node:assert/strict';
import {innerSeaTerrain,innerSeaFootWalkable,toContinuousWorld} from '../../game/wind-field-model.mjs';
import {innerHullClear,innerShoreAt,innerBoatFrame} from '../../game/inner-sea-route.mjs';
import {FUUJIN_HERMITAGE as H} from '../../game/inner-detours.mjs';
import * as F from '../../game/fuujin.mjs';
import {windAction} from '../../game/wind-field.mjs';
import {roomExteriorPoint} from '../../game/room-entrances.mjs';
import {checkpoint} from '../../tools/party-qa-fixtures.mjs';
import {writeSuspend,loadSuspend} from '../../game/suspend.mjs';
test('no outdoor character can grant wind blade, while mastery remains idempotent',()=>{
 for(const face of [[1,0],[-1,0],[0,1],[0,-1]])assert.notEqual(windAction(H.approach,face,'world',[])?.id,'fuujin-hermit');
 assert.equal(F.fuujinLearned([]),false);assert.equal(F.fuujinLearned(F.grantFuujin([])),true);
 assert.deepEqual(F.grantFuujin(F.grantFuujin(['previous'])),['previous',F.FUUJIN_LEARNED]);
});
test('wind blade can be saved and resumed while sailing, in the actual hermit room, or ashore; old saves remain unlearned',()=>{
 const berth={x:240,z:53,yaw:0},initial={...checkpoint('world',toContinuousWorld(innerBoatFrame(berth).hero),2),windFlags:31,handled:['mizuchi-boss','earth-guardian','wind-tengu'],innerSail:berth};
 const bytes={},storage={setItem:(k,v)=>bytes[k]=v,getItem:k=>bytes[k]??null,removeItem:k=>delete bytes[k]};
 assert(writeSuspend(storage,initial));assert(!F.fuujinLearned(loadSuspend(storage).handled));
 assert(writeSuspend(storage,{...initial,handled:F.grantFuujin(initial.handled)}));assert(F.fuujinLearned(loadSuspend(storage).handled));
 const dock={x:162,z:125,yaw:0};assert(innerHullClear(dock,innerSeaTerrain,2));const shore=innerShoreAt(dock,innerSeaTerrain,innerSeaFootWalkable,2);assert(shore);
 const p=roomExteriorPoint('world','fuujin-hermit');assert(p);
 const landed={...initial,...p,innerSail:undefined,innerVesselDock:'shore',innerMooring:{berth:dock,board:shore.land},handled:F.grantFuujin(initial.handled)};
 assert(writeSuspend(storage,landed));assert(F.fuujinLearned(loadSuspend(storage).handled));
 assert.deepEqual(loadSuspend(storage).innerMooring,landed.innerMooring);
 const interior={id:'fuujin-hermit',x:149,z:151,heading:Math.PI};
 assert(writeSuspend(storage,{...landed,interior}));const saved=loadSuspend(storage);
 assert.deepEqual(saved.interior,interior);assert(F.fuujinLearned(saved.handled));assert.deepEqual(saved.innerMooring,landed.innerMooring);
});
test('shore boarding prompt does not prevent investigating the nearby collectible from dry sand',async()=>{
 const {innerShoreBoardable}=await import('../../game/inner-sea-route.mjs');
 const {fieldLootTarget}=await import('../../game/exploration-loot.mjs');
 const shore=innerShoreAt({x:162,z:125,yaw:0},innerSeaTerrain,innerSeaFootWalkable,2);
 assert(!innerShoreBoardable(shore,H.shell,innerSeaFootWalkable),'shell itself is outside the boarding interaction');
 const p={x:H.shell.x,z:H.shell.z+.82};assert(innerSeaFootWalkable(p));
 assert(!innerShoreBoardable(shore,p,innerSeaFootWalkable));
 assert.equal(fieldLootTarget('world',toContinuousWorld(p),[0,-1],['moon-shell-west-cape'])?.id,'moon-shell-hermit-cove');
});
