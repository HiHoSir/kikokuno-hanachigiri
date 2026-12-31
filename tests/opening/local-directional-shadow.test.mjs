import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {localShadowProfile,shadowAnchor,shadowCasterRole,shadowReceiverRole,installLocalDirectionalShadows,caveShadowWeight} from '../../game/local-directional-shadow.mjs';
import {celActor} from '../../game/character-cel.mjs';
import {CLAY_TORCHES} from '../../game/clay-layout.mjs';
test('all outdoor scene types including future villages opt in to bounded shadows; rooms do not',()=>{
 assert.equal(localShadowProfile('room'),null);
 for(const area of ['lake','earth','clay','field','world','windfield','earthland','valley','tenyo','island','bridge-village','east-port','woodwork-village','forest-local','future-village']){const p=localShadowProfile(area);assert.ok(p,area);assert.ok(p.mapSize<=1024,area);}
 assert.ok(localShadowProfile('world').extent>localShadowProfile('lake').extent);
 assert.equal(localShadowProfile('lake',true),null);
});
test('bounded static light is on the exploration camera side; refresh is snapped',()=>{
 const p=localShadowProfile('lake'), a=shadowAnchor({x:1,z:1},p), b=shadowAnchor({x:2,z:2},p), c=shadowAnchor({x:19,z:1},p);
 assert.deepEqual(a,b);assert.notDeepEqual(a,c);
 assert.ok(p.direction[0]<0&&p.direction[2]>0&&p.direction[1]>0);
 assert.ok(p.mapSize<=1024&&p.extent<=24);
});
test('classifies actual static scenery and excludes water, dynamic actors, fades and cave ceiling',()=>{
 assert.equal(shadowReceiverRole('lake',{name:'',userData:{surface:true}}),true);
 assert.equal(shadowReceiverRole('clay',{name:'earth-broken-terrain',userData:{}}),true);
 assert.equal(shadowReceiverRole('clay',{name:'cave-solid-rock-1',userData:{}}),true);
 assert.equal(shadowCasterRole('clay',['cave-solid-rock-1']),false);
 for(const n of ['lake-water-level','lakeside-cottages-foreground-inn','earth-resident-1','cave-torch-flames','cave-connected-rock-vault','cave-spring-water'])assert.equal(shadowCasterRole('lake',[n])||shadowCasterRole('clay',[n]),false,n);
 assert.equal(shadowCasterRole('lake',['lakeside-grove','lakeside-grove-branches']),true);
 assert.equal(shadowCasterRole('earth',['earth-building-inn']),true);
 assert.equal(shadowCasterRole('clay',['clay-torch-fixtures','']),true);
});
test('torch-lit cave floor retains illumination',()=>{
 const torch=CLAY_TORCHES[0];assert.ok(caveShadowWeight(torch.x,torch.z)<.3);
 assert.ok(caveShadowWeight(100,100)>.95);
});
test('scene installation uses original light and geometry, not a duplicated floor',()=>{
 const scene=new T.Scene(),light=new T.DirectionalLight(),ground=new T.Mesh(new T.PlaneGeometry(5,5),new T.MeshBasicMaterial()),tree=new T.Mesh(new T.BoxGeometry(),new T.MeshBasicMaterial());
 ground.userData.surface=true;tree.name='lakeside-cottages';scene.add(light,ground,tree);
 const before=scene.children.length,g=ground.geometry,fn=installLocalDirectionalShadows(scene,'lake');
 assert.equal(scene.children.length,before+1);assert.equal(ground.geometry,g);assert.equal(ground.castShadow,false);assert.equal(tree.castShadow,true);
 assert.ok(light.castShadow);assert.equal(light.shadow.autoUpdate,false);
 fn({x:1,z:1});scene.updateMatrixWorld(true);light.shadow.updateMatrices(light);assert.ok(light.shadow.matrix.elements.every(Number.isFinite));assert.ok(light.shadow.camera.bottom<light.shadow.camera.top);assert.equal(light.shadow.needsUpdate,true);light.shadow.map=new T.WebGLRenderTarget(1,1);light.shadow.needsUpdate=false;fn({x:2,z:2});assert.equal(light.shadow.needsUpdate,false);fn({x:19,z:1});assert.equal(light.shadow.needsUpdate,true);
});
test('leaving a local area releases its cached GPU shadow texture and permits recreation',async()=>{
 const {releaseLocalDirectionalShadow}=await import('../../game/local-directional-shadow.mjs');
 const scene=new T.Scene(),light=new T.DirectionalLight(),ground=new T.Mesh(new T.PlaneGeometry(),new T.MeshBasicMaterial()),house=new T.Mesh(new T.BoxGeometry(),new T.MeshBasicMaterial());
 ground.userData.surface=true;house.name='lakeside-cottages';scene.add(light,ground,house);
 const update=installLocalDirectionalShadows(scene,'lake');update({x:0,z:0});const map=new T.WebGLRenderTarget(1024,1024);light.shadow.map=map;light.shadow.needsUpdate=false;
 let disposed=false;map.addEventListener('dispose',()=>{disposed=true;});releaseLocalDirectionalShadow(scene);
 assert.equal(disposed,true);assert.equal(light.shadow.map,null);assert.equal(light.shadow.needsUpdate,true);update({x:0,z:0});assert.ok(light.shadow.needsUpdate);
});

