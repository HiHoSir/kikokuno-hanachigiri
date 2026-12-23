import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {createRegionalWater,createSawaneWater} from '../../game/sawane-water-surface.mjs';
import {buildLakeside} from '../../game/lakeside-scene.mjs';
import {terrain,grid,origin,WATER,lakeWaterLevel} from '../../game/lakeside.mjs';
import {buildNorthEastField} from '../../game/northeast-field-scene.mjs';
import {fieldGround,fieldGrid} from '../../game/northeast-field.mjs';
import {seatedTerrain,meshGroundHeight} from '../../game/foundation.mjs';
import {addSawanePaddyLife,paddyLifeSites} from '../../game/sawane-paddy-life.mjs';

const depthAt=(x,z,cell)=>{
 const [ox,oz]=origin,a=ox+Math.floor((x-ox)/cell)*cell,b=oz+Math.floor((z-oz)/cell)*cell;
 const u=(x-a)/cell,v=(z-b)/cell,A=terrain(a,b).y,C=terrain(a+cell,b+cell).y;
 return u>=v?A*(1-u)+terrain(a+cell,b).y*(u-v)+C*v:A*(1-v)+terrain(a,b+cell).y*(v-u)+C*u;
};
const checkDepth=(o,bed,level=0)=>{
 const p=o.geometry.attributes.position,d=o.geometry.attributes.waterDepth;
 assert.ok(d,o.name+' has depth attribute');
 assert.equal(d.count,p.count);
 for(let i=0;i<p.count;i+=Math.max(1,Math.floor(p.count/80)))
  assert.ok(Math.abs(d.getX(i)-Math.max(0,p.getY(i)+level-bed(p.getX(i),p.getZ(i))))<.0001,o.name+' actual bottom depth');
};

test('clear horizontal water shares the cave spring transmission without changing legacy water',()=>{
 for(const kind of ['brook','lake','pool']){
  const m=createRegionalWater(kind,undefined,{clearShallows:true,springClarity:true});
  assert.ok(m.transparent);assert.equal(m.depthWrite,false);assert.equal(m.uniforms.springClarity.value,1);
  assert.match(m.fragmentShader,/mix\(\.25,\.70,depthMix\)/);
 }
 assert.equal(createRegionalWater('lake').transparent,false);
 assert.equal(createRegionalWater('pool').uniforms.clearShallows.value,0);
 const old=createRegionalWater('pool',undefined,{clearShallows:true,caveStill:true});
 assert.equal(old.uniforms.caveStill.value,1);assert.equal(old.uniforms.springClarity.value,0);
 const sawane=createSawaneWater({ink:true,clearShallows:true});assert.ok(sawane.transparent);assert.equal(sawane.depthWrite,false);
 assert.match(sawane.fragmentShader,/waterDepth|vWaterDepth/);
});

test('lake and Mizuchi basin read real terrain depth, including restored level without changing geometry x/z',()=>{
 const scene=new T.Scene(),stage=buildLakeside(scene,true,true,false);
 const waters=[];scene.traverse(o=>{if(o.userData.natureWater)waters.push(o);});
 for(const o of waters){assert.ok(o.material.transparent,o.name);checkDepth(o,(x,z)=>depthAt(x,z,grid(true)));}
 const lake=scene.getObjectByName('lake-water-level');assert(lake);
 const y=lake.position.y;
 stage.update(4,false,new T.PerspectiveCamera(),{x:0,z:0},'helped',4,null,4,false,true);
 assert.equal(lake.position.y-y,lakeWaterLevel(true)-WATER);
 for(const o of waters)checkDepth(o,(x,z)=>depthAt(x,z,grid(true)),o.position.y);
});

test('foothill ford uses actual bed depths and keeps waves in motion',()=>{
 const scene=new T.Scene(),stage=buildNorthEastField(scene,false,true,true);
 const water=scene.getObjectByName('foothill-brook');assert.ok(water.material.transparent);
 checkDepth(water,(x,z)=>fieldGround(x,z,fieldGrid(false)));
 stage.update(2,false,null,{x:0,z:0});
 assert.equal(water.material.uniforms.clock.value,2);
});

test('paddy tadpoles really swim below the water surface but above the bed',()=>{
 const scene=new T.Scene(),h=(x,z)=>meshGroundHeight(x,z,.21);
 const s=paddyLifeSites(seatedTerrain,h)[0];const update=addSawanePaddyLife(scene,{ground:seatedTerrain,height:h});
 const fish=scene.getObjectByName('sawane-tadpoles'),m=new T.Matrix4(),p=new T.Vector3();
 update(1,s);fish.getMatrixAt(0,m);p.setFromMatrixPosition(m);
 assert(p.y<s.y&&p.y>h(p.x,p.z),JSON.stringify(p));assert.equal(fish.material.transparent,false);
});

test('overland lake shows its real lakebed while sea beyond the modeled floor stays solid',async()=>{
 const {buildOverland}=await import('../../game/overland-scene.mjs');
 const {overlandFloor,overlandGrid}=await import('../../game/overland.mjs');
 const scene=new T.Scene(),stage=buildOverland(scene,true,true,false);
 const water=scene.getObjectByName('walking-lake'),sea=scene.getObjectByName('walking-sea');
 assert.ok(water?.material.transparent);assert.equal(sea.material.transparent,false);
 checkDepth(water,(x,z)=>overlandFloor(x,z,overlandGrid(true)));
 stage.update(2,false,null,{x:1,z:1});assert.equal(water.material.uniforms.clock.value,2);
});

test('submerged gravel uses the regional stones, never floats or protrudes above low water',async()=>{
 const {submergedStoneSites}=await import('../../game/sawane-water-surface.mjs');
 const sample=(x,z)=>.1*x,water=(x,z)=>.42;
 const sites=submergedStoneSites({bounds:[0,4,0,4],spacing:.5,bed:sample,water});
 assert.deepEqual(sites,submergedStoneSites({bounds:[0,4,0,4],spacing:.5,bed:sample,water}));
 assert.ok(sites.length>4&&sites.length<64);
 for(const p of sites){
  assert.ok(p.y<=sample(p.x,p.z)+.01);
  assert.ok(p.y+p.sy<water(p.x,p.z)-.02);
  assert.ok(['bank','brook'].includes(p.kind));
 }
 assert.equal(submergedStoneSites({bounds:[0,4,0,4],spacing:.5,bed:sample,water:()=>-1}).length,0);
});
