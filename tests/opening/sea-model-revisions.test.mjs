import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {hasEnemyModel,enemyModelSource,enemyModelFile} from '../../game/enemy-models.mjs';
function parse(id){const b=readFileSync(new URL('../../game/assets/opponents/'+id+'.glb',import.meta.url));const n=b.readUInt32LE(12);return {j:JSON.parse(b.subarray(20,20+n).toString()),b:b.subarray(28+n)};}
function acc({j,b},i){const a=j.accessors[i],v=j.bufferViews[a.bufferView];return b.subarray((v.byteOffset??0)+(a.byteOffset??0),(v.byteOffset??0)+(a.byteOffset??0)+v.byteLength);}
test('sea painterly revisions preserve species, positions, size, clips and original files',()=>{
 for(const id of ['flyingFish','seaJelly','tideSnake','waveOctopus']){
  assert.ok(hasEnemyModel(id));assert.equal(enemyModelSource(id),id);assert.equal(enemyModelFile(id),id+'-painterlyV2');
  const old=parse(id),next=parse(enemyModelFile(id));
  for(const key of ['nodes','scenes','meshes','animations','accessors','materials'])assert.deepEqual(next.j[key],old.j[key],id+' '+key);
  for(const mesh of old.j.meshes)for(const primitive of mesh.primitives)assert.deepEqual(acc(old,primitive.attributes.POSITION),acc(next,primitive.attributes.POSITION));
  for(const anim of old.j.animations)for(const s of anim.samplers)for(const k of ['input','output'])assert.deepEqual(acc(old,s[k]),acc(next,s[k]));
  assert.equal(next.j.images.length,1);assert.notDeepEqual(old.b,next.b);
 }
});
