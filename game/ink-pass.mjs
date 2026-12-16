import * as T from './assets/three.mjs';
export function makeInkPass(renderer){
 const rt=new T.WebGLRenderTarget(1,1,{depthBuffer:true,depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)});
 rt.texture.minFilter=T.LinearFilter;const dim=new T.Vector2();
 const u={base:{value:rt.texture},zmap:{value:rt.depthTexture},stepUV:{value:new T.Vector2()}};
 const mat=new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,vertexShader:`
 varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}
 `,fragmentShader:`
 uniform sampler2D base,zmap;uniform vec2 stepUV;varying vec2 q;
 float d(vec2 p){return 1.-texture2D(zmap,p).x;}
 void main(){
  vec4 sampleAt=texture2D(base,q);
  vec3 c=sampleAt.rgb;
  // Leave character color and silhouette alone; the paper edges are scenery only.
  float scenery=step(.65,sampleAt.a);
  float num=d(q),v0=d(q+vec2(stepUV.x,0.)),v1=d(q-vec2(stepUV.x,0.)),v2=d(q+vec2(0.,stepUV.y)),v3=d(q-vec2(0.,stepUV.y));
  float edge=num-min(min(v0,v1),min(v2,v3));
  float gradient=min(min(abs(num-v0),abs(num-v1)),min(abs(num-v2),abs(num-v3)));
  float weight=smoothstep(.0010,.0038,edge)*smoothstep(.0036,.012,num)*(1.-smoothstep(.002,.005,gradient));
  float paper=.97+.022*sin(q.x*817.4+q.y*198.)+.016*sin(q.y*1042.+q.x*462.);
  c=mix(c,vec3(.056,.042,.024),weight*.61*scenery)*mix(1.,paper,scenery);
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`});
 const scene=new T.Scene(),cam=new T.Camera(), quad=new T.Mesh(new T.PlaneGeometry(2,2),mat);quad.frustumCulled=false;scene.add(quad);
 return (world,camera)=>{
  renderer.getDrawingBufferSize(dim);
  if(dim.x!==rt.width||dim.y!==rt.height){rt.setSize(dim.x,dim.y);u.stepUV.value.set(1.25/dim.x,1.25/dim.y);}
  renderer.setRenderTarget(rt);renderer.render(world,camera);
  renderer.setRenderTarget(null);renderer.render(scene,cam);
 };
}
