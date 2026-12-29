import * as T from './assets/three.mjs';
import {initialYaw} from './view.mjs?v=walkAssist1';
import {clayLight} from './clay-layout.mjs';
import {installCanopyFacing} from './canopy-facing.mjs?v=treeFacing1';

// User-approved static, camera-side projected shadows for local villages,
// foothill and the clay cave. Broad world and wind field remain excluded.
const outdoorProfile=Object.freeze({extent:23,mapSize:1024,step:8,strength:.40,elevation:.55});
const profiles=Object.freeze({
 lake:outdoorProfile,
 earth:outdoorProfile,
 field:outdoorProfile,
 clay:Object.freeze({extent:15,mapSize:512,step:6,strength:.31,elevation:.60})
});
const lightYaw=initialYaw-.24;
export function localShadowProfile(area,soft=false){
 const p=soft?null:profiles[area];return p?{...p,direction:Object.freeze([-Math.sin(lightYaw),p.elevation,Math.cos(lightYaw)])}:null;
}
export const shadowAnchor=(p,profile)=>({x:Math.round(p.x/profile.step)*profile.step,z:Math.round(p.z/profile.step)*profile.step});
export const caveShadowWeight=(x,z)=>1-.78*clayLight(x,z);
const forbidden=/(?:water|foam|glint|splash|flame|smoke|resident|foreground|fade-|vault|ceiling|submerged|sky|horizon|understory|guardian|ripple|petal|marker)/i;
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
 if(!profiles[area]||obj.userData?.water||forbidden.test(obj.name))return false;
 if(area==='lake'||area==='field')return obj.userData?.surface===true;
 if(area==='clay'&&/^(cave-solid-rock-|clay-rock-shelf-)/.test(obj.name))return true;
 return obj.name==='earth-broken-terrain'||obj.name==='earth-healed-terrain';
}
function bindPaintedGround(obj,light,uniforms,cave,actorCast=null){
 const m=obj.material;if(!m?.isMeshBasicMaterial)return;
 // Sample the actual light view's packed depth map directly on the original
 // world-space terrain fragment. No separate terrain or screen-space overlay.
 if(cave){const p=obj.geometry.attributes.position,weights=new Float32Array(p.count),point=new T.Vector3();obj.updateWorldMatrix(true,false);for(let i=0;i<p.count;i++){point.fromBufferAttribute(p,i).applyMatrix4(obj.matrixWorld);weights[i]=caveShadowWeight(point.x,point.z);}obj.geometry.setAttribute('localCastWeight',new T.BufferAttribute(weights,1));}
 const previous=m.onBeforeCompile,key=m.customProgramCacheKey();
 m.customProgramCacheKey=()=>key+':local-real-shadow-v1:'+Number(cave)+(actorCast?':actor-trial':'');
 m.onBeforeCompile=function(s,r){
  previous.call(this,s,r);Object.assign(s.uniforms,uniforms);
  if(actorCast)Object.assign(s.uniforms,actorCast.uniforms);
  s.vertexShader='uniform mat4 localCastMatrix; varying vec4 vLocalCast;\n'+(actorCast?actorCast.shader.vertex+'\n':'')+(cave?'attribute float localCastWeight; varying float vLocalCastWeight;\n':'')+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvLocalCast=localCastMatrix*modelMatrix*vec4(transformed,1.0);'+(cave?'vLocalCastWeight=localCastWeight;':'')+(actorCast?'\n'+actorCast.shader.assign:''));
  const staticDark='localCastAmount()*localCastStrength'+(cave?'*vLocalCastWeight':'');
  const darkness=actorCast?'max('+staticDark+',actorCastAmount()*actorCastStrength)':staticDark;
  s.fragmentShader=`uniform sampler2D localCastDepth;
uniform float localCastTexel,localCastStrength,localCastReady;
varying vec4 vLocalCast;
${cave?'varying float vLocalCastWeight;':''}
${actorCast?actorCast.shader.fragment:''}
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
 const before=obj.onBeforeRender;
 obj.onBeforeRender=function(...args){
  before.call(this,...args);const map=light.shadow.map;
  if(uniforms.localCastDepth.value!==map?.texture){uniforms.localCastDepth.value=map?.texture??null;uniforms.localCastReady.value=map?1:0;}
 };
 m.needsUpdate=true;
}
const namesOf=obj=>{const names=[];for(let p=obj;p;p=p.parent)if(p.name)names.push(p.name);return names;};
// Returns a bounded shadow-map refresh function. The original caster meshes,
// material alpha tests and poses are used by Three's existing shadow pass.
export function installLocalDirectionalShadows(scene,area,soft=false,actorTrial=null){
 const actorCast=area==='field'?actorTrial:null;
 const profile=localShadowProfile(area,soft);if(!profile)return null;
 const light=scene.children.find(n=>n.isDirectionalLight);if(!light)return null;
 const receivers=[],casters=[];scene.traverse(o=>{
  if(!o.isMesh)return;
  if(shadowReceiverRole(area,o)){receivers.push(o);return;}
  if(shadowCasterRole(area,namesOf(o))&&o.material?.visible!==false&&(!o.material?.transparent||o.material.alphaTest>0))casters.push(o);
 });
 if(!receivers.length||!casters.length)return null;
 light.castShadow=true;light.shadow.autoUpdate=false;light.shadow.needsUpdate=true;light.shadow.mapSize.setScalar(profile.mapSize);
 const e=profile.extent;Object.assign(light.shadow.camera,{left:-e,right:e,top:e,bottom:-e,near:1,far:135});
 light.shadow.camera.updateProjectionMatrix();light.shadow.bias=-.00025;light.shadow.normalBias=.024;light.shadow.intensity=.78;light.shadow.radius=1;
 if(!light.target.parent)scene.add(light.target);
 const uniforms={localCastDepth:{value:null},localCastMatrix:{value:light.shadow.matrix},localCastTexel:{value:1/profile.mapSize},localCastStrength:{value:profile.strength},localCastReady:{value:0}};
 let actorReceivers=0;
 for(const o of receivers){
  if(o.material?.isMeshBasicMaterial){bindPaintedGround(o,light,uniforms,area==='clay',actorCast);if(actorCast)actorReceivers++;}
  else o.receiveShadow=true;
 }
 for(const o of casters){
  o.castShadow=true;o.receiveShadow=!o.material.isMeshBasicMaterial;
  if(o.userData.canopyCameraFacing&&o.material.map){
   const m=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:o.material.map,alphaTest:o.material.alphaTest,side:T.DoubleSide});
   installCanopyFacing(m,o.userData.canopyCameraFacing);o.customDepthMaterial=m;
  }
 }
 let last='',lastState='',updates=0;const info={area,casters:casters.length,receivers:receivers.length,actorReceivers,updates,mapSize:profile.mapSize,light};scene.userData.localDirectionalShadow=info;
 return (hero,state='')=>{
  if(!hero||!Number.isFinite(hero.x)||!Number.isFinite(hero.z))return;
  uniforms.localCastDepth.value=light.shadow.map?.texture??null;uniforms.localCastReady.value=light.shadow.map?1:0;
  const {x,z}=shadowAnchor(hero,profile),key=x+':'+z;
  if(key===last&&state===lastState&&light.shadow.map)return;
  // Before the first renderer pass, repeated game ticks must not change the
  // camera plane or native shadow target continuously.
  if(key===last&&state===lastState&&light.shadow.needsUpdate)return;
  last=key;lastState=state;
  light.target.position.set(x,0,z);
  light.position.set(x+profile.direction[0]*60,profile.direction[1]*60,z+profile.direction[2]*60);
  light.target.updateMatrixWorld();light.shadow.needsUpdate=true;info.updates=++updates;
 };
}

// Cached scenes keep meshes, not inactive GPU shadow targets. Re-entering
// allocates the same bounded map on the next native shadow pass.
export function releaseLocalDirectionalShadow(scene){
 const shadow=scene?.userData?.localDirectionalShadow?.light?.shadow;
 if(!shadow)return;
 shadow.map?.dispose();shadow.map=null;shadow.mapPass?.dispose();shadow.mapPass=null;shadow.needsUpdate=true;
}
