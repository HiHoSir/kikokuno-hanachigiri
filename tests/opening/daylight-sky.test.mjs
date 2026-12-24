import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {readFileSync} from 'node:fs';
test('outdoor builders use the common sky, and cave excludes it',()=>{
 for(const f of ['scene','northeast-field-scene','overland-scene','lakeside-scene','earth-scene','tenyo-sanctum-scene','hanagasumino-return-scene']){
  const source=readFileSync(new URL('../../game/'+f+'.mjs',import.meta.url),'utf8');
  assert.match(source,f==='earth-scene'?/if\(!cave\)mountDaylightSky\(scene,soft\)/:/mountDaylightSky\(scene,soft\)/,f);
 }
 const valley=readFileSync(new URL('../../game/scene.mjs',import.meta.url),'utf8');
 assert.doesNotMatch(valley,/SphereGeometry\(126/);
});
test('sky uses shared cached panorama, drifts continuously and has no depth or shadow',async()=>{
 const {daylightPanorama,daylightPhase,mountDaylightSky,daylightView}=await import('../../game/daylight-sky.mjs');
 const a=daylightPanorama();assert.equal(a,daylightPanorama());assert.equal(a.width,1024);assert.equal(a.height,256);
 assert.equal(a.data.length,1024*256*4);assert.ok(a.data[2]>a.data[0]);
 assert.ok(a.data.some((v,i)=>i%4===0&&v>230&&Math.floor(i/4/1024)>150),'white clouds');
 assert.equal(daylightPhase(100,true),daylightPhase(0,true));assert.notEqual(daylightPhase(100,false),daylightPhase(0,false));assert.ok(Math.abs(daylightPhase(500,false)-daylightPhase(0,false))<1e-8);
 const s=new T.Scene();const sky=mountDaylightSky(s,false);assert.equal(s.children.length,1);assert.equal(mountDaylightSky(s,false),sky);
 assert.equal(sky.geometry.attributes.position.count,4);assert.equal(sky.material.depthTest,false);assert.equal(sky.material.depthWrite,false);assert.equal(sky.castShadow,false);assert.equal(sky.frustumCulled,false);
 const soft=new T.Scene();assert.equal(mountDaylightSky(soft,true),null);assert.equal(soft.children.length,0);assert.equal(soft.userData.daylightSky,true);
 const cam=new T.PerspectiveCamera(44,.46,.1,160);cam.lookAt(0,0,-1);cam.updateMatrixWorld();
 const p=daylightView(cam,0,true);cam.position.x+=10;cam.updateMatrixWorld();assert.deepEqual(daylightView(cam,999,true),p);
 cam.aspect=1.8;assert.ok(daylightView(cam,0,true).span>p.span);
});
