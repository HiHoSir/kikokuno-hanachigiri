import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {hasEnemyModel,enemyModelSource,enemyModelFile} from '../../game/enemy-models.mjs';
import {FOREST_MODEL_VARIANTS,FOREST_FAUNA_DISPLAY} from '../../game/forest-enemies.mjs';
const original=Object.freeze({
 armoredBeetle:'465e877aa17e6077b2fbea8f5d354b96581e9e547f5a25270ec00fd22ebf2744',
 forestOwl:'307ed73266a7a09309f36c0432e3f0eac437a4ec5576aa2e8058c8bf770548cf',
 forestSnake:'78d2000623d788611d7d215fdb9b92e001ddd3e57b02855474faa27d96d7fb6b'
});
function parse(file){const b=readFileSync(new URL('../../game/assets/opponents/'+file+'.glb',import.meta.url));return {b,j:JSON.parse(b.subarray(20,20+b.readUInt32LE(12)).toString())};}
const clipLengths=j=>Object.fromEntries(j.animations.map(a=>[a.name,Math.max(...a.samplers.map(s=>j.accessors[s.input].max[0]))]));
test('forest art revisions select new files without changing identity, original files or animation coverage',()=>{
 for(const [id,hash] of Object.entries(original)){
  assert.equal(hasEnemyModel(id),true);
  assert.equal(enemyModelSource(id),id);
  if(id==='forestOwl'){
   assert.equal(enemyModelFile(id),id,'owl design revision remains on hold');
   assert.equal(createHash('sha256').update(parse(id).b).digest('hex'),hash);
   continue;
  }
  assert.equal(enemyModelFile(id),id+'-v2');
  const {b:old,j:prior}=parse(id),{b,j}=parse(enemyModelFile(id));
  assert.equal(createHash('sha256').update(old).digest('hex'),hash);
  assert.notDeepEqual(old,b);
  assert.equal(j.meshes.length,prior.meshes.length);
  assert.equal(j.images.length,1);assert.equal(j.materials.length,1);
  assert.deepEqual(clipLengths(j),clipLengths(prior));
  assert.ok(b.length<1_500_000,id+' mobile byte budget');
  const tris=j.meshes.reduce((n,m)=>n+m.primitives.reduce((s,p)=>s+j.accessors[p.indices].count/3,0),0);
  assert.ok(tris<=24000,id+' mobile geometry budget');
  assert.ok(FOREST_FAUNA_DISPLAY[id].height>0);
 }
 for(const [id,{source}] of Object.entries(FOREST_MODEL_VARIANTS))assert.equal(enemyModelFile(id),enemyModelFile(source));
 assert.equal(enemyModelFile('frog'),'frog');
});
