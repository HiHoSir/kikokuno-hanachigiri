import * as T from './assets/three.mjs';

// Scenery-side visibility: leave the approved camera and collision unchanged.
// Each house and its signs fade as one object. On hardware only the nearest
// surface blends, preventing transparent roof/wall layers from darkening the
// hero repeatedly.
export function createForegroundClearance(meshes,{opacity=.42,soft=false,attachments=new Map()}={}){
 const ray=new T.Raycaster(),aim=new T.Vector3(),hit=new T.Vector3(),dir=new T.Vector3();
 const entries=meshes.map(o=>{
  const parts=[o],related=attachments.get(o);related?.traverse(p=>{if(p.isMesh)parts.push(p);});
  const box=new T.Box3();
  const surfaces=parts.map(source=>{
   source.updateMatrixWorld(true);box.union(new T.Box3().setFromObject(source));
   source.material=source.material.clone();
   const m=source.material,base={colorWrite:m.colorWrite,depthWrite:m.depthWrite,transparent:m.transparent,opacity:m.opacity};
   if(soft)return {source,base};
   const depthMat=m.clone(),colorMat=m.clone();
   for(const a of [depthMat,colorMat]){a.transparent=true;a.forceSinglePass=true;}
   depthMat.colorWrite=false;depthMat.depthWrite=true;
   colorMat.depthWrite=false;colorMat.depthFunc=T.EqualDepth;
   colorMat.blending=T.CustomBlending;colorMat.blendSrc=T.SrcAlphaFactor;colorMat.blendDst=T.OneMinusSrcAlphaFactor;
   colorMat.blendEquationAlpha=T.AddEquation;colorMat.blendSrcAlpha=T.ZeroFactor;colorMat.blendDstAlpha=T.OneMinusSrcAlphaFactor;
   const depth=source.clone(false),color=source.clone(false);
   depth.material=depthMat;color.material=colorMat;depth.name=source.name+'-foreground-depth';color.name=source.name+'-foreground-color';
   depth.renderOrder=24;color.renderOrder=25;depth.visible=color.visible=false;source.parent.add(depth,color);
   return {source,base,depth,color};
  });
  return {box,parts,surfaces,alpha:1};
 });
 let last=-Infinity;
 return function update(t,camera,targets,height){
  if(!camera||!targets?.length)return;
  const refresh=t-last>=.045||t<last;if(refresh)last=t;
  const eye=camera.position;
  for(const e of entries){
   if(refresh){
    const hides=targets.some(p=>{
     if(!p)return false;
     for(const y of [.42,.86,1.33]){
      aim.set(p.x,height(p.x,p.z)+y,p.z);
      dir.subVectors(aim,eye);const dist=dir.length();if(dist<.10)continue;
      ray.set(eye,dir.multiplyScalar(1/dist));ray.near=.08;ray.far=dist-.04;
      if(!ray.ray.intersectBox(e.box,hit)||hit.distanceTo(eye)>dist+.01)continue;
      if(ray.intersectObjects(e.parts,false).length)return true;
     }
     return false;
    });
    const wanted=hides?(soft?Math.min(.18,opacity):opacity):1;
    e.alpha+=(wanted-e.alpha)*.38;
    if(Math.abs(wanted-e.alpha)<.025)e.alpha=wanted;
   }
   const fade=e.alpha<.995;
   for(const {source,base,depth,color} of e.surfaces){
    const m=source.material;m.opacity=e.alpha*base.opacity;
    if(soft){if(m.transparent!==(fade||base.transparent)){m.transparent=fade||base.transparent;m.needsUpdate=true;}m.depthWrite=!fade&&base.depthWrite;}
    else{
     m.colorWrite=!fade&&base.colorWrite;m.depthWrite=!fade&&base.depthWrite;
     depth.visible=color.visible=fade&&source.visible;
     color.material.opacity=e.alpha*base.opacity;
    }
   }
  }
 };
}
