import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {buildLakeside} from '../../game/lakeside-scene.mjs';
import {LAKE_PLOTS,VILLAGER,floorAt,grid,lakeAction,terrain,walkable} from '../../game/lakeside.mjs';
import {lakeInnGroundDetail,paintLakeInnGround,showLakeInnDetail,tintLakeInnGround} from '../../game/lake-inn-detail.mjs';

const inn=LAKE_PLOTS.find(p=>p.id==='inn');
const height=(x,z)=>floorAt(x,z,grid(false));

test('the living lakeside standard gains the inn detail but previous scenery stays available',()=>{
 assert.equal(showLakeInnDetail('lake-exteriors',null),true);
 assert.equal(showLakeInnDetail('lake-exteriors','off'),false);
 assert.equal(showLakeInnDetail('lake-joinery',null),false);
});

test('gravel follows the real road at playable scale, and reed pockets leave the villager and lane free',()=>{
 const p=lakeInnGroundDetail({height,soft:false});
 assert.deepEqual(p,lakeInnGroundDetail({height,soft:false}));
 assert.ok(p.chips.length>=100&&p.chips.length<=230);
 assert.ok(p.bank.length>=12&&p.bank.length<=30);
 assert.ok(p.plants.length>=15&&p.plants.length<=47);
 for(const {x,y,z,size} of p.chips){
  const g=terrain(x,z);
  assert.ok(walkable(x,z,.035)&&Math.min(g.road,g.access)<1.12);
  assert.ok(Math.abs(y-height(x,z))<.035&&size<.15);
  assert.ok(Math.hypot(x-inn.door.x,z-inn.door.z)>.40);
 }
 for(const {x,y,z} of [...p.bank,...p.plants]){
  const g=terrain(x,z);
  assert.ok(g.edge>.10&&Math.min(g.road,g.access)>.60);
  assert.ok(Math.hypot(x-VILLAGER.x,z-VILLAGER.z)>.86);
  assert.ok(Math.abs(y-height(x,z))<.06);
 }
 assert.ok(lakeInnGroundDetail({height,soft:true}).chips.length<p.chips.length);
});

test('path wear is continuous in world space and leaves unrelated ground unchanged',()=>{
 const a=paintLakeInnGround(-4,-25),b=paintLakeInnGround(-3.9999,-25);
 assert.ok(a.strength>.5 && a.dirt>.4);
 for(const key of Object.keys(a))assert.ok(Math.abs(a[key]-b[key])<.005);
 const base={rgb:[.34,.26,.14],mix:.61};
 for(const q of [[-20,-25],[-6,-10],[9,-27],[-3,-36]]){
  assert.equal(paintLakeInnGround(...q).strength,0);
  assert.equal(tintLakeInnGround(...q,base),base);
 }
 assert.notDeepEqual(tintLakeInnGround(-4,-25,base),base);
});

test('detail is rendered in batches, does not change the walkable approach or interaction point',()=>{
 function make(on){
  const world=new T.Scene();
  world.userData={lakeExteriors:true,lakeCarpentry:true,lakeJoinery:true,lakeInnDetail:on,sawaneRegional:true,regionalHerbAtlas:new T.Texture()};
  return {world,stage:buildLakeside(world,false,true,false)};
 }
 const base=make(false),live=make(true);
 assert.equal(base.world.getObjectByName('lake-inn-path-wear'),undefined);
 assert.ok(live.world.getObjectByName('lake-inn-path-wear')?.isMesh);
 assert.ok(live.world.getObjectByName('lake-inn-stone-footing')?.isMesh);
 assert.ok(live.world.getObjectByName('lake-inn-bankside-plants')?.isMesh);
 const chips=live.world.getObjectByName('lake-inn-path-wear');
 assert.ok(chips.geometry.attributes.position.count<12000);
 for(let z=-32;z<-23;z+=.38)for(let x=-8;x<2;x+=.44){
  assert.equal(live.stage.height(x,z),base.stage.height(x,z));
  assert.equal(live.stage.obstacles.blocks(x,z,x+.17,z+.09),base.stage.obstacles.blocks(x,z,x+.17,z+.09));
 }
 assert.equal(lakeAction(inn.door)?.room,undefined);
});
