import {registerNpcFacing,npcFacingYaw} from './npc-conversation.mjs?v=npcShared1';
// The approved Shirotae-Motion-v4 rig, reduced for mobile rather than
// replaced with a directional image. Retains the original skin, materials
// and three authored animation clips.
import * as T from './assets/three.mjs';
import {GLTFLoader} from './assets/gltf/GLTFLoader.mjs';
import {MeshoptDecoder} from './assets/gltf/meshopt_decoder.mjs';
import {SHIROTAE_POSITION} from './tenyo-shirotae-story.mjs?v=inspectReach1';
import {SHRINE_YAW} from './tenyo-sanctum.mjs?v=bridgeVillageSeparate1';

export const SHIROTAE_MODEL=Object.freeze({file:'shirotae-motion-v4-field.glb',height:1.48,idle:'Shirotae_Idle',bow:'Shirotae_Bow',walk:'Shirotae_Walk'});
export function shirotaeYaw(hero){
 const n=SHIROTAE_POSITION,dx=hero?.x-n.x,dz=hero?.z-n.z,d=Math.hypot(dx,dz);
 return d>.17&&d<2?Math.atan2(dx,dz):SHRINE_YAW;
}
function skinMaterial(old,soft){
 const options={map:old.map,color:old.color,side:old.side,alphaTest:old.alphaTest,transparent:false,depthWrite:true};
 const material=soft?new T.MeshLambertMaterial(options):new T.MeshToonMaterial(options);
 if(!soft){
  // Use the exact hero cel-light bands on the skinned normals, so the
  // shrine's green/warm ambient light does not brown her silver hair.
  material.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace(
    'vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;',
    `float d=dot(normalize(normal),normalize(mat3(viewMatrix)*vec3(-12.,18.,13.)));
     float lightBand=.61+.16*smoothstep(-.085,-.055,d)+.22*smoothstep(.225,.255,d)+.17*smoothstep(.655,.685,d);
     vec3 bias=mix(vec3(.96,.965,1.03),vec3(1.035,1.013,.97),smoothstep(.68,1.04,lightBand));
     vec3 outgoingLight=diffuseColor.rgb*lightBand*bias;`
   ).replace('#include <opaque_fragment>','#include <opaque_fragment>\n gl_FragColor.a=.32;');
  };
 }
 return material;
}
export function mountShirotae(scene,height,soft=false,{party=false}={}){
 const n=SHIROTAE_POSITION,root=new T.Group();root.name='tenyo-shirotae';root.position.set(n.x,height(n.x,n.z)+.025,n.z);root.rotation.y=SHRINE_YAW;
 let active=true,partyMode=party;
 scene.add(root);if(!party)registerNpcFacing(scene,'tenyo-shirotae',root,SHRINE_YAW,{enabled:()=>active&&!partyMode&&root.visible});
 let ready=false,mixer=null,idle=null,bow=null,walk=null,previous=null,wanted=SHRINE_YAW,playing='idle',bones=null;
 if(typeof document!=='undefined'){
  const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  loader.loadAsync(new URL('./assets/'+SHIROTAE_MODEL.file+'?v=shirotae3d1',import.meta.url).href).then(gltf=>{
   const model=gltf.scene;model.name='tenyo-shirotae-rig';
   const animations=Object.fromEntries(gltf.animations.map(clip=>[clip.name,clip]));
   if(!animations[SHIROTAE_MODEL.idle]||!animations[SHIROTAE_MODEL.bow]||!animations[SHIROTAE_MODEL.walk])throw Error('Incomplete Shirotae rig');
   const converted=new Map();
   model.traverse(o=>{if(o.isMesh){
    const change=old=>{if(!converted.has(old))converted.set(old,skinMaterial(old,soft));return converted.get(old);};
    o.material=Array.isArray(o.material)?o.material.map(change):change(o.material);
    if(o.isSkinnedMesh)o.frustumCulled=false;
   }});
   bones=Object.fromEntries(['upperarm.L','upperarm.R','forearm.L','forearm.R','chest','head'].map(name=>[name,model.getObjectByName(name)]));
   mixer=new T.AnimationMixer(model);
   idle=mixer.clipAction(animations[SHIROTAE_MODEL.idle]);idle.play();mixer.update(0);
   bow=mixer.clipAction(animations[SHIROTAE_MODEL.bow]);bow.setLoop(T.LoopOnce,1);bow.clampWhenFinished=true;walk=mixer.clipAction(animations[SHIROTAE_MODEL.walk]);
   mixer.addEventListener('finished',event=>{if(event.action===bow){idle.reset().play();bow.crossFadeTo(idle,.18,false);playing='idle';}});
   model.updateMatrixWorld(true);
   const box=new T.Box3().setFromObject(model,true),size=box.getSize(new T.Vector3()),scale=SHIROTAE_MODEL.height/size.y;
   if(!Number.isFinite(scale)||scale<=0)throw Error('Invalid Shirotae height');
   model.scale.multiplyScalar(scale);model.position.y-=box.min.y*scale;
   root.add(model);if(!scene.userData.npcFacingManaged)root.rotation.y=wanted;ready=true;
  }).catch(error=>console.warn('Shirotae model:',error));
 }
 function select(next,speed=1){
  if(!ready)return;
  const actions={idle,bow,walk};
  if(next==='walk')walk.timeScale=Math.min(2.25,Math.max(.50,speed/1.15));
  if(playing===next)return;
  const previousAction=actions[playing],action=actions[next];
  action.reset().play();previousAction.crossFadeTo(action,.15,false);playing=next;
 }
 return {...n,root,isReady:()=>ready,setActive(on){active=Boolean(on);root.visible=active;previous=null;},setPartyMode(on){partyMode=Boolean(on);previous=null;},restoreNpc(){if(party){root.removeFromParent();return;}scene.add(root);root.position.set(n.x,height(n.x,n.z)+.025,n.z);root.rotation.y=SHRINE_YAW;partyMode=false;active=true;root.visible=true;previous=null;select('idle');},
  greet(){if(!active||partyMode||!ready||bow.isRunning())return;select('bow');},
  follow(p,y,heading,speed,t,visible=true){
   partyMode=true;if(!p)return;
   root.visible=Boolean(visible&&ready);root.position.set(p.x,y+.025,p.z);
   if(Number.isFinite(heading)){const a=Math.atan2(Math.sin(heading-root.rotation.y),Math.cos(heading-root.rotation.y));root.rotation.y+=a*.38;}
   const dt=previous===null?0:Math.max(0,Math.min(t-previous,.1));previous=t;
   select(speed>.025?'walk':'idle',speed);
   if(mixer)mixer.update(dt);
  },
  // Reuse the field skeleton and original clothing skin weights. The battle
  // timing preserves the existing trial's preparation, release and recovery
  // phases; no 2D replacement or duplicated character is introduced.
  battleGesture(mode,progress,target,reduce=false){
   if(!ready||!bones||reduce)return;
   const u=Math.max(0,Math.min(1,progress)),ease=v=>v*v*(3-2*v);
   const envelope=u<.26?ease(u/.26):u>.74?ease((1-u)/.26):1;
   const axis=new T.Vector3(1,0,0),rotate=(id,a,parent=true)=>{const bone=bones[id];if(!bone)return;const q=new T.Quaternion().setFromAxisAngle(axis,a);if(parent)bone.quaternion.premultiply(q);else bone.quaternion.multiply(q);};
   if(mode==='paper'||mode==='spell'||mode==='whiteGuard'){
    const right=mode==='paper'?1.08:mode==='whiteGuard'?.82:.92,left=mode==='paper'?.34:mode==='whiteGuard'?.82:.92;
    rotate('upperarm.R',-right*envelope);rotate('upperarm.L',-left*envelope);
    rotate('forearm.R',.45*envelope,false);rotate('forearm.L',.35*envelope,false);
    rotate('chest',-.08*envelope);
   }else if(mode==='enemy'&&target==='white'){const q=Math.sin(Math.PI*Math.max(0,Math.min(1,(u-.35)/.52)));rotate('chest',.16*q);rotate('head',-.10*q);}
  },
 update(hero,t){
  if(!hero||!active||partyMode)return;
  wanted=shirotaeYaw(hero);
  const dt=previous===null?0:Math.max(0,Math.min(t-previous,.1));previous=t;
  if(!scene.userData.npcFacingManaged)root.rotation.y=npcFacingYaw(root.rotation.y,wanted,n,hero,false,dt);
  if(mixer)mixer.update(dt);
 }};
}

