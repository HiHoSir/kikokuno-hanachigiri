import {test} from 'node:test';
import assert from 'node:assert/strict';
import {bridges,waters,terrain,walkable,support,pathInfo,WALK_RATE,followWaypoints,landRoutes} from '../prototypes/current/dist/world-study/model.mjs';
import {bridgeSection,emitBridgeDetails,bridgeContact} from '../prototypes/current/dist/world-study/bridge-diorama.mjs';

test('bridge details stay below the existing deck and the dry path keeps its grade',()=>{
 const [a,b,w]=bridges[1], frame=bridgeSection(a,b,w*.90,terrain);
 const out=[];
 const push=(...x)=>out.push(x);
 emitBridgeDetails({quad:push,tri:push,terrain,walkable,pathInfo},frame);
 assert.ok(out.length>=20&&out.length<=340,'small static detail budget');
 for(const face of out)for(const pos of face.slice(0,-1)){
  assert.ok(pos.every(Number.isFinite));
  const {t,lateral}=frame.locate(pos[0],pos[2]);
  if(t>=0&&t<=1&&Math.abs(lateral)<w*.90-.03) assert.ok(pos[1]<=frame.top(t)+.001,'do not raise the playable deck');
 }
 const road=landRoutes.find(r=>r.a==='field'&&r.b==='bridge');
 const p={x:road.points[0][0],z:road.points[0][1],dist:0,dir:4};
 const moving=followWaypoints(p,road.points,1,WALK_RATE*10);
 assert.ok(moving.arrived);
 assert.ok(walkable(p.x,p.z)&&Number.isFinite(support(p.x,p.z)));
});

test('contact shade is local and leaves the deck top and distant terrain alone',()=>{
 const [a,b,w]=bridges[1],f=bridgeSection(a,b,w*.90,terrain);
 const [x,,z]=f.point(.5,0,.145);
 assert.ok(bridgeContact(f,x,.145,z)>.14);
 assert.equal(bridgeContact(f,x,f.top(.5)+.01,z),0);
 assert.equal(bridgeContact(f,x+7,.145,z),0);
});

test('second pass keeps water accents in the stream and bank shading off the path',async()=>{
 const {riverFinish}=await import('../prototypes/current/dist/world-study/bridge-diorama.mjs');
 const f=bridgeSection(...bridges[1].slice(0,2),.48*.90,terrain);
 const sample=(river,road,blue=true,y=.13)=>riverFinish(f,33.95,y,25.15,river,road,blue);
 assert.ok(sample(-.18,.8).water>.3);
 assert.equal(sample(.07,.8).water,0);
 assert.equal(sample(-.18,.8,false).water,0);
 assert.ok(sample(.12,.8,false,.17).bank>.15);
 assert.equal(sample(.12,.15,false,.17).bank,0);
 assert.equal(riverFinish(f,20,.12,20,-.18,.8,true).water,0);
});

test('second pass makes grounded shore clusters outside the traversable route',()=>{
 const [a,b,w]=bridges[1],f=bridgeSection(a,b,w*.90,terrain),out=[];
 const push=(...p)=>out.push(p);
 emitBridgeDetails({quad:push,tri:push,terrain,walkable,pathInfo,waters},f,2);
 const base=[];
 emitBridgeDetails({quad:(...p)=>base.push(p),tri:(...p)=>base.push(p),terrain,walkable,pathInfo},f,2);
 const shore=out.slice(base.length);
 assert.ok(shore.length>=30&&shore.length<=200);
 for(const face of shore)for(const [x,y,z] of face.slice(0,-1)){
  assert.ok([x,y,z].every(Number.isFinite));
  assert.equal(walkable(x,z),false,'new tall silhouettes must not intrude on a walking surface');
 }
});