test('foothill uses the village shadow rig for original terrain, trees, rock and banks only',()=>{
 const scene=new T.Scene(),light=new T.DirectionalLight();
 const mesh=(name)=>{const obj=new T.Mesh(new T.BoxGeometry(),new T.MeshBasicMaterial());obj.name=name;scene.add(obj);return obj;};
 const ground=mesh('');ground.userData.surface=true;
 const water=mesh('walking-sea');water.userData.surface=true;water.userData.water=true;
 const trees=mesh('mainland-woodland-cedars'),rock=mesh('mainland-rock-bank-stone'),forest=mesh('foothill-dense-forest-branches'),bank=mesh('foothill-riparian');
 const fade=mesh('mainland-woodland-cedars-fade-color'),sky=mesh('distant-ridges'),actor=mesh('resident');
 scene.add(light);
 const update=installLocalDirectionalShadows(scene,'field');
 assert.deepEqual(localShadowProfile('field'),localShadowProfile('lake'));
 assert.ok(update);assert.equal(scene.userData.localDirectionalShadow.receivers,1);
 for(const o of [trees,rock,forest,bank])assert.equal(o.castShadow,true,o.name);
 for(const o of [water,fade,sky,actor,ground])assert.equal(o.castShadow,false,o.name);
 update({x:-6,z:6});assert.equal(light.shadow.needsUpdate,true);
 assert.equal(localShadowProfile('field',true),null);
});
test('actor-only shadow trial binds to field terrain only, sharing existing static map and selecting max darkness',()=>{
 const make=(area,actor)=>{
  const scene=new T.Scene(),light=new T.DirectionalLight(),ground=new T.Mesh(new T.PlaneGeometry(5,5),new T.MeshBasicMaterial()),tree=new T.Mesh(new T.BoxGeometry(),new T.MeshBasicMaterial());
  ground.userData.surface=true;tree.name=area==='field'?'mainland-woodland-cedars':'lakeside-cottages';scene.add(light,ground,tree);
  const original=ground.geometry,update=installLocalDirectionalShadows(scene,area,false,actor);
  assert.ok(update);assert.equal(original,ground.geometry);
  const shader={uniforms:{},vertexShader:'#include <project_vertex>',fragmentShader:'#include <opaque_fragment>'};
  ground.material.onBeforeCompile(shader);
  return {shader,info:scene.userData.localDirectionalShadow,light};
 };
 const actor={uniforms:{actorCastReady:{value:0},actorCastStrength:{value:.4}},shader:{vertex:'uniform mat4 actorCastMatrix;',assign:'// actor projection',fragment:'float actorCastAmount(){return 1.;}'}};
 const off=make('field',null),on=make('field',actor),lake=make('lake',actor);
 assert.equal(off.info.actorReceivers,0);assert.equal(lake.info.actorReceivers,0);
 assert.equal(on.info.actorReceivers,1);assert.equal(on.shader.uniforms.actorCastReady,actor.uniforms.actorCastReady);
 assert.match(on.shader.vertexShader,/actor projection/);assert.match(on.shader.fragmentShader,/max\(localCastAmount\(\)\*localCastStrength,actorCastAmount\(\)\*actorCastStrength\)/);
 assert.doesNotMatch(off.shader.fragmentShader,/actorCastAmount/);assert.doesNotMatch(lake.shader.fragmentShader,/actorCastAmount/);
 assert.equal(on.light.shadow.autoUpdate,false);assert.equal(on.info.casters,off.info.casters);
});


