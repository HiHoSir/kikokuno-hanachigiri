import {test} from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {createHash} from 'node:crypto';import * as T from '../../game/assets/three.mjs';import * as H from '../../game/hermit-model.mjs';
test('quiet hermit motion is bounded, starts at approved rest shape, has brief symmetric blink, and honors reduced motion',()=>{
 assert.deepEqual(H.hermitIdlePose(0),{breath:0,beard:0,blink:0});
 let max=0,closed=0,half=0,open=0,changes=[];for(let i=0;i<1200;i++){const t=i*.02,p=H.hermitIdlePose(t);assert(p.breath>=0&&p.breath<=1);assert(Math.abs(p.beard)<=1);max=Math.max(max,p.breath);if(p.blink===2)closed++;else if(p.blink===1)half++;else open++;if(i>0)changes.push(Math.abs(p.breath-H.hermitIdlePose(t-.02).breath));}
 assert(max>.9);assert(closed>0&&closed<30);assert(half>0&&open>1100);assert(Math.max(...changes)<.03);assert.deepEqual(H.hermitIdlePose(3.12,true),{breath:0,beard:0,blink:0});
});
test('idle model retains base facial material/color and updates actual morph weights and one face map only',()=>{
 const raw=new T.Group(),geo=new T.BoxGeometry(.6,1.6,.4);geo.translate(0,.8,0);geo.morphAttributes.position=[geo.attributes.position.clone(),geo.attributes.position.clone()];geo.morphAttributes.position[0].name='quietBreath';geo.morphAttributes.position[1].name='beardDrift';
 const map=()=>new T.Texture(),open=map(),half=map(),closed=map(),faceMat=new T.MeshStandardMaterial({map:open,color:0xffffff}),robeMat=new T.MeshStandardMaterial({map:map(),color:0x335c5c});faceMat.name='Face painted age features';robeMat.name='OuterRobe';
 const face=new T.Mesh(geo,faceMat),body=new T.Mesh(geo.clone(),robeMat);raw.add(face,body);const actor=H.prepareHermitModel({scene:raw},'wind',[half,closed]);
 const basePos=actor.position.clone(),bodyMap=body.material.map;let state;for(let i=0;i<120;i++){state=H.updateHermitIdle(actor,.025);assert.equal(body.material.map,bodyMap);if(state.blink===2)assert.equal(face.material.map,closed);if(state.blink===1)assert.equal(face.material.map,half);if(state.blink===0)assert.equal(face.material.map,open);assert.equal(face.morphTargetInfluences[0],state.breath);assert.equal(body.morphTargetInfluences[1],state.beard);}
 assert.ok(actor.position.equals(basePos));H.updateHermitIdle(actor,.01,true);assert.deepEqual(face.morphTargetInfluences,[0,0]);assert.equal(face.material.map,open);
});
test('idle GLB contains approved unmodified base geometry and two zero-default morph targets, no facial or foot deformation',()=>{
 const data=readFileSync(new URL('../../game/assets/'+H.HERMIT_MODEL.file,import.meta.url));assert.equal(createHash('sha256').update(data).digest('hex'),H.HERMIT_MODEL.sha256);const jn=data.readUInt32LE(12),g=JSON.parse(data.toString('utf8',20,20+jn)),buf=data.subarray(28+jn),mesh=g.meshes[0];assert.deepEqual(mesh.weights,[0,0]);assert.deepEqual(mesh.extras.targetNames,['quietBreath','beardDrift']);
 const chunk=i=>{const a=g.accessors[i],v=g.bufferViews[a.bufferView],start=(v.byteOffset??0)+(a.byteOffset??0);return buf.subarray(start,start+v.byteLength);};
 const geometry=createHash('sha256');for(const p of mesh.primitives){assert.equal(p.targets.length,2);for(const index of [p.indices,...Object.values(p.attributes)])geometry.update(chunk(index));const name=g.materials[p.material].name;if(['Face painted age features','Tabi','RiceStraw','RiceStrawWeave'].includes(name))for(const t of p.targets)assert(chunk(t.POSITION).every(x=>x===0),name);}
 assert.equal(geometry.digest('hex'),H.HERMIT_MODEL.baseGeometryDigest);
 assert.equal(mesh.primitives.reduce((n,p)=>n+g.accessors[p.indices].count/3,0),96604);
});
