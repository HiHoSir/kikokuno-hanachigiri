import * as T from './assets/three.mjs';

export const FOREGROUND_OPACITY=.46;
export const FOREGROUND_DEPTH_ORDER=24,FOREGROUND_COLOR_ORDER=25;
const cloneMaterial=source=>{
 const m=source.clone();
 // Material.clone does not copy custom shader hooks.
 m.onBeforeCompile=source.onBeforeCompile;m.customProgramCacheKey=source.customProgramCacheKey;
 return m;
};
export function makeForegroundPasses(source,{alphaDestination=T.OneMinusSrcAlphaFactor}={}){
 const depth=cloneMaterial(source),color=cloneMaterial(source);
 for(const m of [depth,color]){m.transparent=true;m.forceSinglePass=true;m.visible=true;}
 depth.colorWrite=false;depth.depthWrite=true;
 color.colorWrite=true;color.depthWrite=false;color.depthFunc=T.EqualDepth;
 color.blending=T.CustomBlending;color.blendSrc=T.SrcAlphaFactor;color.blendDst=T.OneMinusSrcAlphaFactor;
 color.blendEquationAlpha=T.AddEquation;color.blendSrcAlpha=T.ZeroFactor;color.blendDstAlpha=alphaDestination;
 color.userData.foregroundOpacity=FOREGROUND_OPACITY;
 return {depth,color};
}
export function setForegroundOrder(depth,color){
 depth.renderOrder=FOREGROUND_DEPTH_ORDER;color.renderOrder=FOREGROUND_COLOR_ORDER;
 // The two draw-only meshes should not become gameplay/raycast occluders.
 depth.raycast=color.raycast=()=>{};
 depth.visible=color.visible=false;
}
export function createObjectFade(source,{soft=false,depthName=source.name+'-foreground-depth',colorName=source.name+'-foreground-color'}={}){
 // A scene-local material stage (forest tint, terrain shadow shader) can
 // replace materials after the clearance tracker was built. Acquire the
 // final live material at the first actual fade, not during scene assembly;
 // that preserves its hooks and prevents a stale opaque source drawing on
 // top of its own translucent passes.
 let m=null,base=null,pair=null,last=1;
 function bind(){
  m=source.material=cloneMaterial(source.material);
  base={visible:m.visible,colorWrite:m.colorWrite,depthWrite:m.depthWrite,transparent:m.transparent,opacity:m.opacity};
 }
 function ensure(){
  if(pair)return pair;
  const mats=makeForegroundPasses(m),uniform={value:1};
  mats.depth.opacity=base.opacity;
  // Alpha-tested paper/foliage must keep their original cutout even when
  // their visible surface is blended. Apply fade after the cutout test.
  const before=mats.color.onBeforeCompile,key=mats.color.customProgramCacheKey();
  mats.color.customProgramCacheKey=()=>key+':whole-object-foreground-v1';
  mats.color.onBeforeCompile=function(shader,renderer){
   before.call(this,shader,renderer);shader.uniforms.foregroundFade=uniform;
   shader.fragmentShader='uniform float foregroundFade;\n'+shader.fragmentShader.replace('#include <alphatest_fragment>',
    'diffuseColor.a /= max(foregroundFade,.0001);\n#include <alphatest_fragment>\ndiffuseColor.a *= foregroundFade;');
  };
  const copy=mat=>{
   const o=source.clone(false);o.material=mat;o.geometry=source.geometry;
   // Child of the source: an animated paper/sign follows the very same
   // transform and external visibility, without per-frame cloning.
   o.position.set(0,0,0);o.quaternion.identity();o.scale.set(1,1,1);o.matrix.identity();o.matrixAutoUpdate=true;
   if(source.isInstancedMesh){o.instanceMatrix=source.instanceMatrix;o.instanceColor=source.instanceColor;}
   return o;
  };
  const depth=copy(mats.depth),color=copy(mats.color);
  depth.name=depthName;color.name=colorName;
  // The original caster is skipped while fading; retain a single caster.
  color.castShadow=false;setForegroundOrder(depth,color);source.add(depth,color);
  pair={depth,color,uniform};return pair;
 }
 return alpha=>{
  if(alpha===last)return;last=alpha;
  if(!m)bind();
  const fade=alpha<.995;
  m.opacity=alpha*base.opacity;
  if(soft){
   source.userData.foregroundSoft=fade;
   const trans=fade||base.transparent;if(m.transparent!==trans){m.transparent=trans;m.needsUpdate=true;}
   m.depthWrite=!fade&&base.depthWrite;return;
  }
  // Skip the original opaque draw, not only its color/depth writes.
  // Keep the Object3D itself visible so the fade children inherit the
  // original transform and external visibility and raycasts still work.
  m.visible=!fade&&base.visible;
  if(fade){
   const {depth,color,uniform}=ensure();depth.visible=color.visible=base.visible;
   uniform.value=alpha;color.material.opacity=alpha*base.opacity;
  }else if(pair){pair.depth.visible=pair.color.visible=false;}
 };
}
export function foregroundOpacity(current,obscured,opacity=FOREGROUND_OPACITY){
 if(obscured)return opacity;
 const a=current+(1-current)*.38;return 1-a<.025?1:a;
}
const visiblePart=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true;};

