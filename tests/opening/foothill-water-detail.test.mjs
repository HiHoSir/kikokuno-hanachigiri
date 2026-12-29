import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {fieldBrook,fieldGround,fieldGrid,fieldTerrain,fieldShore} from '../../game/northeast-field.mjs';
import {regionalRockMetrics} from '../../game/regional-bedrock.mjs';
import {addFieldBrook} from '../../game/foothill-brook-render.mjs';

function sceneBrook(soft=false){
 const scene=new T.Scene();scene.userData.sawaneRegional=true;
 const stage=addFieldBrook(scene,true,soft,true);
 return {scene,stage,ribbon:scene.getObjectByName('foothill-brook')};
}

test('the real foothill water carries signed bank contact and reaches its rendered bank rather than a nominal width',()=>{
 for(const soft of [false,true]){
  const {ribbon}=sceneBrook(soft),geom=ribbon.geometry;
  const pos=geom.getAttribute('position'),bank=geom.getAttribute('brookBankInfo');
  assert.ok(bank,'bank information is carried by the real water mesh');
  assert.equal(bank.count,pos.count);
  let submerged=0,dry=0,contact=0,mouth=0;
  for(let i=0;i<bank.count;i++){
   const x=pos.getX(i),z=pos.getZ(i),y=pos.getY(i),b=fieldBrook(x,z);
   assert.ok(Math.abs(bank.getX(i)-(y-fieldGround(x,z,fieldGrid(soft))))<.00002);
   assert.ok(bank.getY(i)>=.14999&&bank.getZ(i)>=-.00002);
   assert.ok(b.distance<=b.width*1.6+.00002);
   if(bank.getX(i)>0)submerged++; else dry++;
   const mouthDistance=fieldShore(b.center)+.27-z;
   if(mouthDistance<.30&&b.distance<.12){mouth++;assert.ok(bank.getZ(i)<=Math.max(0,mouthDistance)*.23+.00001,'stream alpha dissolves into the sea, rather than a rectangular end');}
   if(Math.abs(bank.getX(i))<.035)contact++;
  }
  assert.ok(submerged>50&&dry>50&&contact>30&&mouth>0);
  const z=-5,b=fieldBrook(0,z),x=b.center+b.width*1.18;
  assert.ok(b.y>fieldGround(x,z,fieldGrid(soft)),'point lies inside actual water');
  const hit=new T.Raycaster(new T.Vector3(x,20,z),new T.Vector3(0,-1,0)).intersectObject(ribbon,false)[0];
  assert.ok(hit,'water reaches the actual shore instead of stopping at nominal 1.10× width');
  assert.match(ribbon.material.fragmentShader,/vBrookBankInfo/);
  assert.match(ribbon.material.fragmentShader,/bankLip/);
 }
});

test('small flowing rock seep ribbons hug natural elevated rock and join the active brook',()=>{
 for(const soft of [false,true]){
  const {scene,stage}=sceneBrook(soft),seep=scene.getObjectByName('foothill-rock-seeps');
  assert.ok(seep&&seep.isMesh);
  assert.equal(seep.material.defines.WATER_MODE,3);
  const {position,uv}=seep.geometry.attributes;
  assert.equal(position.count,uv.count);
  const paths=seep.userData.springPaths;
  assert.ok(paths.length>=1&&paths.length<=2);
  for(const path of paths){
   const start=path[0],end=path.at(-1),b=fieldBrook(end.x,end.z);
   assert.ok(path.length>=6&&start.y-end.y>.35);
   assert.ok(regionalRockMetrics('field',fieldTerrain,start.x,start.z,fieldTerrain(start.x,start.z)).slope>.75);
   assert.ok(b.active&&b.distance<b.width&&Math.abs(end.y-b.y)<.04);
   for(let i=1;i<path.length;i++)assert.ok(path[i].y<=path[i-1].y+.01,'water flows downhill');
   for(const p of path)assert.ok(p.y>=fieldGround(p.x,p.z,fieldGrid(soft))-.001);
  }
  const clock=seep.material.uniforms.clock.value;
  stage.update(1.2,null);
  assert.notEqual(seep.material.uniforms.clock.value,clock);
 }
});

test('the visible upstream water edge begins between grounded source rocks, not a bare rectangular cut',async()=>{
 const {buildNorthEastField}=await import('../../game/northeast-field-scene.mjs');
 const scene=new T.Scene(),stage=buildNorthEastField(scene,false,true,true);
 scene.updateMatrixWorld(true);
 const rocks=scene.getObjectByName('mainland-rock'),b=fieldBrook(0,-14.4);
 let visible=0,covered=0;
 for(let d=-1.20;d<=1.20;d+=.1){
  const x=b.center+d,z=-14.4;
  if(fieldGround(x,z,fieldGrid(false))>b.y-.035)continue;
  visible++;
  const ray=new T.Raycaster(new T.Vector3(x,b.y-.025,z+.6),new T.Vector3(0,0,-1),0,1.5);
  if(ray.intersectObject(rocks,true).length)covered++;
 }
 assert.ok(visible>=5&&covered/visible>=.9,'upstream opening physically enclosed by rock at water height: '+covered+'/'+visible);
 assert.ok(stage.obstacles.blocks(b.center,-15.9,b.center,-14.6),'source rocks use ordinary collision, not a pass-through picture');
});
