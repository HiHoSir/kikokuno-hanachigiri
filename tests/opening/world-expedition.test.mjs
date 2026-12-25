import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../../game/world-expedition-model.mjs';
const p=(x,z)=>M.point(x,z);
test('world geography preserves western opening, clear lake, central separate island and late ravine',()=>{
 assert.equal(M.terrain(...Object.values(M.START),0).region,'west');
 assert.equal(M.terrain(...Object.values(p(27.4,31)),0).kind,'lake');
 assert.equal(M.terrain(...Object.values(p(57.8,34.3)),8).region,'center');
 assert.equal(M.terrain(...Object.values(p(85.8,40)),7).region,'east');
 assert.equal(M.terrain(...Object.values(p(45.5,32)),8).kind,'sea');
});
test('walk, boat and flying are genuinely distinct and central island stays sealed until eight',()=>{
 const lake=p(27.4,31),sea=p(46,32),center=p(57.8,34.3),storm=p(57,44);
 assert.equal(M.canOccupy('foot',lake,0),false);
 assert.equal(M.canOccupy('ship',sea,4),false);
 assert.equal(M.canOccupy('ship',sea,5),true);
 assert.equal(M.canOccupy('air',sea,6),false);
 assert.equal(M.canOccupy('air',sea,7),true);
 assert.equal(M.canOccupy('air',center,7),false);
 assert.equal(M.canOccupy('air',center,8),true);
 assert.equal(M.canOccupy('ship',storm,7),false);
 assert.equal(M.canOccupy('ship',storm,8),true);
});
test('the lake ferry and wind bridge are locked until their actual stages',()=>{
 assert.equal(M.ferryAt(M.DOCKS.lakeWest,0),null);
 assert.equal(M.ferryAt(M.DOCKS.lakeWest,1).to,'lakeEast');
 const bridge=p(40.2,17.25);
 assert.equal(M.canOccupy('foot',bridge,1),false);
 assert.equal(M.canOccupy('foot',bridge,2),true);
 assert.equal(M.ferryAt(M.DOCKS.wind,2),null);
 assert.equal(M.ferryAt(M.DOCKS.wind,3).to,'forestWest');
});
test('walking cannot tunnel across an inland lake and boat can circumnavigate across wrapped sea edges',()=>{
 const q={...M.DOCKS.lakeWest},before={...q};const distance=M.move(q,1,0,40,'foot',1);
 assert.ok(distance>0&&distance<40);assert.ok(q.x>before.x);assert.notEqual(M.terrain(q.x,q.z,1).kind,'lake');
 let a={x:M.WORLD_WIDTH-.5,z:M.WORLD_HEIGHT-.5};
 assert.ok(M.move(a,1,0,4,'ship',8)>3.9);assert.ok(a.x<5);
 assert.ok(M.move(a,0,1,4,'ship',8)>3.9);assert.ok(a.z<5);
 assert.equal(M.distance({x:.5,z:0},{x:M.WORLD_WIDTH-.5,z:0}),1);
});
test('air can only land on safe walkable terrain, and ship cannot land on cliffs',()=>{
 assert.equal(M.canLand(p(27.4,31),7),false);
 assert.equal(M.canLand(M.START,7),true);
 assert.equal(M.canLand(p(57.8,34.3),7),false);
 assert.equal(M.canLand(M.DOCKS.centerLand,8),true);
});

test('each planned walking leg links up without allowing a lake bypass',()=>{
 const l=id=>M.LANDMARKS.find(q=>q.id===id),d=M.DOCKS;
 function route(a,b,stage){
  const step=1.25,x0=Math.floor(Math.min(a.x,b.x)-20),z0=Math.floor(Math.min(a.z,b.z)-20),w=Math.ceil((Math.max(a.x,b.x)+20-x0)/step),h=Math.ceil((Math.max(a.z,b.z)+20-z0)/step),q=[],seen=new Set();
  function push(x,z){const k=x+z*w;if(x<0||z<0||x>=w||z>=h||seen.has(k))return;seen.add(k);if(M.canOccupy('foot',{x:x0+x*step,z:z0+z*step},stage))q.push([x,z]);}
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)push(Math.round((a.x-x0)/step)+i,Math.round((a.z-z0)/step)+j);
  for(let i=0;i<q.length;i++){const [x,z]=q[i];if(Math.hypot(x0+x*step-b.x,z0+z*step-b.z)<2)return true;for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]])push(x+u,z+v);}return false;
 }
 for(const [a,b,s] of [[M.START,d.lakeWest,0],[d.lakeEast,l('earth'),1],[l('earth'),l('clay'),1],[l('earth'),l('wind'),2],[l('wind'),d.wind,3],[d.forestWest,l('forest'),3],[l('forest'),d.forestEast,4],[d.fireWest,l('fire'),4],[l('fire'),d.fireLand,5],[l('ice'),l('thunder'),6],[l('thunder'),l('claw'),7],[l('claw'),l('eastPort'),7],[d.lightPort,l('light'),7],[d.centerLand,l('castle'),8]])assert.ok(route(a,b,s),`${a.id??a.x} -> ${b.id??b.x} at ${s}`);
 assert.equal(route(d.lakeWest,d.lakeEast,1),false);
 for(const [name,p] of Object.entries(d))if(!['fireShip','eastPort'].includes(name))assert.ok(M.canOccupy('foot',p,8),name);
});
