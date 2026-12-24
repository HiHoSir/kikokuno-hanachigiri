import * as T from './assets/three.mjs';
import {INK_STYLE,inkSampling,inkDepthTransform} from './ink-style.mjs?v=inkScale1';
export function makeInkPass(renderer){
 const rt=new T.WebGLRenderTarget(1,1,{depthBuffer:true,depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)});
 rt.texture.minFilter=T.LinearFilter;const dim=new T.Vector2(),css=new T.Vector2();
 rt.depthTexture.minFilter=rt.depthTexture.magFilter=T.NearestFilter;
 const style=INK_STYLE;let lastCssW=0,lastCssH=0,lastNear=0,lastFar=0,lastPerspective;
 const u={base:{value:rt.texture},zmap:{value:rt.depthTexture},stepUV:{value:new T.Vector2()},strokeStrength:{value:1},depthTransform:{value:new T.Vector2(1,0)}};
 const mat=new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,vertexShader:`
 varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}
 `,fragmentShader:`
 uniform sampler2D base,zmap;uniform vec2 stepUV,depthTransform;uniform float strokeStrength;varying vec2 q;
 float d(vec2 p){float z=texture2D(zmap,p).x;return z>=1.?0.:max(0.,(1.-z)*depthTransform.x+depthTransform.y);}
 void main(){
  vec4 sampleAt=texture2D(base,q);
  vec3 c=sampleAt.rgb;
  // Leave character color and silhouette alone; the paper edges are scenery only.
  float scenery=step(${style.actorAlpha},sampleAt.a);
  float num=d(q),v0=d(q+vec2(stepUV.x,0.)),v1=d(q-vec2(stepUV.x,0.)),v2=d(q+vec2(0.,stepUV.y)),v3=d(q-vec2(0.,stepUV.y));
  // Inverse depth is affine across a planar triangle. Do not ink a steep, but continuous slope.
  float curvature=max(abs(v0+v1-2.*num),abs(v2+v3-2.*num));
  float edge=min(num-min(min(v0,v1),min(v2,v3)),curvature);
  float gradient=min(min(abs(num-v0),abs(num-v1)),min(abs(num-v2),abs(num-v3)));
  float weight=smoothstep(${style.edgeStart},${style.edgeEnd},edge)*smoothstep(${style.nearStart},${style.nearEnd},num)*(1.-smoothstep(${style.slopeStart},${style.slopeEnd},gradient));
  float paper=.97+.022*sin(q.x*817.4+q.y*198.)+.016*sin(q.y*1042.+q.x*462.);
  c=mix(c,vec3(${style.color.join(",")}),weight*${style.opacity}*strokeStrength*scenery)*mix(1.,paper,scenery);
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`});
 const scene=new T.Scene(),cam=new T.Camera(), quad=new T.Mesh(new T.PlaneGeometry(2,2),mat);quad.frustumCulled=false;scene.add(quad);
 return (world,camera)=>{
  renderer.getDrawingBufferSize(dim);renderer.getSize(css);
  const changed=dim.x!==rt.width||dim.y!==rt.height;
  if(changed)rt.setSize(dim.x,dim.y);
  if(changed||css.x!==lastCssW||css.y!==lastCssH){
   const sample=inkSampling(css.x,css.y,dim.x,dim.y);
   u.stepUV.value.set(sample.xUV,sample.yUV);u.strokeStrength.value=sample.strength;
   lastCssW=css.x;lastCssH=css.y;
  }
  if(camera.near!==lastNear||camera.far!==lastFar||camera.isPerspectiveCamera!==lastPerspective){
   u.depthTransform.value.fromArray(camera.isPerspectiveCamera?inkDepthTransform(camera.near,camera.far):[1,0]);
   lastNear=camera.near;lastFar=camera.far;lastPerspective=camera.isPerspectiveCamera;
  }
  renderer.setRenderTarget(rt);renderer.render(world,camera);
  renderer.setRenderTarget(null);renderer.render(scene,cam);
 };
}
