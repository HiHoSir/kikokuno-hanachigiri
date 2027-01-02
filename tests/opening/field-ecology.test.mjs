import test from 'node:test';
import assert from 'node:assert/strict';
import {forestBambooPartition,forestFieldUnderstory,forestFieldFallenWood} from '../../game/forest-field-ecology.mjs';
import {forestWalkable,windTreeSite,windFieldTerrain,windGroundFloor} from '../../game/wind-field-model.mjs';
import {forestRoadAt,forestScenicClearance} from '../../game/forest-region.mjs';
import {clayTerrain} from '../../game/clay-layout.mjs';
import {clayMineralTint,claySpringIronStones} from '../../game/clay-scenery.mjs';
import {fallenTrunkConfig,longPropProjection,makeGroundedFallenTrunk} from '../../game/grounded-long-prop.mjs';
import {OVERLAND_YAW} from '../../game/overland.mjs';
import * as T from '../../game/assets/three.mjs';
test('bamboo replaces existing roots only, maintaining the field footprint',()=>{
 const rows=[];
 for(let i=75;i<=92;i++)for(let j=10;j<=28;j++){const p=windTreeSite(i,j);if(p&&windFieldTerrain(p.x,p.z).region==='forest')rows.push({...p,calm:true});}
 const {bamboo,other}=forestBambooPartition(rows);
 assert.ok(bamboo.length>=6&&bamboo.length<rows.length*.4,bamboo.length);
 assert.equal(bamboo.length+other.length,rows.length);
 for(const p of bamboo){assert.ok(rows.some(q=>q.x===p.x&&q.z===p.z&&q.y===p.y));assert.equal(p.radius,.34);assert.ok(p.h>=5&&p.h<=8.6);assert.equal(forestWalkable(p,.16),false);}
 const o={...rows[0],calm:false};assert.deepEqual(forestBambooPartition([o]),{bamboo:[],other:[o]});
});
test('low sasa patches and grounded fallen timber avoid route and authored landmarks',()=>{
 const plants=forestFieldUnderstory(windGroundFloor,false);
 const logs=forestFieldFallenWood(windGroundFloor);
 assert.ok(plants.length>=20&&plants.length<75,plants.length);
 assert.ok(logs.length>=3&&logs.length<=6,logs.length);
 for(const p of plants){assert.ok(forestWalkable(p,.16));assert.ok(forestRoadAt(p.x,p.z).d>1.65);assert.equal(forestScenicClearance(p),false);assert.ok(Math.abs(p.y-windGroundFloor(p))<.03);}
 for(const p of logs){assert.ok(p.d<=2.8&&p.d>=1.5);assert.ok(forestRoadAt(p.x,p.z).d>2.2);assert.equal(forestScenicClearance(p),false);}
});
test('mineral enrichment is a restrained local rusty tint, not a new encounter or obstruction',()=>{
 const base=new T.Color(0xa69e88),rust=clayMineralTint(base,0,true),unchanged=clayMineralTint(base,1,true);
 assert.ok(rust.r/rust.b>base.r/base.b);
 assert.ok(rust.distanceToSquared?rust.distanceToSquared(base)<.5:Math.abs(rust.r-base.r)<.5);
 assert.deepEqual(unchanged.toArray(),base.toArray());
 assert.deepEqual(base.toArray(),new T.Color(0xa69e88).toArray());
});

test('small rounded iron-stained stones sit only on the existing spring wet edge',()=>{
 const stones=claySpringIronStones((x,z)=>clayTerrain(x,z).y);
 assert.ok(stones.length>=5&&stones.length<=7,stones.length);
 for(const p of stones){
  const t=clayTerrain(p.x,p.z);
  assert.ok(t.pool>=.87&&t.pool<=1.13&&t.wall<=.10);
  assert.ok(p.rx<=.28&&p.height<.19);
  assert.ok(p.color.r>p.color.g&&p.color.g>p.color.b);
  assert.ok(Math.abs(p.y-t.y)<.05);
 }
});

test('wide-field fallen log projection follows the wide view while keeping original ground contacts',()=>{
 const p={x:281.5,z:73.5,d:1.8,angle:.65},height=(x,z)=>x*.02+z*.03;
 const cfg=fallenTrunkConfig(p,height),view=[Math.sin(OVERLAND_YAW),-Math.tan(24.5*Math.PI/180),-Math.cos(OVERLAND_YAW)];
 const proj=longPropProjection({...cfg,view,thickness:1.24});
 assert.ok(proj.point(...cfg.anchorA).distanceTo(new T.Vector3(...cfg.a))<1e-7);
 assert.ok(proj.point(...cfg.anchorB).distanceTo(new T.Vector3(...cfg.b))<1e-7);
 assert.equal(makeGroundedFallenTrunk(p,height,{view,thickness:1.24}).geometry.attributes.position.count,4);
});
