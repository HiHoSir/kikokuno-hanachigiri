// One shared background for outdoor maps. Reuse the field prototype's cached,
// non-flickering cloud silhouettes; no foreground overlay or sky geometry
// is involved in walkability, camera framing, or illumination.
import * as T from './assets/three.mjs';
import {cloudPixels} from '../prototypes/current/dist/field-study/clouds.mjs?v=cloud2';
const W=1024,H=256,TAU=2*Math.PI;
const mod=(n,m)=>((n%m)+m)%m;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t);};
let panorama,texture;
export function daylightPanorama(){
 if(panorama)return panorama;
 const data=new Uint8Array(W*H*4);
 // Bottom-to-top image: the base is pale and the exposed upper sky is azure.
 for(let y=0;y<H;y++){
  const h=y/(H-1),f=smooth(.42,1,h),low=[207,232,229],high=[35,139,211];
  for(let x=0;x<W;x++){
   const i=(y*W+x)*4;
   for(let c=0;c<3;c++)data[i+c]=Math.round(low[c]+(high[c]-low[c])*f);
   data[i+3]=255;
  }
 }
 // Varied heights and widths from the existing prototype, all in the top
 // portion so the visible sky above the distant ridge stays open and blue.
 const clouds=[[32,221,102,68,0],[178,207,67,29,2],[311,229,135,62,1],
  [465,214,85,42,0],[598,229,124,65,2],[773,202,73,34,1],[897,225,118,50,0]];
 for(const [cx,cy,w,h,kind] of clouds){
  const {cloud}=cloudPixels(kind,w,h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const yy=Math.round(cy+h/2-y);if(yy<0||yy>=H)continue;
   const xx=mod(Math.round(cx-w/2+x),W),i=(yy*W+xx)*4,j=(y*w+x)*4;
   const a=Math.pow(cloud[j+3]/255,.72);
   for(let c=0;c<3;c++)data[i+c]=Math.round(data[i+c]*(1-a)+Math.min(255,cloud[j+c]+10)*a);
  }
 }
 panorama={width:W,height:H,data};return panorama;
}
export function daylightPhase(seconds,reduced=false){return reduced?0:mod(seconds,500)/500;}
export function daylightView(camera,seconds,reduced=false){
 const e=camera.matrixWorld.elements;
 const yaw=Math.atan2(-e[8],e[10])/TAU;
 return {offset:mod(yaw-daylightPhase(seconds,reduced),1),span:clamp(camera.aspect*.45,.23,.56)};
}
function sharedTexture(){
 if(texture)return texture;
 const p=daylightPanorama();
 texture=new T.DataTexture(p.data,W,H,T.RGBAFormat);
 texture.colorSpace=T.SRGBColorSpace;texture.wrapS=T.RepeatWrapping;
 texture.magFilter=T.LinearFilter;texture.minFilter=T.LinearFilter;
 texture.needsUpdate=true;return texture;
}
export function mountDaylightSky(scene,soft=false){
 if(scene.userData.daylightSky)return scene.userData.daylightSkyMesh??null;
 scene.userData.daylightSky=true;
 if(soft)return null;
 const uniforms={panorama:{value:sharedTexture()},offset:{value:0},span:{value:.23},phase:{value:0},waterTime:{value:0}};
 const mat=new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,toneMapped:false,
  vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.9999,1.);}',
  fragmentShader:`uniform sampler2D panorama;uniform float offset,span;varying vec2 q;
  void main(){gl_FragColor=texture2D(panorama,vec2((q.x-.5)*span+offset,q.y));
  #include <colorspace_fragment>
  }`});
 const sky=new T.Mesh(new T.PlaneGeometry(2,2),mat);
 sky.name='shared-daylight-sky';sky.frustumCulled=false;sky.renderOrder=-10000;
 sky.userData.daylightSky=true;
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 sky.onBeforeRender=(_renderer,_scene,camera)=>{
  const seconds=performance.now()/1000,still=Boolean(reduced?.matches);
  const view=daylightView(camera,seconds,still);
  uniforms.phase.value=daylightPhase(seconds,still);uniforms.waterTime.value=still?0:seconds;
  uniforms.offset.value=view.offset;uniforms.span.value=view.span;
 };
 scene.userData.daylightSkyMesh=sky;scene.add(sky);return sky;
}

// Bind after building the scene (including cloned stream materials).
// Sky and water share a texture and a phase, not a second scene render.
export function bindDaylightWater(scene){
 const sky=scene.userData.daylightSkyMesh;
 if(!sky)return 0;
 const source=sky.material.uniforms,seen=new Set();
 scene.traverse(o=>{
  for(const material of Array.isArray(o.material)?o.material:[o.material]){
   const u=material?.uniforms;
   if(!u?.daylightReflection||u.caveStill?.value>.5||material.userData.waterKind==='spring'||seen.has(material))continue;
   u.daylightPanorama=source.panorama;u.daylightPhase=source.phase;u.daylightTime=source.waterTime;
   u.daylightReflection.value=1;seen.add(material);
  }
 });
 return seen.size;
}
