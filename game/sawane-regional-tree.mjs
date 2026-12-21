import * as T from './assets/three.mjs';
import {crownSurface,displayComposedTrees} from './sawane-composed.mjs?v=sawaneStyle1';

function regionalClearance(mesh,surfaces){
 const focus={value:new T.Vector3(1e5,1e5,1e5)},trees=[];
 for(const q of surfaces){
  for(let i=0;i<q.p.length;i+=3)trees.push(...q.anchor);
 }
 mesh.geometry.setAttribute('treeAnchor',new T.Float32BufferAttribute(trees,4));
 mesh.material.userData.regionalFocus=focus.value;
 mesh.material.customProgramCacheKey=()=>'sawane-regional-branch-clearance-2';
 mesh.material.onBeforeCompile=s=>{
  s.uniforms.regionalFocus=focus;
  s.vertexShader='attribute vec4 treeAnchor; varying vec4 linkTree; varying vec3 linkWood;\n'+s.vertexShader.replace(
   '#include <begin_vertex>','#include <begin_vertex>\nlinkTree=treeAnchor;linkWood=position;');
  s.fragmentShader='uniform vec3 regionalFocus; varying vec4 linkTree; varying vec3 linkWood;\n'+s.fragmentShader.replace(
   '#include <alphatest_fragment>',`#include <alphatest_fragment>
   vec2 ray=regionalFocus.xz-cameraPosition.xz;
   float t=dot(linkTree.xz-cameraPosition.xz,ray)/max(dot(ray,ray),.0001);
   vec2 nearest=cameraPosition.xz+ray*clamp(t,0.,1.);
   float yy=mix(cameraPosition.y,regionalFocus.y,clamp(t,0.,1.));
   float cover=(1.-smoothstep(.23,max(.82,linkTree.w*.29),distance(nearest,linkTree.xz)))
    *smoothstep(-.075,.17,t)*(1.-smoothstep(.91,1.04,t))
    *smoothstep(linkTree.y-.20,linkTree.y+.30,yy)
    *(1.-smoothstep(linkTree.y+linkTree.w*.72,linkTree.y+linkTree.w+.22,yy));
   // Hide the specimen only when it crosses the sight corridor or its branches
   // touch the lens. No patterned veil is left on the character or landscape.
   if(cover>.34 || distance(cameraPosition,linkWood)<1.06)discard;
   `);
 };
}
export function regionalWoodland(placements,atlas,name,{height}={}){
 const middle=atlas?.middle,cedar=atlas?.cedar;
 if(!middle||!cedar||!placements.length)return null;
 const c=[],p=[],group=new T.Group();
 group.name=name;group.userData.natureCanopies=placements;
 for(const tree of placements){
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
  if(mesh){regionalClearance(mesh,surfaces);group.add(mesh);}
 }
 return group;
}
