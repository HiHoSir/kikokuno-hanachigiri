import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {mountForestLandscape} from '../../game/forest-landscape-scene.mjs';
import {FOREST_SACRED,forestLandmarkBlocks,forestRoadAt,FOREST_SITES} from '../../game/forest-region.mjs';
import {windFloor} from '../../game/wind-field-model.mjs';

test('sacred cedar has its own full 3D trunk, roots, cedar foliage and shimenawa, not a regional canopy',()=>{
 const scene=new T.Scene(),root=new T.Group();scene.add(root);
 const ground=p=>windFloor(p);
 mountForestLandscape(scene,root,{ground});scene.updateMatrixWorld(true);
 const tree=scene.getObjectByName('forest-sacred-yakusugi');
 assert.ok(tree,'unique cedar group is present');
 assert.ok(!scene.getObjectByName('forest-sacred-canopy'));
 const trunk=tree.getObjectByName('forest-sacred-trunk'),roots=tree.getObjectByName('forest-sacred-tree-roots'),leaves=tree.getObjectByName('forest-sacred-cedar-fronds'),rope=tree.getObjectByName('forest-sacred-shimenawa');
 for(const m of [trunk,roots,leaves,rope]){assert.ok(m?.isMesh);assert.ok(m.geometry.index);assert.ok(m.geometry.attributes.normal);assert.ok(m.geometry.attributes.position.array.every(Number.isFinite));}
 const green=roots.geometry.getAttribute('mossCover');assert.ok(green&&green.array.filter(n=>n>.6).length>green.count*.24,'dense moss on grounded roots');
 const bark=trunk.geometry.getAttribute('mossCover');assert.ok(bark&&bark.array.some(n=>n>.8),'moss climbs the bark and limbs');
 const bounds=new T.Box3().setFromObject(tree);const size=bounds.getSize(new T.Vector3());
 assert.ok(size.y>15 && size.y<25);assert.ok(size.x>10 && size.z>8);
 const b=new T.Box3().setFromObject(trunk).getSize(new T.Vector3());assert.ok(b.x>6);
 let tris=0,count=0;tree.traverse(m=>{if(m.isMesh){tris+=m.geometry.index.count/3;count++}});
 assert.ok(count<=5 && tris<90000,'small bounded mobile draw budget');
 const sh=scene.getObjectByName('forest-sacred-hokora');assert.ok(sh);
 const q=FOREST_SACRED;assert.ok(Math.hypot(q.tree.x-q.shrine.x,q.tree.z-q.shrine.z)>q.trunkRadius+q.shrineWidth);
 assert.ok(forestLandmarkBlocks(q.tree,.15));assert.ok(!forestLandmarkBlocks(FOREST_SITES.clearing,.15));
 assert.ok(forestRoadAt(FOREST_SITES.clearing.x,FOREST_SITES.clearing.z).d<.2);
});