test('a novel settlement uses common scenery semantics rather than a map name whitelist',()=>{
 const scene=new T.Scene(),light=new T.DirectionalLight();
 const ground=new T.Mesh(new T.PlaneGeometry(5,5),new T.MeshBasicMaterial());ground.material.name='sawane-continuous-ground';
 const solid=new T.Mesh(new T.BoxGeometry(),new T.MeshToonMaterial({vertexColors:true}));solid.geometry.setAttribute('color',new T.BufferAttribute(new Float32Array(solid.geometry.attributes.position.count*3),3));
 const stone=new T.Mesh(new T.BoxGeometry(),new T.MeshBasicMaterial());stone.userData.staticShadowCaster=true;
 const water=solid.clone();water.userData.water=true;
 const actor=solid.clone();actor.name='resident-demo';
 const fade=solid.clone();fade.name='house-fade-depth';
 scene.add(light,ground,solid,stone,water,actor,fade);
 const update=installLocalDirectionalShadows(scene,'future-settlement');assert.ok(update);
 assert.equal(scene.userData.localDirectionalShadow.receivers,1);
 assert.equal(scene.userData.localDirectionalShadow.casters,2);
 for(const o of [solid,stone])assert.ok(o.castShadow);
 for(const o of [water,actor,fade,ground])assert.equal(o.castShadow,false);
});
test('streamed terrain receives one shared shader, and removing a chunk releases registry entries',()=>{
 const scene=new T.Scene(),light=new T.DirectionalLight();scene.add(light);
 const shared=new T.MeshBasicMaterial();shared.name='sawane-continuous-ground';
 const update=installLocalDirectionalShadows(scene,'world');assert.ok(update);
 const chunk=new T.Group(),a=new T.Mesh(new T.PlaneGeometry(),shared),b=new T.Mesh(new T.PlaneGeometry(),shared);
 const prop=new T.Mesh(new T.BoxGeometry(),new T.MeshBasicMaterial());prop.userData.staticShadowCaster=true;
 chunk.add(a,b,prop);scene.add(chunk);scene.userData.staticShadowRegistry.register(chunk);
 assert.equal(scene.userData.localDirectionalShadow.receivers,2);assert.equal(scene.userData.localDirectionalShadow.casters,1);
 assert.equal(a.material,b.material);assert.notEqual(a.material,shared);
 const shader={uniforms:{},vertexShader:'#include <project_vertex>',fragmentShader:'#include <opaque_fragment>'};
 a.material.onBeforeCompile(shader);
 assert.equal((shader.vertexShader.match(/uniform mat4 localCastMatrix/g)||[]).length,1);
 scene.userData.staticShadowRegistry.register(chunk);
 assert.equal(scene.userData.localDirectionalShadow.receivers,2);
 scene.userData.staticShadowRegistry.unregister(chunk);scene.remove(chunk);
 assert.equal(scene.userData.localDirectionalShadow.receivers,0);assert.equal(scene.userData.localDirectionalShadow.casters,0);
 assert.equal(prop.castShadow,false);
 assert.equal(light.shadow.needsUpdate,true);
});


test('default static scenery excludes actual unnamed character rigs and their accessories as a whole',()=>{
 const scene=new T.Scene(),light=new T.DirectionalLight();scene.add(light);
 const geometry=new T.BoxGeometry(1,2,1);geometry.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(geometry.attributes.position.count*3),3));
 const actor=celActor(geometry,2,false),body=actor.children[0],paddle=new T.Mesh(new T.BoxGeometry(.2,1,.3),new T.MeshBasicMaterial());paddle.name='carpentry';actor.add(paddle);
 const terrain=new T.Mesh(new T.PlaneGeometry(),new T.MeshBasicMaterial());terrain.userData.surface=true;
 const novelScenery=new T.Mesh(new T.BoxGeometry(1,2,1),new T.MeshBasicMaterial());
 const optOut=new T.Group();optOut.userData.staticShadowDisabled=true;const optOutProp=new T.Mesh(new T.BoxGeometry(1,2,1),new T.MeshBasicMaterial());optOut.add(optOutProp);
 scene.add(actor,terrain,novelScenery,optOut);
 const update=installLocalDirectionalShadows(scene,'future-village');assert.ok(update);
 assert.ok(novelScenery.castShadow,'new opaque solid prop casts by default even without a name, colors or a tag');
 assert.equal(body.castShadow,false,'actor body must retain its original shadow state');
 assert.equal(paddle.castShadow,false,'actor equipment must inherit exclusion');
 assert.equal(optOutProp.castShadow,false,'explicit opt-out inherits through a whole group');
 assert.equal(scene.userData.localDirectionalShadow.casters,1);
});
