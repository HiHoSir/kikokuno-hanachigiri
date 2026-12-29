import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {localShadowProfile} from '../../game/local-directional-shadow.mjs';
import {createActorDirectionalShadow,actorShadowVertexGLSL,actorShadowVertexAssignGLSL,actorShadowFragmentGLSL} from '../../game/actor-directional-shadow.mjs';

const profile=localShadowProfile('field');
const anchor={x:-10,y:2,z:4};

// Scene/geometry/projection are real Three objects. Only the WebGL submission
// boundary is faked here because node:test cannot create a browser context.
function renderSink(){
 let target=new T.WebGLRenderTarget(4,4),color=new T.Color(.1,.2,.3),alpha=.44;
 const log=[],renderer={autoClear:false,autoClearColor:false,autoClearDepth:true,autoClearStencil:true,
  info:{autoReset:false,render:{calls:7}},shadowMap:{needsUpdate:true},log,
  getRenderTarget:()=>target,getActiveCubeFace:()=>0,getActiveMipmapLevel:()=>0,
  setRenderTarget(t){target=t;},
  getClearColor(out){return out.copy(color);},getClearAlpha:()=>alpha,
  setClearColor(c,a){color.copy(c);alpha=a;},
  render(scene,camera){
   scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);
   const meshes=scene.children.filter(o=>o.isMesh&&o.visible);
   log.push({scene,camera,target,meshes,mats:meshes.map(o=>o.matrixWorld.clone())});
   this.info.render.calls+=meshes.length;
   this.shadowMap.needsUpdate=false;
  }};
 return renderer;
}
function actor(){
 const parent=new T.Group();parent.position.set(1,0,.2);
 const root=new T.Group();root.position.set(anchor.x-1,anchor.y,anchor.z-.2);root.rotation.y=.7;parent.add(root);
 const body=new T.Mesh(new T.BoxGeometry(.7,1.5,.4),new T.MeshBasicMaterial());body.position.y=.75;root.add(body);
 const hidden=new T.Mesh(new T.BoxGeometry(),new T.MeshBasicMaterial());hidden.visible=false;root.add(hidden);
 const contact=new T.Mesh(new T.PlaneGeometry(),new T.MeshBasicMaterial());contact.name='hero-contact-shadow';root.add(contact);
 const fx=new T.Mesh(new T.BoxGeometry(),new T.MeshBasicMaterial({transparent:true,opacity:.5}));root.add(fx);
 return {root,body,hidden,contact,fx};
}

