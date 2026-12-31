import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {INNER_ISLET,FOREST_TIDE_COVE} from '../../game/inner-detours.mjs';
import {innerSeaTerrain,innerSeaFootWalkable,toContinuousWorld,walkContinuous,continuousWalkable} from '../../game/wind-field-model.mjs';
import {INNER_PORTS,steerInner,innerShoreAt,innerPortAt,validateInnerMooring,innerShoreBoardable} from '../../game/inner-sea-route.mjs';
import {buildConnectedWind} from '../../game/wind-field-scene.mjs';
import {buildOverland} from '../../game/overland-scene.mjs';
import {MOON_SHELLS} from '../../game/moon-shells.mjs';
import {fieldLootTarget,claimLoot} from '../../game/exploration-loot.mjs';
import {marinePaintWeights} from '../../game/marine-coast.mjs';
import {equipmentEmpty} from '../../game/equipment.mjs';
const sail=(p,x,z)=>{for(let n=0;n<200&&Math.hypot(p.x-x,p.z-z)>.02;n++){const d=Math.hypot(p.x-x,p.z-z);assert.ok(steerInner(p,x-p.x,z-p.z,Math.min(.25,d),innerSeaTerrain,2)>0,JSON.stringify(p));}assert.ok(Math.hypot(p.x-x,p.z-z)<.03);};
test('current two-person boat can independently reach the islet and continue the original forest route',()=>{
 const p={...INNER_PORTS.wind.berth};for(const [x,z] of [[241,52.5],[245,51.7],[246,51.7]])sail(p,x,z);
 const port=innerShoreAt(p,innerSeaTerrain,innerSeaFootWalkable,2);assert.ok(port);assert.equal(innerSeaTerrain(port.board).region,'inner-islet');
 assert.deepEqual(validateInnerMooring(port,innerSeaTerrain,innerSeaFootWalkable),port);
 assert.equal(innerShoreAt(p,innerSeaTerrain,innerSeaFootWalkable,3),null);
 const q=toContinuousWorld(port.board);assert.ok(continuousWalkable(q.x,q.z,.16,true,true,true));assert.equal(continuousWalkable(q.x,q.z,.16,true,true,false),false);
 for(const [x,z] of [[249.8,52.5],[253,54.13]])sail(p,x,z);
 assert.equal(innerPortAt(p,innerSeaTerrain,2).id,'forest');
});
test('both scene renderers permit the complete shrine and shell round trip from a certified dry landing',()=>{
 const b={x:246,z:51.7,yaw:Math.PI/2},port=innerShoreAt(b,innerSeaTerrain,innerSeaFootWalkable,2);assert.ok(port);
 for(const soft of [true,false]){
  const sc=new T.Scene(),world=buildConnectedWind(sc,soft,null,buildOverland(sc,soft,true,true,false,true));world.setResolved(true);
  assert.ok(sc.getObjectByName('tide-knot-islet-shrine'));assert.ok(sc.getObjectByName('tide-knot-islet-grasses'));
  const route=[port.board,INNER_ISLET.charm,INNER_ISLET.shell,INNER_ISLET.charm,port.board],p=toContinuousWorld(route[0]);
  for(const a of route.slice(1)){const q=toContinuousWorld(a),dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz),n=walkContinuous(p,dx/d,dz/d,d,world.obstacles,true,true,true);assert.ok(n>d-.02,JSON.stringify({p,q,n,d,soft}));}
  assert.ok(innerShoreBoardable(port,port.board,innerSeaFootWalkable));
 }
});
test('islet treasure is one-time gear and the shell continues the existing collection gate',()=>{
 const charm=toContinuousWorld(INNER_ISLET.charm),shell=MOON_SHELLS['moon-shell-inner-islet'];
 assert.equal(fieldLootTarget('world',charm,[0,-1],[])?.id,'inner-islet-tide-knot');
 const a=claimLoot('inner-islet-tide-knot',[],{},equipmentEmpty(),0);assert.equal(a.status,'opened');assert.equal(claimLoot('inner-islet-tide-knot',a.handled,{},a.equipment,0).status,'taken');
 assert.equal(claimLoot('moon-shell-inner-islet',[],{},equipmentEmpty(),0).status,'invalid');
 const first=Object.keys(MOON_SHELLS).find(k=>!MOON_SHELLS[k].afterDiscovery);
 assert.equal(fieldLootTarget('world',shell,[0,-1],[first])?.id,'moon-shell-inner-islet');
 assert.equal(claimLoot('moon-shell-inner-islet',[first],{},equipmentEmpty(),0).status,'opened');
});

test('small island paints as a walkable sand bank rather than a regional rock cliff',()=>{
 const bank=innerSeaTerrain({x:246,z:48.5}),center=innerSeaTerrain({x:246,z:46.9});
 assert.equal(bank.coastProfile,'gentle-sand');const w=marinePaintWeights(bank,.33);assert.equal(w.sector.type,'sand');assert.equal(w.rock,0);assert.ok(w.exposed>.5);assert.equal(marinePaintWeights(center,.1).exposed,0);
});

test('existing coast detour uses real natural landing, openable chest and shell without an extra port',()=>{
 const p={...INNER_PORTS.wind.berth};for(const [x,z] of [[242,53],[246,54],[248,56],[250,58.4]])sail(p,x,z);const port=innerShoreAt(p,innerSeaTerrain,innerSeaFootWalkable,2);assert.ok(port);assert.equal(innerSeaTerrain(port.board).region,'forest');
 for(const soft of [true,false]){const sc=new T.Scene(),world=buildConnectedWind(sc,soft,null,buildOverland(sc,soft,true,true,false,true));world.setResolved(true);const chest=sc.getObjectByName('forest-tide-cove-chest-lid');assert.ok(chest);assert.equal(continuousWalkable(...Object.values(toContinuousWorld(FOREST_TIDE_COVE.chest)),.16,true,true,true),false);const approach={x:252.9,z:62.6},route=[port.board,FOREST_TIDE_COVE.shell,approach,FOREST_TIDE_COVE.shell,port.board],q=toContinuousWorld(route[0]);
 for(const a of route.slice(1)){const b=toContinuousWorld(a),dx=b.x-q.x,dz=b.z-q.z,d=Math.hypot(dx,dz),n=walkContinuous(q,dx/d,dz/d,d,world.obstacles,true,true,true);assert.ok(n>=d-.02,JSON.stringify({q,b,n,d,soft}));}
 const c=toContinuousWorld(approach);assert.equal(fieldLootTarget('world',c,[1,0],[])?.id,'forest-tide-cove-chest');const reward=claimLoot('forest-tide-cove-chest',[],{},equipmentEmpty(),0);assert.equal(reward.money,180);world.setHandled(reward.handled);assert.equal(chest.rotation.x,-1.15);assert.equal(claimLoot('forest-tide-cove-chest',reward.handled,{},reward.equipment,180).money,180);}
});

test('cove has a small natural line of sight to the treasure, not a broad clearing through the forest',async()=>{
 const {forestScenicClearance}=await import('../../game/forest-region.mjs');
 const {windTreeSite}=await import('../../game/wind-field-model.mjs');
 // Existing tall canopy directly between the shared camera and chest.
 assert.equal(forestScenicClearance({x:253.83541320429745,z:65.55038721062289}),true);
 assert.equal(windTreeSite(74,19),null);
 assert.equal(forestScenicClearance({x:257.6797598293051,z:66.02059577912091}),false);
 assert.ok(windTreeSite(75,19));
});
