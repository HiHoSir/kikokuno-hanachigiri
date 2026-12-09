import {test} from 'node:test';
import assert from 'node:assert/strict';
import {bridges,terrain,walkable,support,pathInfo,WALK_RATE,followWaypoints,landRoutes} from '../prototypes/current/dist/world-study/model.mjs';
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
