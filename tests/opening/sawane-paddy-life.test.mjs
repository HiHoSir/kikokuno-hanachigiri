import test from 'node:test';
import assert from 'node:assert/strict';
import {Scene,Matrix4,Vector3} from '../../game/assets/three.mjs';
import {seatedTerrain as ground,meshGroundHeight} from '../../game/foundation.mjs';
import {addSawanePaddyLife,paddyLifeSites} from '../../game/sawane-paddy-life.mjs';
import * as life from '../../game/sawane-paddy-life.mjs';
const striderMotion=life.striderMotion;
const height=(x,z)=>meshGroundHeight(x,z,.21);
test('paddy life has a safe shallow-water patch in at least four plots',()=>{
 const sites=paddyLifeSites(ground,height);
 assert.ok(new Set(sites.map(s=>s.plot)).size>=4);
 for(const s of sites)for(const dx of [-.6,0,.6])for(const dz of [-.38,0,.38]){
  const g=ground(s.x+dx,s.z+dz);
  assert.equal(g.type,'paddy');assert.equal(g.i,s.plot);
  assert.ok(height(s.x+dx,s.z+dz)<s.y-.045);
 }
});
test('surface striders and swimming tadpoles are near-only bounded batches',()=>{
 const scene=new Scene(), s=paddyLifeSites(ground,height)[0];
 const update=addSawanePaddyLife(scene,{ground,height});
 const striders=scene.getObjectByName('sawane-water-striders'),tadpoles=scene.getObjectByName('sawane-tadpoles');
 const m=new Matrix4(),before=new Vector3(),after=new Vector3();
 for(const obj of [striders,tadpoles])assert.ok(obj.isInstancedMesh);
 update(0,{x:99,z:99});assert.equal(striders.visible,false);assert.equal(tadpoles.visible,false);
 update(1,s);assert.ok(striders.count>=1&&striders.count<=2);assert.equal(tadpoles.count,striders.count*3);
 striders.getMatrixAt(0,m);before.setFromMatrixPosition(m);assert.ok(before.y>s.y);
 tadpoles.getMatrixAt(0,m);assert.ok(new Vector3().setFromMatrixPosition(m).y<before.y);
 update(2,s);striders.getMatrixAt(0,m);after.setFromMatrixPosition(m);assert.ok(before.distanceTo(after)>.025);
 update(3,{x:99,z:99});assert.equal(striders.count,0);assert.equal(tadpoles.count,0);
});

test('water striders push with their feet, glide a short arc and pause without teleporting',()=>{
 const a=striderMotion(.13),kick=striderMotion(.38),glide=striderMotion(.60),idle=striderMotion(.82),later=striderMotion(.97);
 assert.ok(a.paddle>.25&&kick.paddle<-.25);
 assert.ok(Math.hypot(a.x-kick.x,a.z-kick.z)>.035);
 assert.ok(Math.hypot(kick.x-glide.x,kick.z-glide.z)>.025);
 assert.deepEqual([idle.x,idle.z,idle.angle],[later.x,later.z,later.angle]);
 const finish=striderMotion(.9999),next=striderMotion(1.0001);
 assert.ok(Math.hypot(finish.x-next.x,finish.z-next.z)<.0001);
});

test('visible striders and tadpoles are both smaller, and the strider stroke reaches the middle feet',()=>{
 const scene=new Scene(),s=paddyLifeSites(ground,height)[0],update=addSawanePaddyLife(scene,{ground,height});
 const strider=scene.getObjectByName('sawane-water-striders'),tadpole=scene.getObjectByName('sawane-tadpoles');
 const m=new Matrix4(),scale=new Vector3();
 update(1,s);
 strider.getMatrixAt(0,m);assert.ok(scale.setFromMatrixScale(m).x<.62);
 tadpole.getMatrixAt(0,m);assert.ok(scale.setFromMatrixScale(m).x<.59);
 const joints=strider.geometry.getAttribute('paddleWeight').array;
 assert.ok(joints.includes(0)&&joints.includes(1));
 const a=strider.geometry.getAttribute('instancePaddle');
 const before=a.getX(0);update(1.22,s);assert.notEqual(a.getX(0),before);
 const shader={uniforms:{},vertexShader:'#include <begin_vertex>'};
 strider.material.onBeforeCompile(shader);
 assert.match(shader.vertexShader,/transformed\.z \+= instancePaddle\.x \* paddleWeight/);
});
