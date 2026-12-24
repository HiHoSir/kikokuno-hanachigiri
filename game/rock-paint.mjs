import * as T from './assets/three.mjs';

let paintTexture;
export async function loadRockPaint(){
 if(typeof Image==='undefined')return;
 try{
  const tx=await new T.TextureLoader().loadAsync(new URL('./assets/rock-paint.webp',import.meta.url).href);
  tx.wrapS=tx.wrapT=T.MirroredRepeatWrapping;tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=2;tx.needsUpdate=true;paintTexture=tx;
 }catch{} // Continuous vertex paint remains when the detail texture is unavailable.
}
export function rockPaintMaterial(){
 const m=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 m.name='weathered-rock-paint';m.userData.rockPaint=true;
 if(!paintTexture)return m;
 m.customProgramCacheKey=()=> 'weathered-rock-paint-v1';
 m.onBeforeCompile=s=>{
  s.uniforms.rockPaper={value:paintTexture};
  s.vertexShader='varying vec2 vRockPaper;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRockPaper=uv;');
  s.fragmentShader='uniform sampler2D rockPaper; varying vec2 vRockPaper;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec3 paper=texture2D(rockPaper,vRockPaper).rgb;
   float detail=dot(paper,vec3(.28,.56,.16));
   diffuseColor.rgb*=clamp(1.+(detail-.32)*1.35,.72,1.25);
  `);
 };
 return m;
}
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
const mix=(a,b,t)=>a+(b-a)*t;
function envelope(s){
 const p=[];
 for(let tier=0;tier<3;tier++)for(let j=0;j<s.n;j++){
  const a=j/s.n*Math.PI*2+s.angle+(tier===2?.12:0);
  const r=(.94+.15*Math.sin(j*2.431+s.angle)+.092*Math.cos(j*3.72))*[.72,1,.70][tier];
  p.push(new T.Vector3(r*Math.cos(a)+tier*.048,[-.26,s.height*.21,s.height*.83][tier]+(tier>=1?.16*s.height*Math.cos(j*1.32+s.angle):0),s.depth*r*Math.sin(a)-tier*.035));
 }
 p.push(new T.Vector3(.13,s.height*.96,-.069));
 return new T.Box3().setFromPoints(p);
}
export function paintedRockTemplate(s,small=false){
 const micro=small===2;
 const n=micro?6:small?8:12,levels=micro?[0,.68]:small?[0,.40,.89]:[0,.30,.62,.90],radii=micro?[.93,.63]:small?[.70,1,.56]:[.69,1,.87,.51];
 const H=s.height, vertices=[],rings=[];
 const low=new T.Color(s.wet?0x656f69:0x77796a),mid=new T.Color(s.wet?0x89918a:0x999a88),high=new T.Color(s.wet?0xa2aaa0:0xb0ac96),green=new T.Color(0x82934e);
 const vertex=(p,t,a)=>{
  // Paint varies continuously over the shape. No per-face random tint.
  const drift=.5+.5*Math.sin(a*2+s.angle+t*3),patch=.5+.27*Math.sin(a*2.0+s.angle+t*4.0)+.19*Math.cos(a*3.0-t*5.0);
  const m=s.moss?smooth(.30,.80,t)*smooth(.14,.68,patch)*.88:0;
  const shade=(.86+.10*Math.sin(a-.7)*Math.sin(Math.PI*t)+.07*drift)*mix(.82,1.04,smooth(0,.7,t));
  const c=low.clone().lerp(mid,smooth(.05,.54,t)).lerp(high,smooth(.44,1,t)).lerp(green,m).multiplyScalar(shade);
  const v={p,c,m,shade};vertices.push(v);return v;
 };
 for(let j=0;j<levels.length;j++){
  const t=levels[j],ring=[];
  for(let i=0;i<n;i++){
   const a=i/n*Math.PI*2+s.angle+t*.10;
   const r=radii[j]*(1+.09*Math.sin(a*3+s.angle)+.065*Math.cos(a*2-t*2));
   ring.push(vertex(new T.Vector3(r*Math.cos(a)+.10*t,mix(-.26,H,t)+.065*H*Math.sin(a*2+s.angle)*Math.sin(Math.PI*t),s.depth*r*Math.sin(a)-.06*t),t,a));
  }
  rings.push(ring);
 }
 const tip=vertex(new T.Vector3(.10,H*.98,-.06),1,s.angle);
 // Retain exactly the prior local bounding envelope. The underside remains
 // embedded, and map-owned collision footprints are never changed.
 const from=new T.Box3().setFromPoints(vertices.map(v=>v.p)),to=envelope(s),size=from.getSize(new T.Vector3()),span=to.getSize(new T.Vector3());
 for(const v of vertices){
  const p=v.p.sub(from.min).divide(size).multiply(span).add(to.min);
  v.uv=[p.x*.57+p.z*.22,p.y*.63+p.z*.43];
 }
 const data={p:[],c:[],uv:[],shade:[]};let mossFaces=0;
 const tri=(...vs)=>{
  if(vs.some(v=>v.m>.34))mossFaces++;
  for(const v of vs){data.p.push(...v.p.toArray());data.c.push(v.c.r,v.c.g,v.c.b);data.uv.push(...v.uv);data.shade.push(v.shade);}
 };
 for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++){
  const k=(i+1)%n,A=rings[j][i],B=rings[j][k],C=rings[j+1][k],D=rings[j+1][i];tri(B,A,D);tri(B,D,C);
 }
 const crown=rings.at(-1);for(let i=0;i<n;i++)tri(crown[(i+1)%n],crown[i],tip);
 return {height:H,mossFaces,rockPaint:true,parts:{stone:data}};
}
