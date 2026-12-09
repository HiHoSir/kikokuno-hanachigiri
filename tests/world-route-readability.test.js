import {test} from 'node:test';
import assert from 'node:assert/strict';
import {bridges,canTraverse,terrain,waters,walkable,bridgeZone,pathInfo} from '../prototypes/current/dist/world-study/model.mjs';
import {bridgeSection} from '../prototypes/current/dist/world-study/bridge-diorama.mjs';
const [a,b,w]=bridges[1],f=bridgeSection(a,b,w*.90,terrain);
test('lead-in marks both existing walkable entrances, never the bridge deck or water',async()=>{
 const {routeCue}=await import('../prototypes/current/dist/world-study/bridge-route-ink.mjs');
 const at=(x,z)=>routeCue(f,x,z,waters(x,z).river,pathInfo(x,z).d,walkable(x,z),bridgeZone(x,z));
 const l=[31.75,24.78],r=[35.05,23.70];
 assert.ok(canTraverse(...l,...r)&&canTraverse(...r,...l));
 assert.ok(at(...l).trail>.35&&at(...r).trail>.35);
 assert.equal(at(33.4,24.25).trail,0);
 assert.equal(at(34.26,25.62).trail,0);
});
test('cut-bank darkness stays in the blocked margin and has a dry-side break',async()=>{
 const {routeCue}=await import('../prototypes/current/dist/world-study/bridge-route-ink.mjs');
 const wet=routeCue(f,34,25.25,.10,1,false,false);
 assert.ok(wet.cut>.4);
 assert.equal(routeCue(f,34,25.25,.10,1,true,true).cut,0);
 assert.equal(routeCue(f,34,25.25,.21,1,true,false).cut,0);
 assert.equal(routeCue(f,34,25.25,.12,1,true,false).cut,0);
 assert.equal(routeCue(f,18,25,.10,1,false,false).cut,0);
 assert.equal(canTraverse(31.70,25.52,35.25,25.1),false);
});
