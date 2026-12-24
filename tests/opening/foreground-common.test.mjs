import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {FOREGROUND_OPACITY,makeForegroundPasses,createObjectFade,createForegroundClearance} from '../../game/foreground-clearance.mjs';
import {regionalWoodland} from '../../game/sawane-regional-tree.mjs';

test('objects share nearest-surface pass settings while preserving cutout alpha and transforms',()=>{
 const scene=new T.Scene(),g=new T.Group();scene.add(g);
 const original=new T.MeshBasicMaterial({alphaTest:.35,map:new T.Texture()}),o=new T.Mesh(new T.BoxGeometry(),original);o.castShadow=true;g.add(o);
 const fade=createObjectFade(o);
 fade(FOREGROUND_OPACITY);
 const depth=o.children.find(p=>p.name.endsWith('-foreground-depth')),color=o.children.find(p=>p.name.endsWith('-foreground-color'));
 assert.ok(depth&&color);assert.equal(o.material.visible,false);
 assert.equal(depth.geometry,o.geometry);assert.equal(color.geometry,o.geometry);
 assert.equal(depth.material.colorWrite,false);assert.equal(depth.material.depthWrite,true);assert.equal(depth.material.opacity,1);assert.equal(depth.castShadow,true);assert.equal(color.castShadow,false);
 assert.equal(color.material.depthFunc,T.EqualDepth);assert.equal(color.material.depthWrite,false);assert.equal(color.material.opacity,.46);
 assert.equal(original.visible,true);assert.equal(color.material.alphaTest,.35);
 const sh={uniforms:{},vertexShader:'',fragmentShader:'#include <alphatest_fragment>'};
 color.material.onBeforeCompile(sh);assert.match(sh.fragmentShader,/foregroundFade/);
 o.rotation.z=.42;scene.updateMatrixWorld(true);assert.deepEqual(color.matrixWorld.elements,o.matrixWorld.elements);
 o.visible=false;scene.updateMatrixWorld(true);assert.equal(color.parent,o);
 o.visible=true;fade(1);assert.equal(o.material.visible,true);assert.equal(depth.visible,false);assert.equal(color.visible,false);assert.equal(o.material.opacity,1);
});
test('all parts fade together, while hidden optional attachments remain hidden',()=>{
 const scene=new T.Scene(),g=new T.Group(),visible=new T.Mesh(new T.BoxGeometry(2,3,1),new T.MeshBasicMaterial()),ruby=new T.Mesh(new T.BoxGeometry(.2,.2,.2),new T.MeshBasicMaterial());
 visible.position.set(0,1.5,4);ruby.position.set(0,2,4);ruby.visible=false;g.add(visible,ruby);scene.add(g);
 const update=createForegroundClearance([g]),cam=new T.PerspectiveCamera();cam.position.set(0,2,8);scene.updateMatrixWorld(true);
 for(let t=0;t<15;t++)update(t*.1,cam,[{x:0,z:0}],()=>0);
 assert.equal(visible.material.visible,false);assert.equal(ruby.visible,false);
 assert.ok(visible.children.some(p=>p.visible&&p.material.depthFunc===T.EqualDepth));
 cam.position.set(8,2,0);for(let t=15;t<40;t++)update(t*.1,cam,[{x:0,z:0}],()=>0);
 assert.equal(visible.material.visible,true);assert.ok(visible.children.every(p=>!p.visible));
});
test('extra tree draw contains only nearby candidate indices and shares authored vertex data',()=>{
 const tree={kind:'maple',x:0,y:0,z:5,sx:4,sy:4,sz:4,angle:0,tone:1},tex=new T.Texture();
 const trees=[tree,...Array.from({length:48},(_,i)=>({...tree,x:30+i*3,z:15}))];
 const main=regionalWoodland(trees,{middle:tex,cedar:tex},'test-forest').children[0];
 const depth=main.getObjectByName(main.name+'-fade-depth'),color=main.getObjectByName(main.name+'-fade-color');
 const original=main.geometry.index.count;
 main.userData.updateOccludingCanopy(new T.Vector3(0,1,0),new T.Vector3(0,3,9));
 assert.ok(depth.visible&&color.visible);assert.equal(depth.geometry,color.geometry);
 assert.equal(depth.geometry.attributes.position,main.geometry.attributes.position);
 assert.equal(depth.geometry.attributes.treeAnchor,main.geometry.attributes.treeAnchor);
 assert.ok(depth.geometry.drawRange.count>0&&depth.geometry.drawRange.count<original*.15);
 assert.equal(main.geometry.index.count,original);assert.equal(main.geometry.drawRange.count,Infinity);
 const selected=depth.geometry.index.version;main.userData.updateOccludingCanopy(new T.Vector3(0,1,0),new T.Vector3(0,3,9));
 assert.equal(depth.geometry.index.version,selected);
 main.userData.updateOccludingCanopy(new T.Vector3(0,1,8),new T.Vector3(0,3,9));assert.ok(!depth.visible&&!color.visible);
});

