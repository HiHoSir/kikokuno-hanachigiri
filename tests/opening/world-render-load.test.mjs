import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {makeExpeditionScene} from '../../game/world-expedition-scene.mjs';
import {migrateWorldPosition} from '../../game/world-atlas-connections.mjs';
import {terrain} from '../../game/world-expedition-model.mjs';
test('identical deep sea is submitted only once behind coastal water and solid land',()=>{
 const scene=new T.Scene(),field=makeExpeditionScene(scene,{soft:true,stage:0});
 field.update(migrateWorldPosition({x:-8.62,z:3.12}));
 const deep=[],coast=[],land=[];
 scene.traverse(o=>{
  if(!o.isMesh)return;
  if(o.geometry?.type==='PlaneGeometry'&&o.geometry.parameters.width===290)deep.push(o);
  const a=o.geometry?.attributes.position;
  if(o.geometry?.attributes.soilPaint)land.push(o);
  else if(a?.count===256&&Array.from({length:a.count},(_,i)=>a.getY(i)).every(y=>y===0))coast.push(o);
 });
 assert.equal(deep.length,1);
 assert.ok(coast.length>0&&land.length>0);
 for(const o of coast){
  const a=o.geometry.attributes.position;
  assert.ok(Array.from({length:a.count},(_,i)=>terrain(a.getX(i),a.getZ(i))).some(t=>t.shore>-8&&t.shore<3),'no uniform deep ocean mesh');
  assert.ok(deep[0].renderOrder>o.renderOrder&&o.renderOrder>land[0].renderOrder);
 }
});
