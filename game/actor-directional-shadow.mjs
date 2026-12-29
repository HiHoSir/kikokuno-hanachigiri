// Local, opt-in actor-only shadow trial. It never updates the large static
// scenery shadow map, creates a new game light, or duplicates animated geometry.
import * as T from './assets/three.mjs';

export const actorShadowVertexGLSL='uniform mat4 actorCastMatrix; varying vec4 vActorCast;\n';
export const actorShadowVertexAssignGLSL='\nvActorCast=actorCastMatrix*modelMatrix*vec4(transformed,1.0);\n';
export const actorShadowFragmentGLSL=`
 uniform sampler2D actorCastDepth;
 uniform float actorCastTexel,actorCastStrength,actorCastReady;
 varying vec4 vActorCast;
 float actorCastCompare(vec2 uv,float z){
  vec4 d=texture2D(actorCastDepth,uv);
  float depth=dot(d,vec4(255./256.,255./65536.,255./16777216.,1./16777216.));
  return step(depth,z-.0012);
 }
 float actorCastAmount(){
  if(actorCastReady<.5)return 0.;
  vec3 p=vActorCast.xyz/vActorCast.w;
  if(p.x<=0.||p.x>=1.||p.y<=0.||p.y>=1.||p.z<0.||p.z>1.)return 0.;
  vec2 t=vec2(actorCastTexel*.65);
  float hit=.25*(actorCastCompare(p.xy+vec2(-t.x,-t.y),p.z)+actorCastCompare(p.xy+vec2(t.x,-t.y),p.z)+actorCastCompare(p.xy+vec2(-t.x,t.y),p.z)+actorCastCompare(p.xy+t,p.z));
  float border=min(min(p.x,1.-p.x),min(p.y,1.-p.y));
  return hit*smoothstep(0.,.045,border);
 }
`;

const bias=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);
const finiteAnchor=p=>p&&[p.x,p.z].every(Number.isFinite);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const exclude=/(?:^|[-_])(?:contact|shadow|fx|particle|trail|glow|marker|ripple|glint|paper)(?:[-_]|$)/i;
const casterMaterials=o=>Array.isArray(o.material)?o.material:[o.material];
const paperRide=o=>o.parent?.name==='shirotae-paper-ride'&&o.parent.children[0]===o;
const canCastMaterial=(m,ride)=>m&&m.visible!==false&&m.depthWrite!==false&&m.opacity>=.98&&
 (!m.transparent||m.alphaTest>0||ride);
const materialKey=(m,ride)=>canCastMaterial(m,ride)?(m.alphaTest>0?[m.uuid,m.alphaTest,m.map?.uuid,m.alphaMap?.uuid].join(':'):'opaque'):'hidden';
const matrixChanged=(a,b)=>!b||a.some((v,i)=>Math.abs(v-b[i])>1e-7);
const positionVersion=o=>o.geometry.attributes.position?.version??0;
const morphChanged=(a,b)=>Boolean(a)!==Boolean(b)||a?.some((v,i)=>Math.abs(v-b[i])>1e-7);
function skeletonChanged(s,last){
 if(!last||last.length!==s.bones.length*16)return true;
 return s.bones.some((b,i)=>b.matrixWorld.elements.some((v,j)=>Math.abs(v-last[i*16+j])>1e-7));
}
function rememberSkeleton(s,last){
 const a=last?.length===s.bones.length*16?last:new Float64Array(s.bones.length*16);
 s.bones.forEach((b,i)=>a.set(b.matrixWorld.elements,i*16));return a;
}
function recordPoseChanged(o,r){
 return !r||r.geometry!==o.geometry||matrixChanged(o.matrixWorld.elements,r.matrix)||
  positionVersion(o)!==r.positionVersion||o.instanceMatrix?.version!==r.instanceVersion||
  morphChanged(o.morphTargetInfluences,r.morph)||r.signature!==r.lastSignature;
}

