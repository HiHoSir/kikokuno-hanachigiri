import {makeFieldVolume,pickFieldVolume} from './field-tree-volume.mjs?v=fieldVolume1';
import {installCanopyFacing} from './canopy-facing.mjs?v=treeFacing1';
import * as T from './assets/three.mjs';
import {crownSurface,displayComposedTrees} from './sawane-composed.mjs?v=treeUnity1';

const CANOPY_OPACITY=.46;
export function regionalClearance(mesh,surfaces,precise=false){
 const focus={value:new T.Vector3(1e5,1e5,1e5)},opponent={value:new T.Vector3(1e5,1e5,1e5)},opponentActive={value:0},active={value:0},trees=[];
 for(const q of surfaces){
  for(let i=0;i<q.p.length;i+=3)trees.push(...q.anchor);
 }
 mesh.geometry.setAttribute('treeAnchor',new T.Float32BufferAttribute(trees,4));
 const brush=(mesh.userData.solidTrees||mesh.userData.foregroundPaint)?mesh.material.onBeforeCompile:null;
 const volume=Boolean(mesh.userData.solidTrees||mesh.userData.detailSprays);
 const opacity=CANOPY_OPACITY;
 const shade=(material,pass)=>{
  material.customProgramCacheKey=()=>'sawane-regional-whole-tree-alpha-'+pass+(mesh.userData.foregroundPaint?'-leaf-paint':brush?'-brush3':volume?'-sprays3':'')+(precise?'-wide':'');
  material.onBeforeCompile=(s,r)=>{
   brush?.call(material,s,r);
   s.uniforms.regionalFocus=focus;s.uniforms.regionalOpponent=opponent;s.uniforms.regionalOpponentActive=opponentActive;s.uniforms.regionalFadeActive=active;
   s.vertexShader='attribute vec4 treeAnchor; varying vec4 linkTree;\n'+s.vertexShader.replace(
    '#include <begin_vertex>','#include <begin_vertex>\nlinkTree=treeAnchor;');
   s.fragmentShader='uniform vec3 regionalFocus; uniform vec3 regionalOpponent; uniform float regionalOpponentActive; uniform float regionalFadeActive; varying vec4 linkTree;\n'+s.fragmentShader.replace(
    '#include <alphatest_fragment>',`#include <alphatest_fragment>
    float fade=0.;
    if(regionalFadeActive>.5){
     for(int k=0;k<2;k++){
     if(k==1&&regionalOpponentActive<.5)continue;
     vec3 subject=k==0?regionalFocus:regionalOpponent;
     vec2 ray=subject.xz-cameraPosition.xz;
     float t=dot(linkTree.xz-cameraPosition.xz,ray)/max(dot(ray,ray),.0001);
     vec2 nearest=cameraPosition.xz+ray*clamp(t,0.,1.);
     float yy=mix(cameraPosition.y,subject.y,clamp(t,0.,1.));
     float cover=(1.-smoothstep(.23,max(.82,linkTree.w*${precise?'.48':'.40'}),distance(nearest,linkTree.xz)))
      *smoothstep(-.075,.17,t)*(1.-smoothstep(.91,1.04,t))
      *smoothstep(linkTree.y-.20,linkTree.y+.30,yy)
      *(1.-smoothstep(linkTree.y+linkTree.w*.72,linkTree.y+linkTree.w+.22,yy));
     // Anchor-based proximity fades the whole tree, never a hole in its crown.
     float lensRange=max(1.06,linkTree.w*.40);
     float nearEye=(1.-smoothstep(lensRange*.54,lensRange,distance(cameraPosition.xz,linkTree.xz)))
      *smoothstep(linkTree.y-1.05,linkTree.y-.15,cameraPosition.y)
      *(1.-smoothstep(linkTree.y+linkTree.w,linkTree.y+linkTree.w+1.05,cameraPosition.y));
     fade=max(fade,max(smoothstep(.34,.66,cover),nearEye));
     }
    }
    ${pass==='solid'?'if(fade>.001)discard;':`if(fade<=.001)discard;
    ${pass==='color'?`diffuseColor.a=mix(1.,${opacity},fade);`:''}`}
    `);
  };
 };
 shade(mesh.material,'solid');
 mesh.material.userData.regionalFocus=focus.value;
 const depthMat=mesh.material.clone(),colorMat=mesh.material.clone();
 for(const m of [depthMat,colorMat]){m.transparent=true;m.forceSinglePass=true;delete m.userData.regionalFocus;}
 depthMat.colorWrite=false;
 colorMat.depthWrite=false;colorMat.depthFunc=T.EqualDepth;colorMat.userData.foregroundOpacity=opacity;
 // RGB uses normal alpha. Mark blended pixels in the ink render target's
 // alpha channel so its depth-outline pass will not draw an opaque leaf edge.
 colorMat.blending=T.CustomBlending;colorMat.blendSrc=T.SrcAlphaFactor;colorMat.blendDst=T.OneMinusSrcAlphaFactor;
 colorMat.blendEquationAlpha=T.AddEquation;colorMat.blendSrcAlpha=T.ZeroFactor;colorMat.blendDstAlpha=volume?T.ZeroFactor:T.OneMinusSrcAlphaFactor;
 shade(depthMat,'depth');shade(colorMat,'color');
 if(mesh.userData.canopyCameraFacing)for(const m of [mesh.material,depthMat,colorMat])installCanopyFacing(m,mesh.userData.canopyCameraFacing);
 const depth=new T.Mesh(mesh.geometry,depthMat),color=new T.Mesh(mesh.geometry,colorMat);
 depth.name=mesh.name+'-fade-depth';color.name=mesh.name+'-fade-color';
 // All foliage writes its nearest depth before blending. Crossed cards do not
 // compound their alpha, so a thick crown leaves the character equally visible.
 depth.renderOrder=24;color.renderOrder=25;
 depth.visible=color.visible=false;mesh.add(depth,color);
 mesh.userData.updateOccludingCanopy=(hero,cam,enemy=null)=>{
  if(!hero){active.value=0;depth.visible=color.visible=false;return;}
  focus.value.copy(hero);opponentActive.value=enemy?1:0;if(enemy)opponent.value.copy(enemy);
  const covers=subject=>{
  const rx=subject.x-cam.x,rz=subject.z-cam.z,len=Math.max(.0001,rx*rx+rz*rz);
  return surfaces.some(({anchor:[x,y,z,h]})=>{
   const bx=x-cam.x,bz=z-cam.z,t=(bx*rx+bz*rz)/len;
   // Broad-phase only; the GPU uses the narrower whole-tree mask.
   return ((t>-.076&&t<1.041)&&Math.hypot(bx-rx*Math.max(0,Math.min(1,t)),bz-rz*Math.max(0,Math.min(1,t)))<Math.max(.83,h*(precise?.58:.44)))
    || (Math.hypot(bx,bz)<(volume?1.96:1.18)+h*.62&&cam.y>y-1.08&&cam.y<y+h+1.15);
  });
  };
  const needed=covers(hero)||Boolean(enemy&&covers(enemy));
  active.value=needed?1:0;depth.visible=color.visible=needed;
 };
}
export function regionalWoodland(placements,atlas,name,{height,volumeDistance,volumeBudget,boughAtlas}={}){
 const middle=atlas?.middle,cedar=atlas?.cedar;
 if(!middle||!cedar||!placements.length)return null;
 const c=[],p=[],group=new T.Group();
 group.name=name;group.userData.natureCanopies=placements;
 const near=volumeDistance?pickFieldVolume(placements,volumeDistance,volumeBudget):[];
 const solid=new Set(near);
 if(solid.size){
  const {mesh,surfaces,edges,edgeAnchors}=makeFieldVolume(near,height,name,boughAtlas);
  regionalClearance(mesh,surfaces,Boolean(volumeDistance));group.add(mesh);
  if(edges){regionalClearance(edges,edgeAnchors,Boolean(volumeDistance));group.add(edges);}
 }
 for(const tree of placements){
  if(solid.has(tree))continue;
  const {kind,x,y,z}=tree,far=kind.endsWith('-far'),sugi=kind.startsWith('cedar'),matsu=kind.startsWith('pine');
  const reverse=!sugi&&Math.sin(x*4.23+z*2.11)>.18;
  const profile={tile:sugi||matsu?0:1,standalone:sugi,
   w:tree.sx*(sugi?.57:matsu?.74:.80),h:tree.sy*(far?.84:.93),
   pivot:sugi?.5:matsu?(reverse?.63:.37):(reverse?.47:.53),
   bend:far?.16:.34,lift:0,reversed:reverse,columns:far?3:6,rows:far?3:5};
  if(height&&!far){
   // Keep the visual anchor on the existing collider; narrow/lift only the crown
   // where a rising slope would cut through its lower limbs.
   const crown=profile.h*(sugi?.25:.35);
   const left=x-profile.w*profile.pivot*.72,right=x+profile.w*(1-profile.pivot)*.72;
   const excess=Math.max(height(left,z-.17),height(right,z+.17))-y-crown;
   if(excess>0){profile.w*=Math.max(.58,1-excess/profile.h*.83);profile.lift=Math.min(.19,excess/profile.h+.023);}
  }
  const surface=crownSurface(tree,profile);surface.anchor=[x,y,z,profile.h];
  (sugi?c:p).push(surface);
 }
 for(const [surfaces,texture,suffix] of [[c,cedar,'cedars'],[p,middle,'branches']]){
  const mesh=displayComposedTrees(surfaces,texture,name+'-'+suffix);
  if(mesh){regionalClearance(mesh,surfaces,Boolean(volumeDistance));group.add(mesh);}
 }
 return group;
}
