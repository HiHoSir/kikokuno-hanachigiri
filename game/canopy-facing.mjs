import * as T from './assets/three.mjs';

export function bindCanopyPivots(geometry,pivots){
 geometry.setAttribute('canopyPivot',new T.Float32BufferAttribute(pivots,3));
 const p=geometry.attributes.position.array;
 let radius=0;
 for(let i=0;i<p.length;i+=3)radius=Math.max(radius,Math.hypot(p[i]-pivots[i],p[i+2]-pivots[i+1]));
 geometry.computeBoundingSphere();
 // A rotated bough may lean beyond the original flat mesh's sphere.
 geometry.boundingSphere.radius+=2*radius;
}
export function installCanopyFacing(material,enabled={value:0}){
 const before=material.onBeforeCompile,key=material.customProgramCacheKey();
 material.customProgramCacheKey=()=>key+':canopy-camera-axis-v1';
 material.onBeforeCompile=function(s,r){
  before.call(this,s,r);
  s.uniforms.canopyCameraFacing=enabled;
  s.vertexShader='uniform float canopyCameraFacing; attribute vec3 canopyPivot;\n'+s.vertexShader.replace(
   '#include <begin_vertex>',`#include <begin_vertex>
   if(canopyCameraFacing>.5){
    // The right axis depends on where the camera is looking, not where it is
    // standing. Panning on a fixed bearing never makes the forest swivel.
    vec2 viewRight=normalize(vec2(viewMatrix[0][0],viewMatrix[2][0]));
    float a=canopyPivot.z, c=cos(a), s=sin(a);
    vec2 dir=vec2(viewRight.x*c+viewRight.y*s,viewRight.y*c-viewRight.x*s);
    vec2 p=transformed.xz-canopyPivot.xy;
    transformed.xz=canopyPivot.xy+vec2(dir.x*p.x-dir.y*p.y,dir.y*p.x+dir.x*p.y);
   }`).replace('linkWood=position;', 'linkWood=transformed;');
 };
 return enabled;
}
