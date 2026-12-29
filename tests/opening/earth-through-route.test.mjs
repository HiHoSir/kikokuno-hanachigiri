import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../../game/earth-journey.mjs';
import * as O from '../../game/overland.mjs';
import {walkingRoutes,walkingTransition} from '../../game/map-transitions.mjs';
const p={lakeCrossed:true,earthResolved:true,front:true};
test('repaired village route is an actual two-way exit beyond the former world fissure, not a wall or old gate',()=>{
 const exit=walkingRoutes('earth',p).find(r=>r.id==='earth-east');
 const enter=walkingRoutes('world',p).find(r=>r.id==='earth-north-enter');
 assert(exit&&enter);
 assert(E.earthWalkable('earth',E.EARTH_EXIT.x,E.EARTH_EXIT.z,.18,true));
 assert(O.worldCrackDist(exit.position.x,exit.position.z)>.65);
 assert(exit.position.x>O.worldCrackCenter(exit.position.z));
 assert(O.overlandWalkable(exit.position.x,exit.position.z,.16,false,true));
 assert(E.earthWalkable('earth',enter.position.x,enter.position.z,.18,true));
 assert(!walkingRoutes('world',{...p,earthResolved:false}).some(r=>r.id===enter.id));
 assert(!walkingRoutes('earth',{...p,earthResolved:false}).some(r=>r.id===exit.id));
 for(const x of [2.8,3.5,4.2])assert(E.earthTerrain('earth',x,-25.25,true).y<1.5,'no artificial mountain');
});

test('older completed saves covered by the connected rear village footprint recover locally',()=>{
 const old={x:53.019083892328155,z:-5.22590560683441};
 assert.equal(O.overlandWalkable(old.x,old.z,.16,false,true),false);
 const q=O.restoreOverlandPosition(old.x,old.z,true,true);
 assert(q&&O.overlandWalkable(q.x,q.z,.16,false,true));
 assert(Math.hypot(q.x-old.x,q.z-old.z)<3);
 assert.equal(O.restoreOverlandPosition(E.EARTH_WORLD_NORTH_RETURN.x,E.EARTH_WORLD_NORTH_RETURN.z,true,true).x,E.EARTH_WORLD_NORTH_RETURN.x);
});
