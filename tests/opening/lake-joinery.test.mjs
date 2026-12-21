import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {buildLakeside} from '../../game/lakeside-scene.mjs';
import {lakeCarpentry} from '../../game/architecture.mjs';

test('four uses have deliberate and distinct roof silhouettes, without unbounded ornament',()=>{
 const dims={x:0,y:0,z:0,w:3.25,d:2.4,h:1.92};
 const heights=new Set(), common=3.05;
 for(const id of ['mill','tea','inn','home']){
  const plain={p:[],c:[]},detailed={p:[],c:[]};
  lakeCarpentry(plain,{...dims,id});lakeCarpentry(detailed,{...dims,id,detailed:true});
  assert.ok(detailed.p.length>plain.p.length,'visible detail on '+id);
  assert.ok(detailed.p.length/9<3500,'per-building mesh budget '+id);
  const apex=Math.max(...detailed.p.filter((_,i)=>i%3===1));
  assert.ok(apex<common+.25);
  heights.add(apex.toFixed(2));
 }
 assert.equal(heights.size,4);
});
test('detail preview changes the buildings but keeps signage, routes and walkable ground',()=>{
 const scene=rich=>{const s=new T.Scene();Object.assign(s.userData,{sawaneRegional:true,lakeCarpentry:true,lakeFrontEntry:true,lakeJoinery:rich});return {s,r:buildLakeside(s,false,true,false)};};
 const a=scene(false),b=scene(true);
 assert.notDeepEqual(a.s.getObjectByName('lakeside-carpentry').geometry.attributes.position.array,b.s.getObjectByName('lakeside-carpentry').geometry.attributes.position.array);
 assert.deepEqual(a.s.getObjectByName('shop-signs').userData.shopSigns,b.s.getObjectByName('shop-signs').userData.shopSigns);
 assert.equal(a.r.obstacles.size,b.r.obstacles.size);
 for(let x=-10;x<4;x+=.45)for(let z=-40;z<-12;z+=.6){
  assert.equal(a.r.height(x,z),b.r.height(x,z));
  assert.equal(a.r.obstacles.blocks(x,z,x+.15,z-.28),b.r.obstacles.blocks(x,z,x+.15,z-.28));
 }
});