export function createActorDirectionalShadow(profile,{mapSize=256,extent=4.8,strength=profile?.strength??.4,minInterval=1000/30}={}){
 const size=Math.round(clamp(mapSize,128,256)),span=clamp(extent,3,6),direction=new T.Vector3(...(profile?.direction??[0,1,0])).normalize();
 if(direction.y<=0||!Number.isFinite(direction.lengthSq()))throw Error('Actor shadow needs an above-ground light profile');
 const uniforms={actorCastDepth:{value:null},actorCastMatrix:{value:new T.Matrix4()},actorCastTexel:{value:1/size},actorCastStrength:{value:clamp(strength,0,1)},actorCastReady:{value:0}};
 const info={ready:false,casters:0,drawCalls:0,updates:0,targetAllocations:0,allocations:0,mapSize:size,extent:span,cpuMs:0,error:null};
 const scene=new T.Scene();scene.background=new T.Color(0xffffff);
 const camera=new T.OrthographicCamera(-span,span,span,-span,.1,24);
 const records=new Map(),depthMats=new Map(),skeletons=new Map();
 const signal=color=>{const d=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide,transparent:false,toneMapped:false});d.visible=color;return d;};
 let target=null,owner=null,lastAt=-Infinity,lastAnchor=null,lastVisible=[],failed=false;
 function depthFor(m,ride){
  const key=materialKey(m,ride);let mat=depthMats.get(key);
  if(mat)return mat;
  if(key==='opaque'||key==='hidden')mat=signal(key==='opaque');
  else mat=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:m.map,alphaMap:m.alphaMap,alphaTest:m.alphaTest,side:T.DoubleSide,transparent:false,toneMapped:false});
  depthMats.set(key,mat);return mat;
 }
 function syncRecord(o,r,signature,ride){
  if(!r||r.geometry!==o.geometry){
   if(r)r.proxy.removeFromParent();
   const proxy=o.isSkinnedMesh?new T.SkinnedMesh(o.geometry):o.isInstancedMesh?new T.InstancedMesh(o.geometry,undefined,o.count):new T.Mesh(o.geometry);
   proxy.name='actor-depth:'+o.name;proxy.matrixAutoUpdate=false;proxy.frustumCulled=false;
   r={proxy,geometry:o.geometry,signature:null,lastSignature:null};records.set(o,r);scene.add(proxy);
  }
  if(r.signature!==signature){
   const m=casterMaterials(o).map(a=>depthFor(a,ride));
   r.proxy.material=Array.isArray(o.material)?m:m[0];r.signature=signature;
  }
  r.proxy.visible=true;
  return r;
 }
 function copyPose(o,r){
  const proxy=r.proxy;
  proxy.matrix.copy(o.matrixWorld);proxy.matrixWorldNeedsUpdate=true;
  if(o.isSkinnedMesh){proxy.skeleton=o.skeleton;proxy.bindMode=o.bindMode;proxy.bindMatrix.copy(o.bindMatrix);proxy.bindMatrixInverse.copy(o.bindMatrixInverse);}
  if(o.isInstancedMesh){proxy.instanceMatrix=o.instanceMatrix;proxy.count=o.count;proxy.morphTexture=o.morphTexture;}
  if(o.morphTargetInfluences){proxy.morphTargetInfluences=o.morphTargetInfluences;proxy.morphTargetDictionary=o.morphTargetDictionary;}
 }
 function remember(o,r){
  r.matrix=o.matrixWorld.elements.slice();r.positionVersion=positionVersion(o);r.instanceVersion=o.instanceMatrix?.version;
  r.morph=o.morphTargetInfluences?.slice();r.lastSignature=r.signature;
 }
 function off(){
  uniforms.actorCastReady.value=0;info.ready=false;info.casters=0;info.drawCalls=0;
 }
 function release(){
  off();uniforms.actorCastDepth.value=null;target?.dispose();target=null;
  for(const r of records.values())r.proxy.removeFromParent();
  records.clear();skeletons.clear();
  for(const m of depthMats.values())m.dispose();depthMats.clear();
  lastVisible=[];lastAt=-Infinity;lastAnchor=null;failed=false;owner=null;info.error=null;
 }
 function update(renderer,roots,hero,now=performance.now()){
  if(!renderer||renderer.isSoftware||typeof renderer.setRenderTarget!=='function'||renderer.getContext?.()?.isContextLost?.()||!finiteAnchor(hero)){off();return false;}
  if(owner&&owner!==renderer)release();
  if(failed){off();return false;}
  const visible=[],seen=new Set(),activeSkeletons=new Set();
  const activeRoots=new Set((roots??[]).filter(Boolean));
  for(const root of activeRoots){
   root.parent?.updateWorldMatrix(true,false);root.updateMatrixWorld(true);
   root.traverse(o=>{
    if(!o.isMesh||!o.geometry?.attributes.position||o.isBatchedMesh||seen.has(o))return;
    seen.add(o);
    const ride=paperRide(o);let enabled=true;
    for(let p=o;p;p=p.parent){
     if(!p.visible||p.userData.contact||p.userData.reveal<.98||(!ride&&exclude.test(p.name))){enabled=false;break;}
     if(p===root)break;
    }
    if(enabled&&!ride&&o.parent?.name==='shirotae-paper-ride')enabled=false;
    if(!enabled||!casterMaterials(o).some(m=>canCastMaterial(m,ride)))return;
    const signature=casterMaterials(o).map(m=>materialKey(m,ride)).join('|');
    const r=syncRecord(o,records.get(o),signature,ride);
    if(o.isSkinnedMesh&&o.skeleton)activeSkeletons.add(o.skeleton);
    visible.push({o,r});
   });
  }
  const active=new Set(visible.map(q=>q.o));
  for(const [o,r] of records){
   if(!seen.has(o)){r.proxy.removeFromParent();records.delete(o);}
   else r.proxy.visible=active.has(o);
  }
  for(const s of skeletons.keys())if(!activeSkeletons.has(s))skeletons.delete(s);
  info.casters=visible.length;
  if(!visible.length){lastVisible=[];off();return false;}
  const visibleChanged=lastVisible.length!==visible.length||visible.some((q,i)=>q.o!==lastVisible[i]);
  const y=Number.isFinite(hero.y)?hero.y:0;
  const anchorChanged=!lastAnchor||Math.hypot(hero.x-lastAnchor.x,y-lastAnchor.y,hero.z-lastAnchor.z)>1e-5;
  const needsRedraw=!target||!uniforms.actorCastReady.value||visibleChanged||anchorChanged||visible.some(({o,r})=>recordPoseChanged(o,r))||[...activeSkeletons].some(s=>skeletonChanged(s,skeletons.get(s)));
  if(!needsRedraw)return false;
  if(!visibleChanged&&uniforms.actorCastReady.value&&now-lastAt<minInterval)return false;
  if(!target){
   target=new T.WebGLRenderTarget(size,size,{format:T.RGBAFormat,type:T.UnsignedByteType,depthBuffer:true,stencilBuffer:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter,generateMipmaps:false});
   target.texture.name='actor-only-directional-depth';target.texture.colorSpace=T.NoColorSpace;target.texture.generateMipmaps=false;
   owner=renderer;info.targetAllocations++;info.allocations=info.targetAllocations;
  }
  const center=new T.Vector3(hero.x,y,hero.z);
  camera.position.copy(center).addScaledVector(direction,10);camera.lookAt(center);camera.updateMatrixWorld(true);
  uniforms.actorCastMatrix.value.copy(bias).multiply(camera.projectionMatrix).multiply(camera.matrixWorldInverse);
  visible.forEach(({o,r})=>copyPose(o,r));
  // No renderer-info reset, extra scene lights, or target changes left behind.
  // The white background forces a real color and depth clear in Three.
  const prev=renderer.getRenderTarget(),face=renderer.getActiveCubeFace?.()??0,level=renderer.getActiveMipmapLevel?.()??0;
  const saved={autoClear:renderer.autoClear,autoClearColor:renderer.autoClearColor,autoClearDepth:renderer.autoClearDepth,autoClearStencil:renderer.autoClearStencil};
  const clear=renderer.getClearColor(new T.Color()),clearAlpha=renderer.getClearAlpha(),shadowNeeds=renderer.shadowMap?.needsUpdate;
  const calls=renderer.info?.render?.calls??0,start=performance.now();uniforms.actorCastReady.value=0;
  try{
   renderer.autoClear=renderer.autoClearColor=renderer.autoClearDepth=true;renderer.autoClearStencil=false;
   renderer.setRenderTarget(target);renderer.render(scene,camera);
   const after=renderer.info?.render?.calls??0;info.drawCalls=renderer.info?.autoReset===false?Math.max(0,after-calls):after;
  }catch(error){failed=true;off();info.error=String(error?.message??error);return false;}
  finally{
   renderer.setRenderTarget(prev,face,level);renderer.setClearColor(clear,clearAlpha);
   Object.assign(renderer,saved);if(renderer.shadowMap)renderer.shadowMap.needsUpdate=shadowNeeds;
   info.cpuMs=performance.now()-start;
  }
  visible.forEach(({o,r})=>remember(o,r));
  for(const s of activeSkeletons)skeletons.set(s,rememberSkeleton(s,skeletons.get(s)));
  lastVisible=visible.map(q=>q.o);lastAt=now;lastAnchor={x:hero.x,y,z:hero.z};info.updates++;
  uniforms.actorCastDepth.value=target.texture;uniforms.actorCastReady.value=1;info.ready=true;
  return true;
 }
 return {uniforms,update,release,info};
}