// Scenery-side visibility: group each building plus its attachments as one
// object. No character-shaped cutouts, camera change, or new render target.
export function createForegroundClearance(meshes,{opacity=FOREGROUND_OPACITY,soft=false,attachments=new Map(),samples=null}={}){
 const entries=meshes.map(o=>{
  const parts=[],capture=p=>{if(p.isMesh&&!(p.material.transparent&&!p.material.depthWrite))parts.push(p);};
  o.traverse(capture);attachments.get(o)?.traverse(capture);
  const box=new T.Box3();
  for(const source of parts){source.updateWorldMatrix(true,false);box.union(new T.Box3().setFromObject(source));}
  box.expandByScalar(.08);
  return {box,parts,apply:parts.map(source=>createObjectFade(source,{soft})),alpha:1};
 });
 return trackForeground(entries,opacity,samples);
}
function trackForeground(entries,opacity=FOREGROUND_OPACITY,samples=null){
 const ray=new T.Raycaster(),aim=new T.Vector3(),hit=new T.Vector3(),dir=new T.Vector3(),origin=new T.Vector3(),forward=new T.Vector3();
 let last=-Infinity;
 return function update(t,camera,targets,height){
  if(!camera)return;
  if(t!==last&&t-last<.045&&t>=last)return;
  const elapsed=Number.isFinite(last)&&t>last?Math.min(.15,t-last):.045;last=t;
  const smooth=camera.userData?.explorationForeground===true;
  const eye=camera.position;
  if(camera.isOrthographicCamera)camera.getWorldDirection(forward);
  for(const e of entries){
   const hides=targets?.some(p=>{
     if(!p)return false;
     for(const y of samples??[.23,.78,1.33]){
      aim.set(p.x,height(p.x,p.z)+y,p.z);
      dir.subVectors(aim,eye);const dist=camera.isOrthographicCamera?dir.dot(forward):dir.length();if(dist<.10)continue;
      if(camera.isOrthographicCamera){origin.copy(aim).addScaledVector(forward,-dist);ray.set(origin,forward);}
      else {origin.copy(eye);ray.set(origin,dir.multiplyScalar(1/dist));}
      ray.near=.08;ray.far=dist-.04;
      if(!ray.ray.intersectBox(e.box,hit)||hit.distanceTo(origin)>dist+.01)continue;
      if(ray.intersectObjects(e.parts.filter(visiblePart),false).length)return true;
     }
     return false;
    });
   let next;
   if(smooth){
    if(hides){e.lastHidden=t;e.clearSince=undefined;}
    else if(e.clearSince===undefined||t<e.clearSince)e.clearSince=t;
    // Short edge gaps should not trigger a visible opaque/transparent flip.
    const held=hides||Number.isFinite(e.lastHidden)&&t-e.clearSince<.14&&t>=e.lastHidden;
    const target=held?opacity:1;
    next=e.alpha+(target-e.alpha)*(1-Math.exp(-elapsed/(held?.075:.16)));
    if(Math.abs(target-next)<.012)next=target;
   }else{e.lastHidden=e.clearSince=undefined;next=foregroundOpacity(e.alpha,hides,opacity);}
   if(next!==e.alpha){e.alpha=next;for(const apply of e.apply)apply(next);}
  }
 };
}

