import assert from 'node:assert/strict';
import test from 'node:test';
import {overlandSusukiPlanting,overlandSasaPlanting,mountSusukiSprites,windSilvergrassPartition} from '../../game/susuki-habitat.mjs';
import {geography,overlandFloor,overlandWalkable,overlandGrid} from '../../game/overland.mjs';
import {WEST_FIELD_SETTLEMENT_SITES,fieldSettlementContains} from '../../game/field-settlement.mjs';
import * as T from '../../game/assets/three.mjs';
test('silvergrass clusters are grounded on accessible inland grass and leave paths open',()=>{
 const floor=(x,z)=>overlandFloor(x,z,overlandGrid(false),false);
 const p=overlandSusukiPlanting(floor,false);
 assert.ok(p.length>35&&p.length<210,p.length);
 assert.deepEqual(p,overlandSusukiPlanting(floor,false));
 assert.ok(p.some(v=>v.x>20)&&p.some(v=>v.x<4));
 for(const q of p){
  const t=geography(q.x,q.z);
  assert.ok(t.s>1.8&&t.l>1.0&&Math.min(t.road,t.east,t.side)>1.35);
  assert.ok(WEST_FIELD_SETTLEMENT_SITES.every(s=>!fieldSettlementContains(s,q,.55)));
  assert.ok(overlandWalkable(q.x,q.z,.16,false,false));
  assert.ok(Math.abs(q.y-floor(q.x,q.z))<.03);
  assert.ok(q.h>=1.15&&q.h<=1.75);
 }
});
test('painted silvergrass is one camera-facing non-collision batch preserving native aspect',()=>{
 const s=new T.Scene(),g=mountSusukiSprites(s,[{x:0,y:1,z:0,h:1,kind:'susuki'}],'test');
 assert.ok(g.children.length===1);
 assert.equal(g.children[0].userData.canopyCameraFacing.value,1);
 const mesh=g.children[0];
 assert.ok(mesh.geometry.attributes.position.count>0);
 assert.ok(mesh.material.alphaTest>0);
 assert.equal(g.name,'test');
});

test('distinct low native bamboo-grass patches support the mouse habitat without blocking terrain',()=>{
 const floor=(x,z)=>overlandFloor(x,z,overlandGrid(false),false);
 const p=overlandSasaPlanting(floor,false);
 assert.ok(p.length>=12&&p.length<75,p.length);
 assert.deepEqual(p,overlandSasaPlanting(floor,false));
 assert.ok(p.some(v=>v.x<4&&v.z<-6),JSON.stringify(p));
 for(const q of p){
  assert.ok(q.kind.startsWith('sasa-')&&q.h>=.4&&q.h<.7);
  assert.ok(overlandWalkable(q.x,q.z,.16,false,false));
 }
});

test('wind dry grass switches some existing plants to silvergrass without additional density or village changes',()=>{
 const plants=Array.from({length:200},(_,i)=>({x:i,z:0,h:.6,kind:i%2?'fern':'susuki'}));
 const terrain=(x,z)=>({region:x<70?'wind':x<90?'forest':'corridor',kind:'land',shore:x<20?.6:3,forest:x>70&&x<90?.8:.2});
 const {silver,other}=windSilvergrassPartition(plants,terrain);
 assert.ok(silver.length>0);
 assert.equal(silver.length+other.length,150);
 assert.ok(silver.every(p=>p.x>=20&&(p.x<70||p.x>=90)&&p.kind==='susuki'&&p.h>1.4));
 assert.deepEqual(windSilvergrassPartition(plants,terrain,true),{silver:[],other:plants.slice(0,150)});
});
