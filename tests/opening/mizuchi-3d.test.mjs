import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {createMizuchiModel,mizuchiModelStats} from '../../game/mizuchi-3d.mjs';

test('Mizuchi is a real closed-depth multiple-mesh boss, not a sprite',()=>{
 const m=createMizuchiModel(),box=new T.Box3().setFromObject(m.root);
 let meshes=0;m.root.traverse(o=>{if(o.isMesh)meshes++;assert.equal(!!o.isSprite,false)});
 const size=box.getSize(new T.Vector3());assert.equal(meshes,5);
 assert.ok(size.x>4.5&&size.x<5.7);assert.ok(size.y>3&&size.y<4);assert.ok(size.z>1.9);
 assert.ok(box.min.y>=-.10);
 const n=Object.values(mizuchiModelStats()).reduce((a,g)=>a+g.triangles,0);assert.ok(n<40000);
 m.dispose();
});
test('Boss animation changes geometry, facing anchor and reveal state without touching another instance',()=>{
 const a=createMizuchiModel(),b=createMizuchiModel({soft:true});
 const body=a.root.getObjectByName('continuous-scaled-body').children[0];
 const head=a.root.getObjectByName('horned-head'),orig=head.position.clone(),verts=body.geometry.attributes.position.array.slice();
 a.update({time:1,attack:1,flash:.7});assert.ok(head.position.z>orig.z+.1);
 assert.ok(body.geometry.attributes.position.array.some((v,i)=>v!==verts[i]));
 a.update({time:1,hit:1,flash:0});assert.ok(head.position.z<orig.z+.05);
 a.update({reveal:0});assert.equal(a.root.visible,false);assert.equal(b.root.visible,true);
 a.update({time:2,reveal:1});assert.equal(a.root.visible,true);
 a.root.traverse(o=>{if(o.isMesh)assert.ok(o.geometry.attributes.position.array.every(Number.isFinite))});
 a.dispose();b.dispose();
});
