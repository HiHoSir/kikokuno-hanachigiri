import {SEA_ENEMY_DISPLAY} from './sea-enemies.mjs?v=seaBattle1';
import {FOREST_MODEL_VARIANTS,FOREST_FAUNA_DISPLAY} from './forest-enemies.mjs';
// Ordinary battle models. All matrices are actor-local; facing is fixed at placement.
import * as T from './assets/three.mjs';
import {GLTFLoader} from './assets/gltf/GLTFLoader.mjs';
import {mergeGeometries} from './assets/gltf/BufferGeometryUtils.mjs';
import {actorLightProfile,makeContactShadow,placeContactShadow} from './contact-light.mjs';
import {ACTOR_ALPHA} from './character-cel.mjs';
import {ENEMY_SIZES} from './enemy-sizes.mjs?v=enemyRegions1';

export const WIND_DISPLAY=Object.freeze({
 ...FOREST_FAUNA_DISPLAY,
 ...SEA_ENEMY_DISPLAY,
 forestWrath:{height:3.35,shadow:[1.12,.72]},
 weasel:{height:.91,shadow:[.26,.39]},kite:{height:1.35,shadow:[.31,.22],air:true},
 gecko:{height:.68,shadow:[.32,.42]},hermit:{height:.88,shadow:[.42,.36]},
 bell:{height:1.42,shadow:[.29,.167],air:true},
 windWoman:{...ENEMY_SIZES.windWoman,air:true}
});
const names=new Set(['forestWrath',...Object.keys(FOREST_FAUNA_DISPLAY),...Object.keys(SEA_ENEMY_DISPLAY),'frog','mouse','crab','redCrab','susuki','tanuki','kodama','moguri','nurikabe','weasel','kite','gecko','hermit','bell','windWoman','kawahime','stonePrincess']);
export const enemyModelSource=id=>FOREST_MODEL_VARIANTS[id]?.source??id;
export const hasEnemyModel=id=>names.has(enemyModelSource(id));
// Asset revisions are separate from species and motion identity; retain the
// approved original meshes for rollback and reproducible art comparison.
const MODEL_REVISIONS=Object.freeze({armoredBeetle:'armoredBeetle-v2',forestOwl:'forestOwl-v2',forestSnake:'forestSnake-v2',flyingFish:'flyingFish-painterlyV2',seaJelly:'seaJelly-painterlyV2',tideSnake:'tideSnake-painterlyV2',waveOctopus:'waveOctopus-painterlyV2'});
export const enemyModelFile=id=>MODEL_REVISIONS[enemyModelSource(id)]??enemyModelSource(id);
const active=new Map(),raw=new Map();
export function modelUsage(){return {buffers:[...raw.keys()],leases:[...active].map(([id,r])=>[id,r.count])};}
export function clearModelCache(){raw.clear();}

