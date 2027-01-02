import test from 'node:test';
import assert from 'node:assert/strict';
import {windOldRoadPlanting,windOldRoadStones,oldRoadMeadowWeight,oldRoadTint} from '../../game/wind-old-road-landscape.mjs';
import {windFieldTerrain,windFloor,windWalkable} from '../../game/wind-field-model.mjs';
import {stopClearance,WIND_DOSOJIN} from '../../game/wind-road-stops.mjs';
import * as T from '../../game/assets/three.mjs';
const all=()=>true,terrain=windFieldTerrain,floor=windFloor;
test('old-road meadow uses irregular native silvergrass groups anchored to dry land only',()=>{
 const p=windOldRoadPlanting({terrain,floor,owns:all,soft:false});
 assert.ok(p.length>55&&p.length<155,p.length);
 assert.deepEqual(p,windOldRoadPlanting({terrain,floor,owns:all,soft:false}));
 assert.ok(windOldRoadPlanting({terrain,floor,owns:all,soft:true}).length<p.length);
 for(const q of p){const t=terrain(q.x,q.z);assert.equal(t.region,'corridor');assert.equal(t.kind,'land');assert.ok(t.road>1.72&&t.shore>1.8&&t.forest<.58);assert.ok(windWalkable(q.x,q.z,.1));assert.ok(!stopClearance(q));assert.ok(Math.abs(q.y-floor(q))<.03);}
 assert.ok(p.some(q=>q.x<180&&q.z<141)&&p.some(q=>q.x>186&&q.z>135));
});
test('chunk ownership prevents repeated grass or pebble rows across the seam',()=>{
 const a=windOldRoadPlanting({terrain,floor,owns:all});
 const l=windOldRoadPlanting({terrain,floor,owns:x=>x<182}),r=windOldRoadPlanting({terrain,floor,owns:x=>x>=182});
 assert.deepEqual([...l,...r].map(p=>p.x+':'+p.z).sort(),a.map(p=>p.x+':'+p.z).sort());
 const stones=windOldRoadStones({terrain,floor,owns:all});assert.ok(stones.length>12&&stones.length<65);
 assert.ok(stones.some(p=>Math.hypot(p.x-WIND_DOSOJIN[0].x,p.z-WIND_DOSOJIN[0].z)<2));
 for(const p of stones){assert.ok(p.sx<=.28&&p.sy<=.15);assert.ok(terrain(p.x,p.z).kind==='land');}
});
test('subtle soil/grass paint is confined to corridor, never the coastal sea or settlement',()=>{
 const base={color:new T.Color(0x82905b),soil:.2,cover:.1,rock:.1};
 assert.ok(oldRoadMeadowWeight(188,146)>0);assert.equal(oldRoadMeadowWeight(30,100),0);
 const land={kind:'land',region:'corridor',road:3,shore:6,forest:.15},changed=oldRoadTint(land,188,146,base);
 assert.notDeepEqual(changed.color.toArray(),base.color.toArray());
 assert.deepEqual(oldRoadTint({...land,kind:'sea'},188,146,base),base);
 assert.deepEqual(oldRoadTint({...land,region:'forest'},188,146,base),base);
});

test('chunk reload shares static accepted roots, with no second terrain sampling',()=>{
 let calls=0;
 const wrapped=(x,z)=>{calls++;return terrain(x,z)};
 windOldRoadPlanting({terrain:wrapped,floor,owns:x=>x<182});
 windOldRoadStones({terrain:wrapped,floor,owns:x=>x<182});
 const first=calls;assert.ok(first>0);
 windOldRoadPlanting({terrain:wrapped,floor,owns:x=>x>=182});
 windOldRoadStones({terrain:wrapped,floor,owns:x=>x>=182});
 assert.equal(calls,first);
});
