import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import * as T from '../../game/assets/three.mjs';
import * as K from '../../game/tenyo-kyubi.mjs';

test('the runtime uses the approved V34 GLB byte-for-byte and preserves nine independent tail animation tracks',()=>{
 assert.equal(K.KYUBI_MODEL?.file,'kyubi-v34-approved.glb');
 const bytes=fs.readFileSync(new URL('../../game/assets/'+K.KYUBI_MODEL.file,import.meta.url));
 assert.equal(createHash('sha256').update(bytes).digest('hex'),K.KYUBI_MODEL.sha256);
 assert.equal(bytes.readUInt32LE(0),0x46546c67);
 const gltf=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)));
 const tails=gltf.nodes.filter(n=>/^Kyubi_Tail_\d\d$/.test(n.name));
 assert.equal(tails.length,9);
 const clip=gltf.animations.find(a=>a.name==='Kyubi_Idle');
 assert.equal(clip.channels.length,9);
 assert.deepEqual(new Set(clip.channels.map(c=>gltf.nodes[c.target.node].name)),new Set(tails.map(t=>t.name)));
 for(const t of tails)assert.equal(gltf.meshes[t.mesh].primitives[0].targets.length,2);
 for(const c of clip.channels)assert.equal(c.target.path,'weights');
 assert.equal(gltf.images.length,3);
});
test('unloaded Kyubi is invisible and not interactable, then requests the model only when activated',()=>{
 const scene=new T.Scene();let loads=0;
 const k=K.mountKyubi(scene,()=>0,true,{loadModel:()=>{loads++;return new Promise(()=>{});}});
 assert.equal(k.isReady(),false);assert.equal(k.root.visible,false);assert.equal(loads,0);
 k.setActive(true);assert.equal(loads,1);assert.equal(k.root.visible,false);assert.equal(k.isReady(),false);
 k.setActive(false);assert.equal(k.root.visible,false);
 k.setActive(true);assert.equal(loads,1);
});
