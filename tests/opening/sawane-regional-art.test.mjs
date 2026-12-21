import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {finishRegionalGround,regionalGroundSample} from '../../game/sawane-regional-art.mjs';
import {regionalWoodland} from '../../game/sawane-regional-tree.mjs';
import {fieldTerrain} from '../../game/northeast-field.mjs';

test('terrain finish gives every shared vertex the same color without moving any vertex',()=>{
 const scene=new T.Scene(),geo=new T.BufferGeometry();
 const p=new Float32Array([0,0,0,1,0,0,1,0,1,0,0,0,1,0,1,0,0,1]);
 geo.setAttribute('position',new T.BufferAttribute(p,3));
 const ground=new T.Mesh(geo,new T.MeshBasicMaterial());ground.userData.surface=true;
 scene.add(ground);
 finishRegionalGround(scene,'field');
 assert.equal(ground.material.name,'sawane-regional-ground-field');
 assert.deepEqual(geo.attributes.position.array,p);
 const c=geo.attributes.color.array;
 assert.deepEqual(c.slice(0,3),c.slice(9,12));
 assert.ok(geo.attributes.soilPaint.array.every(v=>v>=0&&v<=1));
});
test('road and meadow share a softened edge but remain legibly different',()=>{
 const profiles=Array.from({length:52},(_,i)=>{
  const along=i/30,x=-15.0,z=3.7+along;
  return [regionalGroundSample('field',x,z),fieldTerrain(x,z)];
 });
 const paints=profiles.map(([q])=>q.mix);
 assert.ok(new Set(paints.map(n=>n.toFixed(2))).size>5);
 assert.ok(Math.max(...paints)-Math.min(...paints)>.20);
});
test('regional woodland reuses the accepted atlas, anchors trunks and stays in two geometry batches',()=>{
 const tree={kind:'cedar',x:4,y:1.2,z:3,sx:4,sy:4,sz:4,angle:.5,tone:1};
 const p=[tree,{...tree,kind:'pine',x:10},{...tree,kind:'maple-far',x:20}];
 assert.equal(regionalWoodland(p,null,'wood'),null);
 const atlas={middle:new T.Texture(),cedar:new T.Texture()};
 const group=regionalWoodland(p,atlas,'wood',{height:()=>1.2});
 assert.equal(group.children.length,2);
 assert.equal(group.name,'wood');
 assert.deepEqual(group.userData.natureCanopies,p);
 assert.ok(group.children.every(m=>m.material.alphaTest>.25&&m.geometry.index.count/3<150));
 const g=group.children.find(m=>m.material.map===atlas.cedar).geometry.attributes.position;
 assert.ok(Array.from({length:g.count},(_,i)=>[g.getX(i),g.getY(i),g.getZ(i)]).some(([x,y,z])=>Math.abs(x-tree.x)<.015&&Math.abs(y-tree.y)<.09&&Math.abs(z-tree.z)<.08));
});

test('the three playable scenes share the new ground, canopy and water finish without changing routes',async()=>{
 const {buildNorthEastField}=await import('../../game/northeast-field-scene.mjs');
 const {buildOverland}=await import('../../game/overland-scene.mjs');
 const {buildLakeside}=await import('../../game/lakeside-scene.mjs');
 const atlas={middle:new T.Texture(),cedar:new T.Texture()},herbs=new T.Texture(),willowLeaves=new T.Texture();
 const plans=[
  ['field',buildNorthEastField,'mainland-woodland',[-18,24,-17,16]],
  ['world',buildOverland,'overland-forest',[-30,38,-30,16]],
  ['lake',buildLakeside,'lakeside-grove',[-23,13,-38,11]],
 ];
 for(const [area,build,forest,[x0,x1,z0,z1]] of plans){
  const buildAt=preview=>{
   const scene=new T.Scene();
   Object.assign(scene.userData,{sawaneRegional:preview,regionalTreeAtlas:atlas,regionalHerbAtlas:herbs,regionalWillowCards:{willowLeaves}});
   const stage=build(scene,false,true,false);
   if(preview)finishRegionalGround(scene,area);
   return {scene,stage,earth:scene.children.find(o=>o.userData.surface),forest:scene.getObjectByName(forest)};
  };
  const a=buildAt(false),b=buildAt(true);
  assert.deepEqual(a.earth.geometry.attributes.position.array,b.earth.geometry.attributes.position.array,area);
  assert.equal(b.earth.material.name,'sawane-regional-ground-'+area);
  assert.ok(b.forest.children.some(o=>o.material.userData.regionalFocus));
  assert.equal(a.stage.obstacles.size,b.stage.obstacles.size);
  for(let x=x0;x<=x1;x+=1.89)for(let z=z0;z<=z1;z+=1.65){
   assert.equal(a.stage.height(x,z),b.stage.height(x,z),area);
   assert.equal(a.stage.obstacles.blocks(x,z,x+.63,z-.11),b.stage.obstacles.blocks(x,z,x+.63,z-.11),area);
  }
  const water=s=>s.children.filter(o=>o.userData.natureWater);
  assert.equal(water(a.scene).length,water(b.scene).length);
  for(const [i,v] of water(a.scene).entries()){
   const w=water(b.scene)[i];assert.deepEqual(v.geometry.attributes.position.array,w.geometry.attributes.position.array,area);
  }
  if(area==='lake')assert.ok(b.scene.getObjectByName('lakeside-willows'));
 }
});
