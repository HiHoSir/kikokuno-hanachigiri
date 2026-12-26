import test from 'node:test';import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {createTenguModel,tenguModelStats} from '../../game/tengu-3d.mjs';
const box=o=>new T.Box3().setFromObject(o);
test('closed actual model has head, robes, two articulated wings, fan; no sprites',()=>{
 const a=createTenguModel();let meshes=0;let vertices=0;let triangles=0;
 a.root.traverse(o=>{assert.ok(!o.isSprite);if(o.isMesh){meshes++;vertices+=o.geometry.attributes.position.count;triangles+=o.geometry.index.count/3;assert.ok(o.geometry.attributes.position.array.every(Number.isFinite));}});
 assert.ok(meshes<=20&&meshes>=7);assert.ok(vertices<30000&&triangles<50000);
 for(const n of ['tengu-face','yamabushi-robes','wing-left','wing-right','feather-fan'])assert.ok(a.root.getObjectByName(n),n);
 assert.ok(box(a.root).getSize(new T.Vector3()).z>1.1);
 assert.ok(box(a.root).getSize(new T.Vector3()).x>3.8);
 a.dispose();
});
test('floating feet remain above floor during idle, hit and attack; wings and fan animate without moving root',()=>{
 const a=createTenguModel();const wing=a.root.getObjectByName('wing-left'),arm=a.root.getObjectByName('fan-arm');
 const y0=box(a.root).min.y,r0=wing.rotation.z,f0=arm.rotation.x;
 a.root.position.set(4,0,3);
 a.update({time:1.4,attack:.8,mode:'battle'});
 assert.ok(wing.rotation.z!==r0&&arm.rotation.x!==f0);
 assert.ok(box(a.root).min.y>.35&&box(a.root).min.y<1.6);
 assert.deepEqual(a.root.position.toArray(),[4,0,3]);
 a.update({time:2,hit:1});assert.ok(box(a.root).min.y>.35);
 a.update({reveal:0});assert.equal(a.root.visible,false);
 a.update({reveal:1});assert.equal(a.root.visible,true);assert.ok(y0>.35);
 assert.ok(tenguModelStats().head.triangles>100);
 a.dispose();
});
test('reconciled Tengu lowers his guard and remains alive above the bridge',()=>{
 const a=createTenguModel(),arm=a.root.getObjectByName('fan-arm'),face=a.root.getObjectByName('tengu-face');
 a.update({time:1,mode:'battle',attack:1});const attack=arm.rotation.x;
 a.update({time:1,mode:'peace',reveal:1});
 assert.ok(a.root.visible);assert.ok(arm.rotation.x>attack+.3);assert.ok(face.rotation.x>0);assert.ok(box(a.root).min.y>0);
 a.update({time:2,mode:'depart',lift:4,reveal:1});assert.ok(a.root.visible&&box(a.root).min.y>4);
 a.dispose();
});
