import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {buildWoodworkVillage} from '../../game/woodwork-village-scene.mjs';
import {mountForestAtmosphere} from '../../game/forest-atmosphere.mjs';
import {installLocalDirectionalShadows} from '../../game/local-directional-shadow.mjs';
import {localExplorationPose,applyWalkingLens,portraitCenterShift} from '../../game/walking-camera.mjs';
import {FOREGROUND_OPACITY,createObjectFade} from '../../game/foreground-clearance.mjs';

test('forest tint attached after fade creation keeps the real live material transparent and restores it',()=>{
 const scene=new T.Scene(),mesh=new T.Mesh(new T.BoxGeometry(2,3,1),new T.MeshToonMaterial());
 scene.add(mesh);mesh.name='house';
 const fade=createObjectFade(mesh),fx=mountForestAtmosphere(scene,'woodwork-village',()=>0);
 fx.update(.1,0,{x:0,z:0});
 fade(FOREGROUND_OPACITY);
 assert.equal(mesh.material.visible,false,'opaque mesh must be absent while passes render');
 const color=mesh.getObjectByName('house-foreground-color'),depth=mesh.getObjectByName('house-foreground-depth');
 assert.ok(color.visible&&depth.visible);
 assert.equal(color.material.opacity,FOREGROUND_OPACITY);
 const shader={uniforms:{},vertexShader:'',fragmentShader:'#include <alphatest_fragment>\n#include <opaque_fragment>'};
 color.material.onBeforeCompile(shader);
 assert.ok(shader.uniforms.forestSurfaceShade.value>0,'faded house retains the current forest tint');
 assert.equal(shader.uniforms.foregroundFade.value,FOREGROUND_OPACITY);
 fx.setHandled(['forest-contract'],true);fx.update(.1,1,{x:0,z:0});
 assert.equal(shader.uniforms.forestSurfaceShade.value,0,'cleansing resets the same live tint uniform');
 assert.equal(mesh.material.visible,false,'purification does not reintroduce opaque occlusion');
 fade(1);
 assert.equal(mesh.material.visible,true);assert.equal(mesh.material.opacity,1);assert.ok(!color.visible&&!depth.visible);
});
test('actual woodwork timber roof no longer entirely hides Hizuki under the approved wide and portrait camera',()=>{
 const hero={x:4.3,z:1.3};
 for(const aspect of [852/393,393/852]){
  const scene=new T.Scene(),stage=buildWoodworkVillage(scene,false),house=scene.getObjectByName('woodwork-timber-carpentry');
  const fx=mountForestAtmosphere(scene,'woodwork-village',stage.height);
  const shadow=installLocalDirectionalShadows(scene,'woodwork-village',false);
  const pose=localExplorationPose(hero,stage.height,aspect),cam=new T.PerspectiveCamera(pose.fov,aspect,.09,160);
  cam.userData.explorationForeground=true;cam.position.set(...pose.eye);cam.lookAt(...pose.focus);cam.updateMatrixWorld();
  applyWalkingLens(cam,portraitCenterShift(cam,pose,hero,stage.height(hero.x,hero.z)+.72,true));
  for(let i=0;i<20;i++){const t=i*.06;scene.userData.foregroundClock=t;scene.userData.foregroundTargets=[hero];stage.update(t,false,cam,hero);fx.update(.06,t,hero);shadow(hero);}
  assert.equal(house.material.visible,false,aspect+' real timber mesh must stop opaque drawing');
  assert.equal(house.material.opacity,FOREGROUND_OPACITY);
  const pass=house.getObjectByName('woodwork-timber-carpentry-foreground-color');
  assert.equal(pass?.visible,true);assert.equal(pass.material.opacity,FOREGROUND_OPACITY);
  assert.equal(scene.getObjectByName('woodwork-goods-carpentry').material.visible,true,'other houses remain opaque');
 }
});
