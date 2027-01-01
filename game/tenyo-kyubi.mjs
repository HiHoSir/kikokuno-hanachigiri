// The user-approved V34 sculpt. Never substitute a procedural fox when loading fails.
// Local +Z faces the player; GLTF's Y-up axes preserve the Blender export.
import * as T from './assets/three.mjs';
import {GLTFLoader} from './assets/gltf/GLTFLoader.mjs';
import {celMaterial} from './toon.mjs';
import {registerNpcFacing} from './npc-conversation.mjs?v=npcShared1';
import {KYUBI_POSITION} from './kyubi-shell-event.mjs?v=coastShoulder1';
export const KYUBI_MODEL=Object.freeze({
 file:'kyubi-v34-approved.glb',sha256:'ec615aa0aa63d310006ffdf1adc6aa74de5597e34f18c5542047c1401dc6ec19',height:2.0,idle:'Kyubi_Idle'
});
const loadApproved=()=>new GLTFLoader().loadAsync(new URL('./assets/'+KYUBI_MODEL.file,import.meta.url).href);
const reduced=()=>globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches??false;
export function prepareKyubiModel(gltf,soft=false){
 const model=gltf.scene;
 const clip=gltf.animations.find(c=>c.name===KYUBI_MODEL.idle);
 const tails=Array.from({length:9},(_,i)=>model.getObjectByName('Kyubi_Tail_'+String(i+1).padStart(2,'0')));
 if(!clip||clip.tracks.length!==9||tails.some(t=>!t||t.morphTargetInfluences?.length!==2))throw Error('Approved Kyubi idle or tails missing');
 // Use the same field material rules as the other 3D characters, preserving
 // all authored diffuse maps and colors. Keep the bell's metallic material.
 const converted=new Map();
 model.traverse(o=>{if(!o.isMesh)return;
  const convert=old=>{
   if(old.metalness>.35)return old;
   if(!converted.has(old)){
    const options={map:old.map,color:old.color,side:old.side,alphaTest:old.alphaTest,transparent:false,depthWrite:true};
    converted.set(old,soft?new T.MeshLambertMaterial(options):celMaterial(options));
   }
   return converted.get(old);
  };
  o.material=Array.isArray(o.material)?o.material.map(convert):convert(o.material);
  // Tail morph extrema extend beyond the bind-pose bounds.
  if(o.morphTargetInfluences)o.frustumCulled=false;
 });
 const mixer=new T.AnimationMixer(model),idle=mixer.clipAction(clip);idle.play();mixer.update(0);
 model.updateMatrixWorld(true);
 const bounds=new T.Box3().setFromObject(model,true),h=bounds.max.y-bounds.min.y;
 if(!Number.isFinite(h)||h<1.2||h>2.4||Math.abs(bounds.min.y)>.035)throw Error('Approved Kyubi bounds invalid');
 const scale=KYUBI_MODEL.height/h;
 model.scale.multiplyScalar(scale);model.position.y-=bounds.min.y*scale;model.name='kyubi-approved-v34';
 return {model,tails,mixer,idle};
}
// Runtime wrapper: load only when the reunion becomes available. A failed
// load is retried on a later activation, never shown as a different shape.
export function mountKyubi(scene,height,soft=false,{loadModel=typeof document!=='undefined'?loadApproved:null}={}){
 const {x,z,r,yaw}=KYUBI_POSITION,root=new T.Group();
 root.name='tenyo-kyubi';root.position.set(x,height(x,z)+.005,z);root.rotation.y=yaw;root.visible=false;scene.add(root);
 let active=false,appearance=null,pending=null,last=null;
 registerNpcFacing(scene,'tenyo-kyubi',root,yaw,{enabled:()=>active&&root.visible});
 function request(){
  if(pending||appearance||!loadModel)return;
  try{
   pending=Promise.resolve(loadModel()).then(gltf=>{
    appearance=prepareKyubiModel(gltf,soft);root.add(appearance.model);root.visible=active;
   }).catch(error=>console.warn('Kyubi V34 model:',error)).finally(()=>{pending=null;});
  }catch(error){console.warn('Kyubi V34 model:',error);pending=null;}
 }
 return {root,x,z,r,isReady:()=>Boolean(appearance),
  setActive(on){active=Boolean(on);root.visible=active&&Boolean(appearance);if(!active){root.rotation.y=yaw;last=null;}else request();},
  greet(){/* Keep the approved independent-tail idle while speaking. */},
  update(_hero,t){
   if(!active||!appearance){last=null;return;}
   const dt=last===null?0:Math.max(0,Math.min(.1,t-last));last=t;
   if(!reduced())appearance.mixer.update(dt);
  }
 };
}