// Cache only the two most recent encoded GLBs. No resident decoded images after last release.
async function load(id){
 let bytes=raw.get(id);
 if(!bytes){
  const url=new URL('./assets/opponents/'+enemyModelFile(id)+'.glb',import.meta.url);
  const response=await fetch(url);
  if(!response.ok)throw Error('Enemy '+id+' HTTP '+response.status);
  bytes=await response.arrayBuffer();
 }
 const {scene,animations:clips}=await new GLTFLoader().parseAsync(bytes,'');
 const animations=(FOREST_FAUNA_DISPLAY[id]||SEA_ENEMY_DISPLAY[id]||id==='forestWrath')?[clips.find(c=>c.name==='idle'),clips.find(c=>c.name==='attack')]:clips;
 const sources=[],materials=new Set(),maps=new Set();
 scene.traverse(o=>{if(o.isMesh){sources.push(o.geometry);materials.add(o.material);maps.add(o.material.map);}});
 let geometry;
 try{
  if(!sources.length||sources.length>8||maps.size!==1||!animations[1])throw Error('Unexpected enemy rig '+id);
  const [texture]=maps;
  if(!texture)throw Error('No enemy texture '+id);
  texture.anisotropy=2;
  const bounds=new T.Box3().setFromObject(scene),height=bounds.max.y;
  const intended=ENEMY_SIZES[id]??FOREST_FAUNA_DISPLAY[id]??SEA_ENEMY_DISPLAY[id]??(id==='forestWrath'?WIND_DISPLAY.forestWrath:null);const scale=intended?intended.height/height:1;
  let part=0;
  function copyNode(node){
   const copy=new T.Group();
   copy.name=node.name;copy.position.copy(node.position);copy.quaternion.copy(node.quaternion);copy.scale.copy(node.scale);
   if(node.isMesh){
    copy.userData.part=part;
    node.geometry.setAttribute('piece',new T.Float32BufferAttribute(new Float32Array(node.geometry.attributes.position.count).fill(part++),1));
   }
   for(const child of node.children)copy.add(copyNode(child));
   return copy;
  }
  const template=copyNode(scene);
  geometry=mergeGeometries(sources);
  if(!geometry)throw Error('Incompatible enemy geometry '+id);
  raw.delete(id);raw.set(id,bytes);
  while(raw.size>2)raw.delete(raw.keys().next().value);
  const framingBounds=id==='forestWrath'?new T.Box3(bounds.min.clone().multiplyScalar(scale),bounds.max.clone().multiplyScalar(scale)):null;
  return {geometry,template,texture,animations,scale,framingBounds};
 }catch(error){
  geometry?.dispose();
  for(const t of maps){t?.dispose();t?.image?.close?.();}
  throw error;
 }finally{
  for(const g of sources)g.dispose();
  for(const m of materials)m.dispose();
 }
}
export async function acquireEnemyModel(id){
 if(!hasEnemyModel(id))throw Error('Unknown enemy model');
 let record=active.get(id);
 if(!record){
  record={count:0,promise:load(id)};
  active.set(id,record);
 }
 record.count++;
 let asset;
 try{asset=await record.promise;}catch(error){
  if(active.get(id)===record){active.delete(id);raw.delete(id);}
  throw error;
 }
 let released=false;
 return {modelId:id,asset,release(){
  if(released)return;
  released=true;
  if(--record.count===0){
   active.delete(id);asset.geometry.dispose();asset.texture.dispose();asset.texture.image?.close?.();
  }
 }};
}

