import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {createKyubiModel} from '../../game/tenyo-kyubi.mjs';

test('nine-tailed fox has nine independently attached, animated solid tails and grounded paws',()=>{
 const {root,tails,update}=createKyubiModel(true);assert.equal(tails.length,9); assert.equal(new Set(tails.map(t=>t.name)).size,9);
 root.updateMatrixWorld(true);const box=new T.Box3().setFromObject(root);assert.ok(box.min.y>=-.035&&box.min.y<=.04,`feet: ${box.min.y}`);assert.ok(box.max.y>1.25&&box.max.y<2.4,`height: ${box.max.y}`);
 const before=tails.map(t=>t.quaternion.toArray());update(1);root.updateMatrixWorld(true);assert.ok(tails.every((t,i)=>t.quaternion.toArray().some((v,j)=>Math.abs(v-before[i][j])>1e-6)));
 for(const tail of tails){assert.ok(tail.children.some(o=>o.isMesh));assert.ok(tail.position.distanceTo(tails[4].position)<.31);}
 root.traverse(o=>{if(!o.isMesh)return;assert.ok(o.geometry.attributes.position.count>0);assert.ok([...o.geometry.attributes.position.array].every(Number.isFinite));});
});
