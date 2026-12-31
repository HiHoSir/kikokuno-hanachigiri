import {FOREGROUND_OPACITY,makeForegroundPasses,setForegroundOrder} from './foreground-clearance.mjs?v=cameraClear1';
import {createCanopyForegroundIndex} from './canopy-foreground-index.mjs?v=windWeather1';
import {makeFieldVolume,pickFieldVolume} from './field-tree-volume.mjs?v=rockPaint1';
import {installCanopyFacing} from './canopy-facing.mjs?v=treeFacing1';
import * as T from './assets/three.mjs';
import {crownSurface,displayComposedTrees} from './sawane-composed.mjs?v=walkAssist1';

export function regionalClearance(mesh,surfaces,precise=false,windPadding=0,battleOnly=false){
 const focus={value:new T.Vector3(1e5,1e5,1e5)},opponent={value:new T.Vector3(1e5,1e5,1e5)},opponentActive={value:0},companion={value:new T.Vector3(1e5,1e5,1e5)},companionActive={value:0},battleClear={value:0},active={value:0},trees=[];
 for(const q of surfaces){
  for(let i=0;i<q.p.length;i+=3)trees.push(...q.anchor);
 }
 mesh.geometry.setAttribute('treeAnchor',new T.Float32BufferAttribute(trees,4));
 const brush=(mesh.userData.solidTrees||mesh.userData.foregroundPaint)?mesh.material.onBeforeCompile:null;
 const volume=Boolean(mesh.userData.solidTrees||mesh.userData.detailSprays);
 const opacity=FOREGROUND_OPACITY;
 const shade=(material,pass)=>{
  material.customProgramCacheKey=()=>'sawane-regional-whole-tree-alpha-'+pass+(mesh.userData.foregroundPaint?'-leaf-paint':brush?'-brush3':volume?'-sprays3':'')+(precise?'-wide':'')+(windPadding?'-gust-'+windPadding:'');
  material.onBeforeCompile=(s,r)=>{
   brush?.call(material,s,r);
   s.uniforms.regionalFocus=focus;s.uniforms.regionalOpponent=opponent;s.uniforms.regionalOpponentActive=opponentActive;s.uniforms.regionalCompanion=companion;s.uniforms.regionalCompanionActive=companionActive;s.uniforms.regionalBattleClear=battleClear;s.uniforms.regionalFadeActive=active;
   s.vertexShader='attribute vec4 treeAnchor; varying vec4 linkTree;\n'+s.vertexShader.replace(
    '#include <begin_vertex>','#include <begin_vertex>\nlinkTree=treeAnchor;');
   s.fragmentShader='uniform vec3 regionalFocus; uniform vec3 regionalOpponent; uniform float regionalOpponentActive; uniform vec3 regionalCompanion; uniform float regionalCompanionActive; uniform float regionalBattleClear; uniform float regionalFadeActive; varying vec4 linkTree;\n'+s.fragmentShader.replace(
    '#include <alphatest_fragment>',`#include <alphatest_fragment>
    float fade=0.;
    if(regionalFadeActive>.5){
     for(int k=0;k<3;k++){
     if(k==1&&regionalOpponentActive<.5)continue;
     if(k==2&&regionalCompanionActive<.5)continue;
     vec3 subject=k==0?regionalFocus:(k==1?regionalOpponent:regionalCompanion);
     vec2 ray=subject.xz-cameraPosition.xz;
     float t=dot(linkTree.xz-cameraPosition.xz,ray)/max(dot(ray,ray),.0001);
     vec2 nearest=cameraPosition.xz+ray*clamp(t,0.,1.);
     float yy=mix(cameraPosition.y,subject.y,clamp(t,0.,1.));
     float cover=(1.-smoothstep(.23,max(.82,linkTree.w*mix(${precise?'.48':'.40'},.61,regionalBattleClear))+${windPadding.toFixed(3)},distance(nearest,linkTree.xz)))
      *smoothstep(-.075,.17,t)*(1.-smoothstep(.91,1.04,t))
      *smoothstep(linkTree.y-.20,linkTree.y+.30,yy)
      *(1.-smoothstep(linkTree.y+linkTree.w*.72,linkTree.y+linkTree.w+.22,yy));
     // Anchor-based proximity fades the whole tree, never a hole in its crown.
     float lensRange=max(1.06,linkTree.w*.40);
     float nearEye=(1.-smoothstep(lensRange*.54,lensRange,distance(cameraPosition.xz,linkTree.xz)))
      *smoothstep(linkTree.y-1.05,linkTree.y-.15,cameraPosition.y)
      *(1.-smoothstep(linkTree.y+linkTree.w,linkTree.y+linkTree.w+1.05,cameraPosition.y));
     // During action/ritual, wide billboard crowns and low brush must not
     // hide allies even when the camera is looking across their roots.
     float battleCover=(1.-smoothstep(max(.32,linkTree.w*.52),max(.60,linkTree.w*.83),distance(nearest,linkTree.xz)))
      *smoothstep(-.20,.02,t)*(1.-smoothstep(.98,1.12,t));
     fade=max(fade,max(max(smoothstep(.34,.66,cover),nearEye),battleCover*regionalBattleClear));
     }
    }
    ${pass==='solid'?'if(fade>.001)discard;':`if(fade<=.001)discard;
    ${pass==='color'?`diffuseColor.a=mix(1.,mix(${opacity},0.12,regionalBattleClear),fade);`:''}`}
    `);
  };
 };
 shade(mesh.material,'solid');
 mesh.material.userData.regionalFocus=focus.value;
 const {depth:depthMat,color:colorMat}=makeForegroundPasses(mesh.material,{alphaDestination:volume?T.ZeroFactor:T.OneMinusSrcAlphaFactor});
 for(const m of [depthMat,colorMat])delete m.userData.regionalFocus;
 shade(depthMat,'depth');shade(colorMat,'color');
 if(mesh.userData.canopyCameraFacing)for(const m of [mesh.material,depthMat,colorMat])installCanopyFacing(m,mesh.userData.canopyCameraFacing);
 const subset=createCanopyForegroundIndex(mesh.geometry,surfaces,{precise,volume,windPadding});
 const depth=new T.Mesh(subset.geometry,depthMat),color=new T.Mesh(subset.geometry,colorMat);
 depth.name=mesh.name+'-fade-depth';color.name=mesh.name+'-fade-color';
 setForegroundOrder(depth,color);mesh.add(depth,color);
 mesh.userData.updateOccludingCanopy=(hero,cam,enemy=null,ally=null,clearCombat=false)=>{
  battleClear.value=clearCombat?1:0;companionActive.value=ally?1:0;if(ally)companion.value.copy(ally);
  if(!hero||battleOnly&&!clearCombat){active.value=0;depth.visible=color.visible=false;subset.update(null,cam);return;}
  focus.value.copy(hero);opponentActive.value=enemy?1:0;if(enemy)opponent.value.copy(enemy);
  const needed=subset.update(hero,cam,enemy,ally,clearCombat);
  active.value=needed?1:0;depth.visible=color.visible=needed;
 };

}
export function regionalWoodland(placements,atlas,name,{height,volumeDistance,volumeBudget,boughAtlas,windPadding=0}={}){
 const middle=atlas?.middle,cedar=atlas?.cedar;
 if(!middle||!cedar||!placements.length)return null;
 const c=[],p=[],group=new T.Group();
 group.name=name;group.userData.natureCanopies=placements;
 const near=volumeDistance?pickFieldVolume(placements,volumeDistance,volumeBudget):[];
 const solid=new Set(near);
 if(solid.size){
  const {mesh,surfaces,edges,edgeAnchors}=makeFieldVolume(near,height,name,boughAtlas);
  regionalClearance(mesh,surfaces,Boolean(volumeDistance),windPadding);group.add(mesh);
  if(edges){regionalClearance(edges,edgeAnchors,Boolean(volumeDistance),windPadding);group.add(edges);}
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
  if(mesh){regionalClearance(mesh,surfaces,Boolean(volumeDistance),windPadding);group.add(mesh);}
 }
 return group;
}