test('the actor-only pass uses original pose geometry and same light projection, without moving or editing the live scene',()=>{
 const {root,body}=actor(),probe=createActorDirectionalShadow(profile),r=renderSink(),previous=r.getRenderTarget(),mat=body.material;
 assert.equal(probe.update(r,[root],anchor,100),true);
 const frame=r.log[0],proxy=frame.meshes[0];
 assert.equal(frame.meshes.length,1);assert.notEqual(proxy,body);assert.equal(proxy.geometry,body.geometry);
 assert.equal(proxy.material.depthPacking,T.RGBADepthPacking);assert.ok(proxy.matrixWorld.equals(body.matrixWorld));
 assert.equal(body.material,mat);assert.equal(body.parent,root);assert.equal(body.castShadow,false);
 assert.equal(r.getRenderTarget(),previous);assert.equal(r.autoClear,false);assert.equal(r.autoClearColor,false);assert.equal(r.shadowMap.needsUpdate,true);
 assert.equal(r.info.autoReset,false);assert.equal(probe.info.drawCalls,1);
 assert.equal(frame.target.width,256);assert.equal(frame.target.height,256);
 assert.equal(probe.uniforms.actorCastReady.value,1);
 const p=body.getWorldPosition(new T.Vector3()),d=new T.Vector3(...profile.direction);
 const q=p.clone().addScaledVector(d,-(p.y-anchor.y)/d.y);
 const a=p.applyMatrix4(probe.uniforms.actorCastMatrix.value),b=q.applyMatrix4(probe.uniforms.actorCastMatrix.value);
 assert.ok(Math.abs(a.x-b.x)<1e-8&&Math.abs(a.y-b.y)<1e-8,'ray intersects terrain at the same texture coordinate');
 assert.ok(b.z>a.z&&a.z>0&&b.z<1,'terrain lies behind the pose along the light ray');
 assert.match(actorShadowVertexGLSL,/actorCastMatrix/);assert.match(actorShadowVertexAssignGLSL,/modelMatrix\*vec4\(transformed/);assert.match(actorShadowFragmentGLSL,/actorCastAmount/);
});

test('cached proxies and target survive unchanged frames, refresh on motion, and release without disposing source assets',()=>{
 const {root,body,hidden}=actor(),probe=createActorDirectionalShadow(profile),r=renderSink();
 assert.equal(probe.update(r,[root],anchor,100),true);
 const original=r.log[0],proxy=original.meshes[0];let disposed=0,bodyDisposed=0;
 original.target.addEventListener('dispose',()=>disposed++);
 body.geometry.addEventListener('dispose',()=>bodyDisposed++);body.material.addEventListener('dispose',()=>bodyDisposed++);
 assert.equal(probe.update(r,[root],anchor,150),false);
 body.geometry.attributes.position.needsUpdate=true;root.position.x+=.12;
 assert.equal(probe.update(r,[root],anchor,160),true);
 assert.equal(r.log.at(-1).meshes[0],proxy);assert.equal(r.log.at(-1).target,original.target);
 root.position.x+=.12;
 assert.equal(probe.update(r,[root],anchor,165),false,'moving re-render is rate-limited');
 hidden.visible=true;assert.equal(probe.update(r,[root],anchor,168),true,'visible caster changes are immediate');
 root.visible=false;assert.equal(probe.update(r,[root],anchor,169),false);
 assert.equal(probe.uniforms.actorCastReady.value,0);
 root.visible=true;assert.equal(probe.update(r,[root],anchor,170),true,'show after disable cannot use stale depth');
 probe.release();assert.equal(disposed,1);assert.equal(bodyDisposed,0);
 assert.equal(probe.uniforms.actorCastDepth.value,null);assert.equal(probe.uniforms.actorCastReady.value,0);
 assert.equal(probe.update(r,[root],anchor,172),true);assert.notEqual(r.log.at(-1).target,original.target);
});

test('skinned companion proxies keep the actual skeleton/bind transform and exclude translucent paper except full opaque ride',()=>{
 const r=renderSink(),probe=createActorDirectionalShadow(profile),root=new T.Group();root.position.set(anchor.x,anchor.y,anchor.z);
 const geometry=new T.BoxGeometry(.3,1,.3),n=geometry.attributes.position.count;
 const indices=new Uint16Array(n*4),weights=new Float32Array(n*4);
 for(let i=0;i<n;i++)weights[i*4]=1;
 geometry.setAttribute('skinIndex',new T.BufferAttribute(indices,4));geometry.setAttribute('skinWeight',new T.BufferAttribute(weights,4));
 const bone=new T.Bone(),skin=new T.SkinnedMesh(geometry,new T.MeshToonMaterial());
 skin.add(bone);root.add(skin);root.updateMatrixWorld(true);skin.bind(new T.Skeleton([bone]));
 const ride=new T.Group();ride.name='shirotae-paper-ride';root.add(ride);
 const paper=new T.Mesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({transparent:true,opacity:.6,depthWrite:true}));ride.add(paper);
 const mark=new T.Mesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({transparent:true,opacity:1}));ride.add(mark);
 assert.equal(probe.update(r,[root],anchor,100),true);
 const proxy=r.log[0].meshes[0];assert.ok(proxy.isSkinnedMesh);
 assert.equal(proxy.skeleton,skin.skeleton);assert.ok(proxy.bindMatrix.equals(skin.bindMatrix));assert.ok(proxy.matrixWorld.equals(skin.matrixWorld));assert.equal(r.log[0].meshes.length,1);
 bone.rotation.x=.3;assert.equal(probe.update(r,[root],anchor,140),true);
 paper.material.opacity=1;assert.equal(probe.update(r,[root],anchor,145),true);
 assert.equal(r.log.at(-1).meshes.length,2);assert.ok(r.log.at(-1).meshes.some(o=>o.geometry===paper.geometry));
 assert.ok(!r.log.at(-1).meshes.some(o=>o.geometry===mark.geometry));
 assert.equal(probe.update({isSoftware:true},[root],anchor,146),false);
 assert.equal(probe.uniforms.actorCastReady.value,0);
});
