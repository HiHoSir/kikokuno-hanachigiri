import test from 'node:test';
import assert from 'node:assert/strict';
import {inkTreeLibrary,buildInkWoodland} from '../../game/ink-world.mjs';

test('Sawane preview gives each tree family new volume without moving the roots',()=>{
 for(const soft of [false,true]){
  const base=inkTreeLibrary(soft,false), study=inkTreeLibrary(soft,false,true);
  for(const kind of ['cedar','cedar-lean','pine','maple','amber','cedar-far']){
   const a=base[kind].parts,b=study[kind].parts;
   assert.notDeepEqual(a.leaves.p,b.leaves.p,kind);
   assert.deepEqual(b.trunk.p.slice(0,90),a.trunk.p.slice(0,90),kind);
   assert.ok(b.leaves.p.every(Number.isFinite));
   assert.ok(b.leaves.p.length<8200,kind);
  }
 }
});
test('Sawane woodland uses only the existing planting and trunk colliders',()=>{
 const source=[[1,6,3,false],[7,8,3,true],[-1,4,4,false],[-8,-24,4,false,true]];
 const before=buildInkWoodland(source,false);
 const study=buildInkWoodland(source,false,[],false,null,true);
 assert.deepEqual(study.userData.trunks,before.userData.trunks);
 assert.deepEqual(study.userData.natureCanopies,before.userData.natureCanopies);
 const leaves=g=>g.children.find(x=>x.name.startsWith('cedar')&&x.name.endsWith('-leaves')).geometry.attributes.position.array;
 assert.notDeepEqual(leaves(study),leaves(before));
});
