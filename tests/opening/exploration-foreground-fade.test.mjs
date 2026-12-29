import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {createForegroundClearance,createBatchedForegroundClearance,FOREGROUND_OPACITY} from '../../game/foreground-clearance.mjs';

const ground=()=>0;
function setup(){
 const world=new T.Scene(),behind=new T.Mesh(new T.BoxGeometry(2,3,1),new T.MeshBasicMaterial()),adjacent=new T.Mesh(new T.BoxGeometry(2,3,1),new T.MeshBasicMaterial());
 behind.position.set(0,1.5,4);adjacent.position.set(8,1.5,4);world.add(behind,adjacent);
 const cam=new T.PerspectiveCamera();cam.position.set(0,2,8);cam.userData.explorationForeground=true;world.updateMatrixWorld(true);
 return {world,behind,adjacent,cam};
}
test('exploration fade moves smoothly, holds across brief edge gaps and restores only occluding geometry',()=>{
 const {behind,adjacent,cam}=setup(),update=createForegroundClearance([behind,adjacent]),targets=[{x:0,z:0}];
 update(0,cam,targets,ground);
 assert.ok(behind.material.opacity<1&&behind.material.opacity>FOREGROUND_OPACITY);
 const initial=behind.material.opacity;
 for(let t=.05;t<.65;t+=.05)update(t,cam,targets,ground);
 assert.ok(behind.material.opacity<=FOREGROUND_OPACITY+.02&&behind.material.opacity<initial);
 assert.equal(adjacent.material.opacity,1);
 const faded=behind.material.opacity;cam.position.set(8,2,0);
 update(.70,cam,targets,ground);update(.75,cam,targets,ground);
 assert.ok(behind.material.opacity<=faded+.015);
 cam.position.set(0,2,8);update(.80,cam,targets,ground);
 assert.ok(behind.material.opacity<=faded+.015);
 cam.position.set(8,2,0);
 for(let t=.85;t<2;t+=.05)update(t,cam,targets,ground);
 assert.equal(behind.material.opacity,1);assert.equal(adjacent.material.opacity,1);
});
test('software exploration batches fade only the obstructing range',()=>{
 const a=new T.BoxGeometry(2,3,1).toNonIndexed(),b=new T.BoxGeometry(2,3,1).toNonIndexed();
 a.translate(0,1.5,4);b.translate(25,1.5,4);
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.BufferAttribute(new Float32Array([...a.attributes.position.array,...b.attributes.position.array]),3));geometry.computeVertexNormals();
 const n=a.attributes.position.count,o=new T.Mesh(geometry,new T.MeshBasicMaterial()),world=new T.Scene();world.add(o);world.updateMatrixWorld(true);
 const update=createBatchedForegroundClearance([{id:'a',ranges:[{source:o,start:0,count:n}]},{id:'b',ranges:[{source:o,start:n,count:n}]}],{soft:true});
 const cam=new T.PerspectiveCamera();cam.position.set(0,2,8);cam.userData.explorationForeground=true;
 update(0,cam,[{x:0,z:0}],ground);
 assert.equal(o.geometry.drawRange.count,n);
 const active=o.children.filter(x=>x.visible);assert.equal(active.length,1);assert.match(active[0].name,/-a$/);assert.ok(active[0].material.opacity<1&&active[0].material.opacity>FOREGROUND_OPACITY);
 cam.position.set(8,2,0);for(let t=.05;t<1.5;t+=.05)update(t,cam,[{x:0,z:0}],ground);
 assert.equal(o.geometry,geometry);
});

test('CPU renderer honors the exact range of shared foreground geometry',async()=>{
 const {foregroundTriangleRange}=await import('../../game/paint3d.mjs');
 const mesh={userData:{foregroundBatch:true},geometry:{drawRange:{start:36,count:18}}};
 assert.deepEqual(foregroundTriangleRange(mesh,30),[12,18]);
 mesh.geometry.drawRange={start:0,count:39};
 assert.deepEqual(foregroundTriangleRange(mesh,30),[0,13]);
 mesh.geometry.drawRange={start:0,count:Infinity};
 assert.deepEqual(foregroundTriangleRange(mesh,30),[0,30]);
});