// Non-indexed architectural batches can keep their normal single draw.
// Only a foreground house's own authored triangles leave that batch; its
// depth/color children share the same attributes and a fixed draw range.
export function createBatchedForegroundClearance(groups,{soft=false}={}){
 const batches=new Map(),dirty=new Set();
 const shared=original=>{
  const g=new T.BufferGeometry();
  for(const [name,attr] of Object.entries(original.attributes))g.setAttribute(name,attr);
  return g;
 };
 const entries=groups.map(({id,ranges,attachments=[]})=>{
  const box=new T.Box3(),parts=[],apply=[];
  for(const {source,start,count} of ranges){
   if(!count)continue;
   if(!batches.has(source)){
    const original=source.geometry;
    if(soft)source.userData.foregroundBatch=true;
    if(original.index)throw Error('Expected non-indexed architecture batch');
    batches.set(source,{source,original,ranges:[],view:null,data:null,index:null});
   }
   const batch=batches.get(source),original=batch.original,p=original.attributes.position;
   if(start%3||count%3||start<0||start+count>p.count)throw Error('Invalid foreground batch range');
   const range=shared(original),bounds=new T.Box3(),point=new T.Vector3();
   for(let i=start;i<start+count;i++)bounds.expandByPoint(point.fromBufferAttribute(p,i));
   range.boundingBox=bounds;range.boundingSphere=bounds.getBoundingSphere(new T.Sphere());range.setDrawRange(start,count);
   source.updateWorldMatrix(true,false);box.union(bounds.clone().applyMatrix4(source.matrixWorld));
   const probe=new T.Mesh(range,source.material);probe.matrixWorld.copy(source.matrixWorld);parts.push(probe);
   let slice=null,fade=null;const record={start,count,active:false};batch.ranges.push(record);
   apply.push(alpha=>{
    const active=alpha<.995;if(active!==record.active){record.active=active;dirty.add(batch);}
    if(active&&!slice){
     slice=new T.Mesh(range,source.material);slice.castShadow=source.castShadow;slice.receiveShadow=source.receiveShadow;slice.name=source.name+'-foreground-'+id;slice.raycast=()=>{};if(soft)slice.userData.foregroundBatch=true;source.add(slice);fade=createObjectFade(slice,{soft});
    }
    if(slice){slice.visible=active;fade(alpha);}
   });
  }
  for(const o of attachments){
   o.updateWorldMatrix(true,false);box.union(new T.Box3().setFromObject(o));parts.push(o);apply.push(createObjectFade(o,{soft}));
  }
  return {box:box.expandByScalar(.08),parts,apply,alpha:1};
 });
 for(const batch of batches.values()){
  batch.ranges.sort((a,b)=>a.start-b.start);
  if(batch.ranges.some((r,i)=>i>0&&batch.ranges[i-1].start+batch.ranges[i-1].count>r.start))throw Error('Overlapping foreground batch ranges');
 }
 const track=trackForeground(entries);
 return (t,camera,targets,height)=>{
  // In software mode retain the old no-fade behavior outside regular exploration.
  track(t,camera,soft&&camera?.userData?.explorationForeground!==true?[]:targets,height);
  for(const batch of dirty){
   const {source,original,ranges}=batch,hidden=ranges.filter(r=>r.active);
   if(!hidden.length){source.geometry=original;continue;}
   if(!batch.view){
    const count=original.attributes.position.count,view=shared(original);
    original.computeBoundingBox();original.computeBoundingSphere();
    view.boundingBox=original.boundingBox.clone();view.boundingSphere=original.boundingSphere.clone();
    const data=new (count>65535?Uint32Array:Uint16Array)(count),index=new T.BufferAttribute(data,1);index.setUsage(T.DynamicDrawUsage);view.setIndex(index);
    Object.assign(batch,{view,data,index});
   }
   let j=0,next=0;
   for(const r of hidden){for(let i=next;i<r.start;i++)batch.data[j++]=i;next=r.start+r.count;}
   for(let i=next;i<original.attributes.position.count;i++)batch.data[j++]=i;
   batch.view.setDrawRange(0,j);batch.index.clearUpdateRanges();if(j){batch.index.addUpdateRange(0,j);batch.index.needsUpdate=true;}
   source.geometry=batch.view;
  }
  dirty.clear();
 };
}

