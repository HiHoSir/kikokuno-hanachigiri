import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {fieldTreeForm,pickFieldVolume} from '../../game/field-tree-volume.mjs';
import {fieldTreeVolumeEnabled} from '../../game/field-tree-settings.mjs';
import {buildNorthEastField} from '../../game/northeast-field-scene.mjs';
import {buildOverland} from '../../game/overland-scene.mjs';

test('live field uses the same painted card woodland, with volume reserved for explicit trials',()=>{
 for(const area of ['field','world']){
  assert.equal(fieldTreeVolumeEnabled(area,'lake-exteriors',null),false);
  assert.equal(fieldTreeVolumeEnabled(area,'lake-exteriors','volume'),true);
  for(const mode of ['cards','camera','fixed'])assert.equal(fieldTreeVolumeEnabled(area,'lake-exteriors',mode),false);
  assert.equal(fieldTreeVolumeEnabled(area,'sawane-regions',null),false);
  assert.equal(fieldTreeVolumeEnabled(area,'sawane-regions','volume'),true);
 }
 for(const area of ['valley','lake'])assert.equal(fieldTreeVolumeEnabled(area,'lake-exteriors','volume'),false);
});
test('painted palettes use real canopy depth and tapered roots without billboard UVs',()=>{
 for(const kind of ['cedar','pine','maple','amber']){
  const t={x:2,z:7,y:1,kind,sx:5.1,sy:5,sz:4.9,angle:.71};
  const form=fieldTreeForm(t,()=>1),m=form.crown;
  assert.ok(form.wood.p.length>450&&m.p.length>1300&&m.p.length<19000);
  const max=i=>Math.max(...m.p.filter((_,j)=>j%3===i)),min=i=>Math.min(...m.p.filter((_,j)=>j%3===i));
  assert.ok((max(2)-min(2))/(max(0)-min(0))>.50,kind);
  assert.ok(max(1)-t.y>t.sy*.80&&max(1)-t.y<t.sy*1.13,kind);
  assert.ok(form.wood.p.some((v,i)=>i%3===1&&v<=t.y));
 }
});
test('only a finite set of near-route plants is replaced, with deterministic selection',()=>{
 const trees=Array.from({length:44},(_,x)=>({x,z:x%4,kind:x===0?'pine-far':'pine',sy:3}));
 const pick=pickFieldVolume(trees,(x,z)=>z,9);
 assert.equal(pick.length,9);
 assert.deepEqual(pickFieldVolume(trees,(x,z)=>z,9),pick);
 assert.ok(pick.every(p=>p.kind==='pine'&&p.z<=2));
});
test('both field scenes retain the exact same obstacle checks, water and ground',()=>{
 for(const [label,fn,name] of [['field',buildNorthEastField,'mainland-woodland'],['world',buildOverland,'overland-forest']]){
  function make(active){
   const scene=new T.Scene();Object.assign(scene.userData,{sawaneRegional:true,regionalTreeVolume:active,regionalBoughAtlas:new T.Texture(),regionalTreeAtlas:{middle:new T.Texture(),cedar:new T.Texture()}});
   return {scene,result:fn(scene,false,true,false)};
  }
  const {scene:a,result:p}=make(false), {scene:b,result:q}=make(true);
  const before=a.getObjectByName(name),after=b.getObjectByName(name),solid=b.getObjectByName(name+'-solid-volume');
  assert.ok(!a.getObjectByName(name+'-solid-volume')&&solid?.isMesh,label);
  assert.ok(solid.geometry.attributes.position.count/3<18000,label);
  assert.equal(solid.userData.canopyCameraFacing,undefined);
  assert.ok(solid.userData.updateOccludingCanopy);
  const sprays=b.getObjectByName(name+'-painted-sprays');
  assert.ok(!a.getObjectByName(name+'-painted-sprays')&&sprays?.isMesh,label);
  assert.ok(sprays.geometry.attributes.position.count/3<1300,label);
  for(const m of [solid,sprays]){
   assert.equal(m.userData.canopyCameraFacing,undefined);
   assert.equal(b.getObjectByName(m.name+'-fade-color')?.material.blendDstAlpha,T.ZeroFactor);
  }
  assert.ok(after.children.some(m=>m.material.map));
  assert.deepEqual(after.userData.natureCanopies,before.userData.natureCanopies,label);
  for(let x=-20;x<22;x+=1.25)for(let z=-19;z<20;z+=.79){
   assert.equal(p.height(x,z),q.height(x,z));
   assert.equal(p.obstacles.blocks(x,z,x+.15,z-.28),q.obstacles.blocks(x,z,x+.15,z-.28));
  }
 }
});