// The hit frame of the source clip, in normalized time. The field clock owns travel and damage.
const peaks={frog:.65,crab:.53/1.2,redCrab:.53/1.2,tanuki:.53/1.2};
export function enemyMotionPhase(id,{mode,elapsed,timing,hold,reduced,anticipation}){
 if(reduced||hold||!timing||!['enemy','guard','whiteGuard'].includes(mode))return null;
 const start=mode==='enemy'?anticipation:0,impact=timing.impact,end=timing.length;
 if(elapsed<start||elapsed>=end||!(start<impact&&impact<end))return null;
 const peak=peaks[id]??.5;
 return elapsed<=impact?peak*(elapsed-start)/(impact-start):peak+(1-peak)*(elapsed-impact)/(end-impact);
}
function surface(texture,matrices){
 return new T.ShaderMaterial({
  toneMapped:false,
  uniforms:{paint:{value:texture},rig:{value:matrices},grade:{value:new T.Vector3(1,1,1)},amount:{value:1},flash:{value:0}},
  vertexShader:`
   attribute float piece;
   uniform mat4 rig[8];
   varying vec2 st; varying float shade;
   void main(){
    mat4 pose=rig[int(piece)];
    vec3 n=normalize(mat3(modelMatrix)*mat3(pose)*normal);
    float d=dot(n,normalize(vec3(-12.,18.,13.)));
    shade=(d>.67?1.06:d>.24?1.:d>-.07?.94:.86)*mix(.45,1.,smoothstep(.02,.21,abs((mat3(viewMatrix)*n).z)));
    st=uv;
    gl_Position=projectionMatrix*modelViewMatrix*pose*vec4(position,1.);
   }`,
  fragmentShader:`
   varying vec2 st; varying float shade;
   uniform sampler2D paint; uniform vec3 grade;
   uniform float flash; uniform float amount;
   void main(){
    if(amount<1. && fract(dot(floor(gl_FragCoord.xy),vec2(.75487766,.56984029)))>=amount)discard;
    vec3 color=texture2D(paint,st).rgb*grade*shade;
    gl_FragColor=vec4(color*vec3(1.,1.-flash*.25,1.-flash*.28),${ACTOR_ALPHA});
    #include <colorspace_fragment>
   }`
 });
}
export function makeEnemyModel(lease,soft=false){
 const {asset,modelId:id}=lease,spec={...WIND_DISPLAY[id],...ENEMY_SIZES[id]};
 const root=new T.Group(),rig=asset.template.clone(),pivot=rig.children[0];
 const mixer=new T.AnimationMixer(rig),actions=asset.animations.map(a=>mixer.clipAction(a));
 const matrices=Array.from({length:8},()=>new T.Matrix4()),parts=[];
 rig.traverse(n=>{if(n.userData.part!=null)parts[n.userData.part]=n;});
 const material=surface(asset.texture,matrices),mesh=new T.Mesh(asset.geometry,material);
 mesh.frustumCulled=false;mesh.userData.inkForm=2;mesh.userData.characterCel=true;
 mesh.onBeforeRender=(_renderer,scene)=>{
  material.uniforms.grade.value.fromArray(actorLightProfile(scene.userData.actorEnvironment));
  const tint=FOREST_MODEL_VARIANTS[id]?.tint;if(tint)material.uniforms.grade.value.multiply(new T.Vector3(...tint));
  material.uniformsNeedUpdate=true;
 };
 const shadow=makeContactShadow(...spec.shadow,soft);
 root.name='opponent-'+id;root.add(shadow,mesh);if(spec.water)shadow.visible=false;
 let playing=-1,disposed=false;
 function update({time=0,reveal=1,lift=0,squash=0,flash=0,groundHeight,motion}){
  if(disposed)return;
  root.visible=reveal>.02;
  const phase=motion?enemyMotionPhase(id,motion):null,k=phase===null?0:1;
  if(playing!==k){mixer.stopAllAction();actions[k].reset().play();playing=k;}
  const duration=asset.animations[k].duration;
  mixer.setTime(k?phase*duration:motion?.reduced?0:time%duration);
  // The common encounter update has already applied the lunge, hop and recoil.
  pivot.position.z=0;
  if(!spec.air)pivot.position.x=0;
  rig.updateMatrixWorld(true);
  for(let i=0;i<parts.length;i++)matrices[i].copy(parts[i].matrixWorld);
  mesh.scale.set(asset.scale*(1+.32*squash),asset.scale*(1-squash),asset.scale);
  // Keep baked ground compensation while avoiding a second jump on top of the clip.
  const jumps=k&&['frog','mouse','susuki','weasel'].includes(enemyModelSource(id));
  mesh.position.y=.007+(jumps?Math.max(0,lift-pivot.position.y*asset.scale):lift);
  material.uniforms.amount.value=reveal;material.uniforms.flash.value=Math.min(1,Math.max(0,flash));
  mesh.userData.reveal=reveal;
  const {x,y,z}=root.position;
  placeContactShadow(shadow,x,z,y,groundHeight,true);
  const air=spec.air?Math.max(.06,pivot.position.y+(id==='kite'?.43:.04)):0;
  shadow.material.opacity=shadow.userData.contact.baseOpacity*reveal/(1+3*(lift+air));
  root.userData.motion=k?'attack':'idle';root.userData.phase=phase;
 }
 update({});
 return {root,modelId:id,...(asset.framingBounds?{framingBounds:asset.framingBounds}:{}),update,faceOpponent(target){
  root.rotation.y=Math.atan2(target.x-root.position.x,target.z-root.position.z);
  shadow.rotation.y=-root.rotation.y;
 },dispose(){
  if(disposed)return;
  disposed=true;mixer.stopAllAction();mixer.uncacheRoot(rig);
  material.dispose();shadow.geometry.dispose();shadow.material.dispose();root.clear();lease.release();
 }};
}
