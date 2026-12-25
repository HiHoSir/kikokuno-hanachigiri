import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../../game/world-expedition-model.mjs';
const p=(x,z)=>M.artPoint(x,z);
test('world geography preserves western opening, clear lake, central separate island and late ravine',()=>{
 assert.equal(M.terrain(...Object.values(M.START),0).region,'west');
 assert.equal(M.terrain(...Object.values(p(310,532)),0).kind,'lake');
 assert.equal(M.terrain(...Object.values(p(713,556)),8).region,'center');
 assert.equal(M.terrain(...Object.values(p(1354,793)),7).region,'east');
 assert.equal(M.terrain(...Object.values(p(580,455)),8).kind,'sea');
});
test('walk, boat and flying are genuinely distinct and central island stays sealed until eight',()=>{
 const lake=p(310,532),sea=p(580,455),center=p(713,556),storm=M.point(M.STORM.x+M.STORM.rx*.84,M.STORM.z);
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
 const bridge={x:(M.BRIDGE.a.x+M.BRIDGE.b.x)/2,z:(M.BRIDGE.a.z+M.BRIDGE.b.z)/2};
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
 assert.equal(M.canLand(p(310,532),7),false);
 assert.equal(M.canLand(M.START,7),true);
 assert.equal(M.canLand(p(713,556),7),false);
 assert.equal(M.canLand(M.DOCKS.centerLand,8),true);
});

test('each planned walking leg links up without allowing a lake bypass',()=>{
 const l=id=>M.LANDMARKS.find(q=>q.id===id),d=M.DOCKS;
 function route(a,b,stage){
  const step=1.25,x0=0,z0=0,w=Math.ceil(M.WORLD_WIDTH/step),h=Math.ceil(M.WORLD_HEIGHT/step),q=[],seen=new Set();
  function push(x,z){const k=x+z*w;if(x<0||z<0||x>=w||z>=h||seen.has(k))return;seen.add(k);if(M.canOccupy('foot',{x:x0+x*step,z:z0+z*step},stage))q.push([x,z]);}
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)push(Math.round((a.x-x0)/step)+i,Math.round((a.z-z0)/step)+j);
  for(let i=0;i<q.length;i++){const [x,z]=q[i];if(Math.hypot(x0+x*step-b.x,z0+z*step-b.z)<2)return true;for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]])push(x+u,z+v);}return false;
 }
 for(const [a,b,s] of [[M.START,d.lakeWest,0],[d.lakeEast,l('earth'),1],[l('earth'),l('clay'),1],[l('earth'),l('wind'),2],[l('wind'),d.wind,3],[d.forestWest,l('forest'),3],[l('forest'),d.forestEast,4],[d.fireWest,l('fire'),4],[l('fire'),d.fireLand,5],[l('ice'),l('thunder'),6],[l('thunder'),l('claw'),7],[l('claw'),l('eastPort'),7],[d.lightPort,l('light'),7],[d.centerLand,l('castle'),8]])assert.ok(route(a,b,s),`${a.id??a.x} -> ${b.id??b.x} at ${s}`);
 assert.equal(route(d.lakeWest,d.lakeEast,1),false);
 assert.equal(route(l('earth'),M.BRIDGE.a,1),false,'fissure separates the early eastern valley');
 assert.ok(route(M.START,l('westPort'),0),'west port is reachable from the opening area');
 assert.ok(route(M.START,l('hermit'),0),'northern land has an actual walking route');
 assert.ok(route(d.eastPort,l('ice'),5),'ship landing reaches the northern ice region');
 assert.ok(M.canOccupy('ship',d.fireShip,5),'new ship spawns in real sea');
 for(const [name,p] of Object.entries(d))if(!['fireShip'].includes(name))assert.ok(M.canOccupy('foot',p,8),name);
});

test('approved atlas scales into the full wide field and reflects the new asymmetrical landmark layout',()=>{
 assert.equal(M.WORLD_HEIGHT,375);
 assert.ok(M.LANDMARKS.find(q=>q.id==='sawane').z>190);
 assert.ok(M.LANDMARKS.find(q=>q.id==='earth').x<180);
 assert.ok(M.LANDMARKS.find(q=>q.id==='forest').x>250);
 assert.ok(M.LANDMARKS.find(q=>q.id==='castle').x<280);
 assert.ok(M.LANDMARKS.find(q=>q.id==='light').z>260);
});

test('all approved landmarks have walkable ground and rivers contain both water and crossing points',()=>{
 for(const site of M.LANDMARKS)assert.ok(M.canOccupy('foot',site,8),site.id);
 const wet=M.RIVERS.flatMap(r=>r.points).filter(p=>M.terrain(p.x,p.z,8).kind==='river');
 assert.ok(wet.length>5);
 assert.ok(wet.some(p=>!M.canOccupy('foot',p,8)));
 let fords=0;
 for(const r of M.RIVERS)for(let i=1;i<r.points.length;i++){const a=r.points[i-1],b=r.points[i];for(let u=0;u<=1;u+=.025){const p={x:a.x+(b.x-a.x)*u,z:a.z+(b.z-a.z)*u},t=M.terrain(p.x,p.z,8);if(t.kind==='river'&&t.ford&&M.canOccupy('foot',p,8))fords++;}}
 assert.ok(fords>0,'roads cross water at actual fords');
});
