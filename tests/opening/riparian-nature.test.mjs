import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {riparianScatter,riparianGeometry,mountRiparian} from '../../game/riparian-nature.mjs';
const sample=(x,z)=>({ground:.8+.08*Math.sin(z),waterLow:1,waterHigh:1.04,clear:x>0&&x<2&&z>1&&z<5});
test('riparian groups follow shallow wet banks, avoid paths and stay within their mesh budget',()=>{
 const opts={bounds:[-2,4,-2,9],seed:12,limit:24,sample};
 const rows=riparianScatter(opts);
 assert.ok(rows.length>=5&&rows.length<=24);
 assert.deepEqual(rows,riparianScatter(opts));
 assert.ok(rows.some(r=>r.kind==='reed')&&rows.some(r=>r.kind==='cattail'));
 for(const r of rows){
  assert.ok(sample(r.x,r.z).clear);
  assert.ok(Math.abs(r.y-sample(r.x,r.z).ground)<.04);
  assert.ok(r.h>=.55&&r.h<=1.02);
  assert.ok(rows.filter(p=>Math.hypot(p.x-r.x,p.z-r.z)<.42).length===1);
 }
 assert.ok(riparianScatter({...opts,soft:true}).length<=Math.ceil(opts.limit*.55));
 assert.deepEqual(riparianScatter({...opts,sample:()=>({ground:-1,waterLow:1,waterHigh:1.04,clear:true})}),[]);
});
test('reed and cattail have distinct curved leaves and dimensional stems and seed heads',()=>{
 const rows=[{kind:'reed',x:0,y:0,z:0,h:.88,seed:2},{kind:'cattail',x:1,y:0,z:0,h:.88,seed:5}];
 const {leaves,stems,reedHeads,cattailHeads}=riparianGeometry(rows);
 for(const batch of [leaves,stems,reedHeads,cattailHeads]){
  assert.ok(batch.p.length>=54&&batch.p.length===batch.c.length);
  assert.ok(batch.p.every(Number.isFinite)&&batch.c.every(Number.isFinite));
 }
 const ys=cattailHeads.p.filter((_,i)=>i%3===1);
 assert.ok(Math.max(...ys)-Math.min(...ys)>.12);
 assert.ok(cattailHeads.p.filter((_,i)=>i%3===0).every(x=>x>.65&&x<1.35));
 const scene=new T.Scene(),group=mountRiparian(scene,rows,false,'test-riparian');
 assert.equal(group.name,'test-riparian');
 assert.equal(group.children.filter(o=>o.isMesh).length,4);
 assert.ok(group.children.reduce((sum,o)=>sum+o.geometry.getAttribute('position').count/3,0)<1800);
});

test('all three production terrain builders place rooted and distinct shoreline flora without obstructing their routes',async()=>{
 const {build}=await import('../../game/scene.mjs');
 const {buildLakeside}=await import('../../game/lakeside-scene.mjs');
 const {buildNorthEastField}=await import('../../game/northeast-field-scene.mjs');
 const {fieldTerrain,BROOK_FORD}=await import('../../game/northeast-field.mjs');
 const {pathDistance,streamX,streamWidth}=await import('../../game/world.mjs');
 const {terrain:lakeTerrain}=await import('../../game/lakeside.mjs');
 const {decodeElder}=await import('../../game/valley-cast.mjs');
 const {valleyAssetFor}=await import('./valley-audit-assets.mjs');
 const old=T.TextureLoader.prototype.load;T.TextureLoader.prototype.load=()=>new T.Texture();
 const field=new T.Scene(),valley=new T.Scene(),lake=new T.Scene();
 let fs,vs,ls;
 try{
  const elders=Object.fromEntries(['farmer','host'].map(r=>[r,decodeElder(valleyAssetFor(r))]));
  fs=buildNorthEastField(field,true,true,false);vs=build(valley,true,true,elders,false);ls=buildLakeside(lake,true,true,false);
 }finally{T.TextureLoader.prototype.load=old;}
 for(const [scene,stage,name,clear] of [
  [field,fs,'foothill-riparian',(x,z)=>{const t=fieldTerrain(x,z);return t.road>1.65&&t.lookout>1.45&&t.brook.ford<.12&&Math.abs(t.brook.distance-t.brook.width)<.82&&Math.hypot(x+7.1,z-5.45)>1.1;}],
  [valley,vs,'sawane-riparian',(x,z)=>pathDistance(x,z)>1.4&&Math.abs(Math.abs(x-streamX(z))-streamWidth(z))<.9],
  [lake,ls,'lakeside-riparian',(x,z)=>{const t=lakeTerrain(x,z);return Math.min(t.road,t.detour,t.access)>1.3&&Math.min(Math.abs(t.edge),Math.abs(t.stream-t.width))<.9;}]
 ]){
  const g=scene.getObjectByName(name);assert.ok(g,name);
  const rows=g.userData.riparian;assert.ok(rows.length>=4&&rows.length<=27,name+': '+rows.length);
  assert.ok(rows.some(r=>r.kind==='reed')&&rows.some(r=>r.kind==='cattail'),name);
  assert.ok(g.children.length>=4&&g.children.length<=5);
  assert.ok(g.children.reduce((sum,o)=>sum+o.geometry.getAttribute('position').count/3,0)<10000,name);
  assert.ok(rows.every(p=>rows.filter(q=>Math.hypot(q.x-p.x,q.z-p.z)<.42).length===1),name);
  for(const p of rows){assert.ok(clear(p.x,p.z),JSON.stringify({name,p}));assert.ok(Math.abs(p.y-stage.height(p.x,p.z))<.045,name);}
 }
 const stones=field.getObjectByName('foothill-riparian').userData.pebbles;assert.ok(stones.length>=4&&stones.length<=24);
 assert.ok(stones.every(p=>p.rx<=.20&&p.height<=.23&&Math.hypot(p.x-BROOK_FORD.x,p.z-BROOK_FORD.z)>1.9));
});
