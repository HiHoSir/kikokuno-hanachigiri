import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {naturalBedrock} from '../../game/natural-bedrock.mjs';
const sample=(o={})=>naturalBedrock({x:180,z:147,y:7,dx:1.3,dz:.65,road:6,shore:8,forest:.8,protectedLand:0,moisture:.2,color:new T.Color(0x799556),...o});
test('steep intact bedrock is exposed in coherent patches, grassy slope stays vegetated',()=>{
 const stone=sample(),flat=sample({dx:.05,dz:.06,y:1.5});
 assert.ok(stone.rock>.66,stone.rock);
 assert.ok(stone.forest<flat.forest*.60);
 assert.ok(flat.rock<.12);
 assert.ok(flat.forest>.50);
 assert.notEqual(stone.color.getHex(),flat.color.getHex());
 assert.deepEqual(sample(),stone);
 for(const p of [sample({road:.6}),sample({shore:-1}),sample({protectedLand:1})])assert.equal(p.rock,0);
});

import {buildConnectedWind} from '../../game/wind-field-scene.mjs?v=bridgeVillageSeparate1';
import {overlandFloor,overlandGrid} from '../../game/overland.mjs';
import {toContinuousWorld,WIND_STOPS,windTerrain,windFieldTerrain} from '../../game/wind-field-model.mjs?v=bridgeVillageSeparate1';
import {regionalGroundSample,finishRegionalGround} from '../../game/sawane-regional-art.mjs';
import {groundFinishMaterial} from '../../game/sawane-ground-finish.mjs';
import {buildOverland} from '../../game/overland-scene.mjs';
test('rock paint belongs to the real shared world surfaces; a chunk edge is painted identically on both sides',()=>{
 const scene=new T.Scene(),west={height:(x,z)=>overlandFloor(x,z,overlandGrid(false),true),obstacles:{blocks:()=>false},spawnObstacles:{blocks:()=>false},update(){}};
 const world=buildConnectedWind(scene,false,null,west),p=toContinuousWorld(WIND_STOPS[1].approach),cam=new T.PerspectiveCamera(52,1,.1,160);
 cam.position.set(p.x,15,p.z+12);world.update(0,false,cam,p);
 let exposed=0,road=0,coast=0,edges=0,water=0;const edge=new Map();
 scene.traverse(o=>{
  const r=o.geometry?.attributes.bedrockPaint,ps=o.geometry?.attributes.position;
  if(!r)return;
  assert.equal(r.count,ps.count);
  for(let i=0;i<r.count;i++){
   const x=ps.getX(i),z=ps.getZ(i),v=r.getX(i),t=windFieldTerrain(x+85,z+175);
   assert.ok(Number.isFinite(v)&&v>=0&&v<=1);
   if(['wind','corridor'].includes(t.region)&&t.kind==='land'){
    if(t.road<1.05){assert.equal(v,0);road++;}
    if(t.shore<2.8&&v>.50)coast++;
    if(v>.65)exposed++;
    const key=x+','+z;if(edge.has(key)&&x!==65){assert.ok(Math.abs(v-edge.get(key))<.00001, 'seam '+key);edges++;}edge.set(key,v);
   } else if(t.kind==='sea'){if(t.reefFeature)assert.ok(v>.94,'real reef bedrock');else if(t.y<=-.3)assert.equal(v,0);water++;}
  }
 });
 assert.ok(exposed>100&&road>25&&coast>25&&edges>20&&water>100,{exposed,road,coast,edges,water});
});
test('west field and village/foothill use actual slope exposure without changing the Sawane material',()=>{
 const scene=new T.Scene();buildOverland(scene,false,true,false,false,true);
 const earth=scene.children.find(o=>o.userData.surface&&o.visible);
 const original=earth.geometry.attributes.position.array.slice();
 finishRegionalGround(scene,'world');
 assert.deepEqual(earth.geometry.attributes.position.array,original);
 const r=earth.geometry.attributes.bedrockPaint;
 assert.ok(r.array.some(x=>x>.65)&&r.array.some(x=>x===0));
 assert.equal(earth.material.userData.naturalBedrock,true);
 for(const area of ['field','lake','world']){
  let high=0,low=0;
  for(let x=-20;x<35;x+=2)for(let z=-25;z<20;z+=2){const v=regionalGroundSample(area,x,z);if(v.rock>.65)high++;if(v.rock===0)low++;}
  assert.ok(high>10&&low>10,area+': '+high+'/'+low);
 }
 assert.equal(groundFinishMaterial({forest:true}).userData.naturalBedrock,undefined);
});

import {windPaintedPlants} from '../../game/wind-painted-plants.mjs';
import {createCoastalWind} from '../../game/coastal-wind.mjs';
test('painted understory reuses one cutout material and keeps wind anchors at the actual plant roots',()=>{
 const wind=createCoastalWind(false),map=new T.Texture();
 const plants=[{kind:'fern',x:2,y:1,z:3,h:.43,seed:1},{kind:'susuki',x:4,y:.8,z:3.5,h:.57,seed:2}];
 const o=windPaintedPlants(plants,map,wind,'test-plant-bed');
 const a=o.geometry.attributes.windPlantAnchor,p=o.geometry.attributes.position;
 assert.equal(o.material.map,map);assert.equal(o.material.alphaTest,.48);assert.equal(a.count,p.count);
 assert.equal(a.count,18,'two fern cards and one grass card, one batch');
 for(let i=0;i<a.count;i++){const root=p.getX(i)<3?plants[0]:plants[1];assert.ok(Math.abs(a.getX(i)-root.x)<.00001&&Math.abs(a.getY(i)-root.y)<.00001);assert.ok(Math.abs(a.getZ(i)-root.z)<.00001);}
 assert.equal(o.material.userData.coastalWind,true);
});

import {buildTenyoSanctum} from '../../game/tenyo-sanctum-scene.mjs?v=bridgeVillageSeparate1';
import {buildHanagasumino} from '../../game/hanagasumino-return-scene.mjs';
import {shrineTerrain} from '../../game/tenyo-sanctum.mjs?v=bridgeVillageSeparate1';
import {islandSample,ISLAND_SEA} from '../../game/hanagasumino-return.mjs';
test('sacred shrine and Hanagasumino retain their real land and protected water and path surfaces',()=>{
 for(const [build,name,read,protectedAt] of [
  [buildTenyoSanctum,'tenyo-continuous-ground',shrineTerrain,t=>t.wet>.15||t.path>.69],
  [buildHanagasumino,'hanagasumino-return-land',islandSample,t=>t.y<ISLAND_SEA+.15||t.path<1.05],
 ]){
  const scene=new T.Scene();build(scene,false,true,false);
  const mesh=scene.getObjectByName(name),p=mesh.geometry.attributes.position,rock=mesh.geometry.attributes.bedrockPaint;
  assert.equal(rock.count,p.count);
  let exposed=0,protectedCount=0;
  for(let i=0;i<rock.count;i+=3){
   const t=read(p.getX(i),p.getZ(i)),r=rock.getX(i);
   assert.ok(Number.isFinite(r)&&r>=0&&r<=1);
   assert.ok(Math.abs(p.getY(i)-t.y)<.002);
   if(r>.35)exposed++;
   if(protectedAt(t)){assert.ok(r<.002);protectedCount++;}
  }
  assert.ok(exposed>25&&protectedCount>25,{name,exposed,protectedCount});
 }
});
