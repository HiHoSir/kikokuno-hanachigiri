import * as T from './assets/three.mjs';
import {initialYaw} from './view.mjs?v=walkAssist1';
import {clayLight} from './clay-layout.mjs';
import {installCanopyFacing} from './canopy-facing.mjs?v=treeFacing1';
import {createTerrainHorizon,terrainHorizonGLSL} from './terrain-horizon-shadow.mjs?v=terrainShadow1';

// Static camera-side projected shadows on outdoor scenery. Local scenes use
// the established map; broad fields use the same bounded pass at lower density.
const outdoorProfile=Object.freeze({extent:23,mapSize:1024,step:8,strength:.40,elevation:.55});
const broadProfile=Object.freeze({extent:36,mapSize:768,step:12,strength:.30,elevation:.55});
const profiles=Object.freeze({
 world:broadProfile,windfield:broadProfile,
 lake:outdoorProfile,
 earth:outdoorProfile,
 field:outdoorProfile,
 clay:Object.freeze({extent:15,mapSize:512,step:6,strength:.31,elevation:.60})
});
const lightYaw=initialYaw-.24;
export function localShadowProfile(area,soft=false){
 const p=soft||area==='room'||area==='interior'||!area?null:(profiles[area]??outdoorProfile);return p?{...p,direction:Object.freeze([-Math.sin(lightYaw),p.elevation,Math.cos(lightYaw)])}:null;
}
export const shadowAnchor=(p,profile)=>({x:Math.round(p.x/profile.step)*profile.step,z:Math.round(p.z/profile.step)*profile.step});
export const caveShadowWeight=(x,z)=>1-.78*clayLight(x,z);
const forbidden=/(?:water|foam|glint|splash|flame|smoke|resident|foreground|fade-|vault|ceiling|submerged|sky|horizon|understory|guardian|ripple|petal|marker|contact-shadow|distant|actor|(?:^|-)npc(?:-|$)|elder|wind-air|grass|herbs|shavings|stream|walking-sea|walking-lake|player-vessel|moored-boat|kite|banner-|sign-ruby)/i;
const surfaceDecoration=/(?:^|[-_])(?:ground|floor|litter|gravel|margin|paddies|decal|shadow|footprint|road-surface|path-surface)(?:[-_]|$)/i;
const solidName=/(?:carpentry|(?:^|-)building|cottage|house|shrine|torii|(?:^|-)gate(?:-|$)|fence|boundary|woodland|(?:^|-)woods|forest|(?:^|-)tree(?:-|$)|(?:^|-)rock(?:-|$)|stones|boulder|timber|well|workbench|(?:^|-)props|pier|landing|(?:^|-)bridge(?:-|$)|cache|dosojin|jizo|structure|monument)/i;
const mats=o=>Array.isArray(o.material)?o.material:[o.material];
function excluded(obj){
 // Character rigs use an unnamed Group with a characterCel surface child.
 // Inherit exclusions for all of its equipment/props, not only the body.
 for(let p=obj;p&&!p.isScene;p=p.parent){
  if(p.userData?.staticShadowDisabled||p.userData?.characterCel||p.children?.some(c=>c.userData?.characterCel))return true;
 }
 return obj.userData?.water||obj.geometry?.attributes?.shoreInfo||mats(obj).some(m=>m?.userData?.waterFamily)||namesOf(obj).some(n=>forbidden.test(n));
}
const casters={
 field:/^(mainland-(?:woodland|rock)|foothill-(?:dense-forest|riparian|painterly-banks))/,
 lake:/^(lakeside-(?:carpentry|cottages|structures|grove|dense-forest)|shore-rocks|far-bank-two-petals|willow-|lakeside-willow)/,
 earth:/^(earth-(?:building-|workshop-|woodland|dense-forest|clay-rocks|architecture-and-objects)|climbing-kiln-chamber-|pottery-fired-clay-)/,
 clay:/^(clay-(?:torch-fixtures|painted-floor-stones|cache-base-|cache-lid-|mining-|mine-|natural-sacred-arch)|cave-(?:floor-rocks|calcite-formations)|earth-architecture-and-objects|spring-mineral-flowers)/
};
export function shadowCasterRole(area,names){
 return Boolean(casters[area]&&!names.some(n=>forbidden.test(n))&&names.some(n=>casters[area].test(n)));
}
export function shadowReceiverRole(area,obj){
 if(!localShadowProfile(area)||excluded(obj))return false;
 if(area==='clay'&&/^(cave-solid-rock-|clay-rock-shelf-)/.test(obj.name))return true;
 return obj.userData?.surface===true||obj.material?.name==='sawane-continuous-ground'||obj.name==='earth-broken-terrain'||obj.name==='earth-healed-terrain';
}
function commonCaster(area,obj){
 if(excluded(obj)||!obj.geometry||obj.isSkinnedMesh||!mats(obj).every(m=>m&&m.visible!==false&&(!m.transparent||m.alphaTest>0)))return false;
 const names=namesOf(obj);
 if(shadowCasterRole(area,names))return true;
 // Cave retains its authored lighting and ceiling exclusions.
 if(area==='clay')return false;
 for(let p=obj;p;p=p.parent)if(p.userData?.staticShadowCaster||p.userData?.natureCanopies||p.userData?.localFenceSegments)return true;
 if(names.some(n=>surfaceDecoration.test(n)))return false;
 if(solidName.test(names.join(' ')))return true;
 // Static scene meshes opt in by default, including unnamed future props.
 // Exclude custom effect shaders unless explicitly tagged as scenery, and
 // genuinely flat surface decorations. No per-map approval list is needed.
 const material=mats(obj);
 if(!material.every(m=>!m.isShaderMaterial&&!m.isRawShaderMaterial))return false;
 obj.geometry.computeBoundingBox();obj.updateWorldMatrix(true,false);
 const bounds=obj.geometry.boundingBox.clone().applyMatrix4(obj.matrixWorld);
 return bounds.max.y-bounds.min.y>.20;
}
function bindPaintedGround(obj,light,uniforms,cave,actorCast=null,materialCache,horizon=null){
 const original=obj.material;if(!original?.isMeshBasicMaterial)return;
 let m=materialCache.get(original);
 if(!m){m=original.clone();m.onBeforeCompile=original.onBeforeCompile;m.customProgramCacheKey=original.customProgramCacheKey.bind(original);m.userData.sharedShadowReceiver=true;materialCache.set(original,m);materialCache.set(m,m);}
 obj.material=m;
 // Sample the actual light view's packed depth map directly on the original
 // world-space terrain fragment. No separate terrain or screen-space overlay.
 if(cave){const p=obj.geometry.attributes.position,weights=new Float32Array(p.count),point=new T.Vector3();obj.updateWorldMatrix(true,false);for(let i=0;i<p.count;i++){point.fromBufferAttribute(p,i).applyMatrix4(obj.matrixWorld);weights[i]=caveShadowWeight(point.x,point.z);}obj.geometry.setAttribute('localCastWeight',new T.BufferAttribute(weights,1));}
 if(!m.userData.shadowShaderBound){
 m.userData.shadowShaderBound=true;
 const previous=m.onBeforeCompile,key=m.customProgramCacheKey();
 m.customProgramCacheKey=()=>key+':local-real-shadow-v1:'+Number(cave)+(actorCast?':actor-trial':'')+(horizon?':terrain-horizon':'');
 m.onBeforeCompile=function(s,r){
  previous.call(this,s,r);Object.assign(s.uniforms,uniforms);
  if(actorCast)Object.assign(s.uniforms,actorCast.uniforms);
  if(horizon)Object.assign(s.uniforms,horizon.uniforms);
  s.vertexShader=(horizon?'varying vec2 vTerrainShadowWorld;\n':'')+'uniform mat4 localCastMatrix; varying vec4 vLocalCast;\n'+(actorCast?actorCast.shader.vertex+'\n':'')+(cave?'attribute float localCastWeight; varying float vLocalCastWeight;\n':'')+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvLocalCast=localCastMatrix*modelMatrix*vec4(transformed,1.0);'+(cave?'vLocalCastWeight=localCastWeight;':'')+(actorCast?'\n'+actorCast.shader.assign:'')+(horizon?'\nvTerrainShadowWorld=(modelMatrix*vec4(transformed,1.)).xz;':''));
  const staticDark='localCastAmount()*localCastStrength'+(cave?'*vLocalCastWeight':'');
  const objectDarkness=actorCast?'max('+staticDark+',actorCastAmount()*actorCastStrength)':staticDark;
  const darkness=horizon?'max('+objectDarkness+',terrainHorizonAmount())':objectDarkness;
  s.fragmentShader=`uniform sampler2D localCastDepth;
uniform float localCastTexel,localCastStrength,localCastReady;
varying vec4 vLocalCast;
${cave?'varying float vLocalCastWeight;':''}
${actorCast?actorCast.shader.fragment:''}
${horizon?terrainHorizonGLSL:''}
float localCastCompare(vec2 uv,float z){
 vec4 d=texture2D(localCastDepth,uv);
 float depth=dot(d,vec4(255./256.,255./65536.,255./16777216.,1./16777216.));
 return step(depth,z-.00025);
}
float localCastAmount(){
 if(localCastReady<.5)return 0.;
 vec3 p=vLocalCast.xyz/vLocalCast.w;
 if(p.x<=0.||p.x>=1.||p.y<=0.||p.y>=1.||p.z<0.||p.z>1.)return 0.;
 vec2 t=vec2(localCastTexel*.65);
 float hit=.25*(localCastCompare(p.xy+vec2(-t.x,-t.y),p.z)+localCastCompare(p.xy+vec2(t.x,-t.y),p.z)+localCastCompare(p.xy+vec2(-t.x,t.y),p.z)+localCastCompare(p.xy+t,p.z));
 float border=min(min(p.x,1.-p.x),min(p.y,1.-p.y));
 return hit*smoothstep(.0,.045,border);
}
`+s.fragmentShader.replace('#include <opaque_fragment>',`outgoingLight*=1.-${darkness};\n#include <opaque_fragment>`);
 };
 m.needsUpdate=true;
 }
 const before=obj.onBeforeRender;
 obj.onBeforeRender=function(...args){
  before.call(this,...args);const map=light.shadow.map;
  if(uniforms.localCastDepth.value!==map?.texture){uniforms.localCastDepth.value=map?.texture??null;uniforms.localCastReady.value=map?1:0;}
 };
}
function bindNativeHorizon(obj,horizon,materialCache){
 const original=obj.material;if(!original||Array.isArray(original))return;
 let m=materialCache.get(original);
 if(!m){m=original.clone();m.onBeforeCompile=original.onBeforeCompile;m.customProgramCacheKey=original.customProgramCacheKey.bind(original);materialCache.set(original,m);materialCache.set(m,m);}
 obj.material=m;
 if(m.userData.terrainHorizonBound)return;
 m.userData.terrainHorizonBound=true;
 const previous=m.onBeforeCompile,key=m.customProgramCacheKey();
 m.customProgramCacheKey=()=>key+':terrain-horizon';
 m.onBeforeCompile=function(s,r){
  previous.call(this,s,r);Object.assign(s.uniforms,horizon.uniforms);
  s.vertexShader='varying vec2 vTerrainShadowWorld;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvTerrainShadowWorld=(modelMatrix*vec4(transformed,1.)).xz;');
  s.fragmentShader=terrainHorizonGLSL+s.fragmentShader.replace('#include <opaque_fragment>','outgoingLight*=1.-terrainHorizonAmount();\n#include <opaque_fragment>');
 };m.needsUpdate=true;
}
const namesOf=obj=>{const names=[];for(let p=obj;p;p=p.parent)if(p.name)names.push(p.name);return names;};
// Returns a bounded shadow-map refresh function. The original caster meshes,
// material alpha tests and poses are used by Three's existing shadow pass.
export function installLocalDirectionalShadows(scene,area,soft=false,actorTrial=null,options={}){
 const actorCast=area==='field'?actorTrial:null;
 const profile=localShadowProfile(area,soft);if(!profile)return null;
 const light=scene.children.find(n=>n.isDirectionalLight);if(!light)return null;
 light.castShadow=true;light.shadow.autoUpdate=false;light.shadow.needsUpdate=true;light.shadow.mapSize.setScalar(profile.mapSize);
 const e=profile.extent;Object.assign(light.shadow.camera,{left:-e,right:e,top:e,bottom:-e,near:1,far:135});
 light.shadow.camera.updateProjectionMatrix();light.shadow.bias=-.00025;light.shadow.normalBias=.024;light.shadow.intensity=.78;light.shadow.radius=1;
 if(!light.target.parent)scene.add(light.target);
 const uniforms={localCastDepth:{value:null},localCastMatrix:{value:light.shadow.matrix},localCastTexel:{value:1/profile.mapSize},localCastStrength:{value:profile.strength},localCastReady:{value:0}};
 const receivers=new Set(),casters=new Set(),terrainSources=new Set(),materialCache=new WeakMap(),boundReceivers=new WeakSet();
 // Same opt-out policy as object shadows: all outdoor ground receives the
 // terrain horizon. Cave torch lighting is deliberately exempt.
 const horizon=options.terrain!==false&&area!=='clay'?createTerrainHorizon(profile):null;
 let last='',lastState='',updates=0,dirty=true;
 const info={area,casters:0,receivers:0,terrainSources:0,terrainMask:null,actorReceivers:0,updates,mapSize:profile.mapSize,light};scene.userData.localDirectionalShadow=info;
 const sync=()=>{info.casters=casters.size;info.receivers=receivers.size;info.terrainSources=terrainSources.size;horizon?.invalidate();info.actorReceivers=actorCast?[...receivers].filter(o=>o.material?.isMeshBasicMaterial).length:0;dirty=true;light.shadow.needsUpdate=true;};
 function register(root){
  let changed=false;
  root.traverse(o=>{
   if(!o.isMesh||receivers.has(o)||casters.has(o))return;
   if(shadowReceiverRole(area,o)){
    receivers.add(o);changed=true;
    if(o.material?.isMeshBasicMaterial){if(!boundReceivers.has(o)){bindPaintedGround(o,light,uniforms,area==='clay',actorCast,materialCache,horizon);boundReceivers.add(o);}}
    else{ o.receiveShadow=true;if(horizon)bindNativeHorizon(o,horizon,materialCache);}
    // Outside the cave every registered ground receiver is actual terrain,
    // including the shared painted material on forest and settlement meshes.
    if(horizon)terrainSources.add(o);
    return;
   }
   if(!commonCaster(area,o))return;
   casters.add(o);changed=true;o.castShadow=true;
   // Keep the accepted local self-shadow policy; new scenery projects onto
   // terrain without an extra native shadow sample on every object surface.
   o.receiveShadow=shadowCasterRole(area,namesOf(o))&&!o.material.isMeshBasicMaterial;
   if(o.userData.canopyCameraFacing&&o.material.map){
    const m=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:o.material.map,alphaTest:o.material.alphaTest,side:T.DoubleSide});
    installCanopyFacing(m,o.userData.canopyCameraFacing);o.customDepthMaterial=m;
   }
  });
  if(changed)sync();
 }
 function unregister(root){
  let changed=false;root.traverse(o=>{if(receivers.delete(o))changed=true;if(terrainSources.delete(o))changed=true;if(casters.delete(o)){changed=true;o.castShadow=false;if(o.customDepthMaterial){o.customDepthMaterial.dispose();o.customDepthMaterial=null;}}});
  if(changed)sync();
 }
 scene.userData.staticShadowRegistry={register,unregister};
 if(horizon)info.releaseTerrain=()=>{horizon.release();dirty=true;};
 register(scene);
 return (hero,state='')=>{
  if(!hero||!Number.isFinite(hero.x)||!Number.isFinite(hero.z))return;
  uniforms.localCastDepth.value=light.shadow.map?.texture??null;uniforms.localCastReady.value=light.shadow.map?1:0;
  const {x,z}=shadowAnchor(hero,profile),key=x+':'+z;
  if(!dirty&&key===last&&state===lastState&&light.shadow.map)return;
  // Before the first renderer pass, repeated game ticks must not change the
  // camera plane or native shadow target continuously.
  if(!dirty&&key===last&&state===lastState&&light.shadow.needsUpdate)return;
  last=key;lastState=state;dirty=false;
  if(horizon&&terrainSources.size){horizon.refresh(terrainSources,{x,z},state);info.terrainMask=horizon.stats();}
  light.target.position.set(x,0,z);
  light.position.set(x+profile.direction[0]*60,profile.direction[1]*60,z+profile.direction[2]*60);
  light.target.updateMatrixWorld();light.shadow.needsUpdate=true;info.updates=++updates;
 };
}

// Cached scenes keep meshes, not inactive GPU shadow targets. Re-entering
// allocates the same bounded map on the next native shadow pass.
export function releaseLocalDirectionalShadow(scene){
 const info=scene?.userData?.localDirectionalShadow;
 info?.releaseTerrain?.();
 const shadow=info?.light?.shadow;
 if(!shadow)return;
 shadow.map?.dispose();shadow.map=null;shadow.mapPass?.dispose();shadow.mapPass=null;shadow.needsUpdate=true;
}