test('batched houses preserve normal draw count and fade only the obstructing building range',async()=>{
 const {createBatchedForegroundClearance}=await import('../../game/foreground-clearance.mjs');
 const a=new T.BoxGeometry(2,3,1).toNonIndexed(),b=new T.BoxGeometry(2,3,1).toNonIndexed();
 a.translate(0,1.5,4);b.translate(20,1.5,4);
 const positions=new Float32Array([...a.attributes.position.array,...b.attributes.position.array]);
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(positions,3));geo.computeVertexNormals();
 const n=a.attributes.position.count,o=new T.Mesh(geo,new T.MeshBasicMaterial()),world=new T.Scene();world.add(o);
 const update=createBatchedForegroundClearance([{id:'a',ranges:[{source:o,start:0,count:n}]},{id:'b',ranges:[{source:o,start:n,count:n}]}]);
 const cam=new T.PerspectiveCamera();cam.position.set(0,2,8);world.updateMatrixWorld(true);
 assert.equal(o.geometry,geo);assert.ok(o.children.every(p=>!p.visible));
 update(0,cam,[{x:0,z:0}],()=>0);
 assert.equal(o.geometry.attributes.position,geo.attributes.position);
 assert.equal(o.geometry.drawRange.count,n);assert.deepEqual(Array.from(o.geometry.index.array.slice(0,n)),Array.from({length:n},(_,i)=>i+n));
 const active=o.children.filter(p=>p.visible);assert.equal(active.length,1);assert.equal(active[0].geometry.drawRange.start,0);assert.equal(active[0].geometry.drawRange.count,n);
 cam.position.set(8,2,0);for(let t=1;t<20;t++)update(t*.1,cam,[{x:0,z:0}],()=>0);
 assert.equal(o.geometry,geo);assert.ok(o.children.every(p=>!p.visible));
});

test('lake shop geometry is batched normally, but its own roof and sign fade together',async()=>{
 const {buildLakeside}=await import('../../game/lakeside-scene.mjs'),{LAKE_PLOTS}=await import('../../game/lakeside.mjs');
 const s=new T.Scene();Object.assign(s.userData,{sawaneRegional:true,lakeCarpentry:true,lakeJoinery:true,lakeExteriors:true});
 const stage=buildLakeside(s,false,true,false),shop=LAKE_PLOTS.find(p=>p.id==='tea'),art=s.getObjectByName('lakeside-carpentry'),sign=s.getObjectByName('shop-signs');
 const original=art.geometry,signOriginal=sign.geometry;
 const target={x:shop.x,z:shop.z-shop.d*.5-1},cam=new T.PerspectiveCamera();
 cam.position.set(shop.x,stage.height(shop.x,shop.z)+1.3,shop.z+5);s.updateMatrixWorld(true);
 stage.update(1,false,cam,target);
 assert.notEqual(art.geometry,original);
 assert.ok(art.children.some(p=>p.name.endsWith('-tea')&&p.visible));
 assert.ok(sign.children.some(p=>p.name.endsWith('-tea')&&p.visible));
 assert.ok(art.children.filter(p=>!p.name.endsWith('-tea')).every(p=>!p.visible),'other houses stay opaque');
 cam.position.set(target.x,stage.height(target.x,target.z)+8,target.z);
 for(let i=0;i<18;i++)stage.update(2+i*.1,false,cam,target);
 assert.equal(art.geometry,original);assert.equal(sign.geometry,signOriginal);
});
