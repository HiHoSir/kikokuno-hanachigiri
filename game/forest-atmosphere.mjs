// Local reversible atmosphere. Neither geometry nor passability is altered.
import * as T from './assets/three.mjs';
const clamp=v=>Math.max(0,Math.min(1,Number(v)||0));
const noise=(x,y)=>.5+.5*Math.sin(x*4.37+y*2.19+Math.sin(x*2.4-y*4.3)*1.8);
let mistMap;
function mistTexture(){
 if(mistMap)return mistMap;
 const w=128,h=64,px=new Uint8Array(w*h*4);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const x=(i+.5)/w*2-1,y=(j+.5)/h*2-1,r=Math.hypot(x,y),n=.63*noise(x,y)+.23*noise(x*2.3,y*2.7)+.14*noise(x*5.2,y*5.7);
  const edge=Math.hypot(x,y+.20*Math.sin(x*5.4)+.09*Math.sin(x*12.1));
  const a=Math.pow(Math.max(0,1-edge),.66)*Math.max(0,Math.min(1,.25+n*.90));
  const k=4*(j*w+i);px[k]=px[k+1]=px[k+2]=255;px[k+3]=Math.round(a*255);
 }
 mistMap=new T.DataTexture(px,w,h,T.RGBAFormat);mistMap.magFilter=T.LinearFilter;mistMap.minFilter=T.LinearFilter;mistMap.needsUpdate=true;return mistMap;
}
export function mountForestAtmosphere(scene,height,{soft=false}={}){
 const fog=scene.fog,clearFog=fog.color.clone(),clearNear=fog.near,clearFar=fog.far,clearBg=scene.background.clone(),sky=scene.userData.daylightSkyMesh;
 const lamps=scene.children.filter(o=>o.isDirectionalLight||o.isHemisphereLight).map(o=>({o,color:o.color.clone(),ground:o.groundColor?.clone(),intensity:o.intensity}));
 // These basic materials are instantiated by the local forest builders (not
 // the shared toon-material table). Capture only these owned scene materials.
 const paints=new Map(),waters=[];
 scene.traverse(o=>{if(!o.isMesh||!o.name.startsWith('forest-'))return;
  for(const m of Array.isArray(o.material)?o.material:[o.material]){
   if(m?.isMeshBasicMaterial&&m.color&&!paints.has(m))paints.set(m,m.color.clone());
   if(m?.userData?.waterFamily==='sawane'&&m.isShaderMaterial&&!m.uniforms.forestCorruption){
    // Each stream shader is owned by this forest scene. Reuse its depth,
    // reflection and flow calculation, then attenuate the outgoing radiance.
    m.uniforms.forestCorruption={value:0};
    m.fragmentShader='uniform float forestCorruption;\n'+m.fragmentShader.replace('gl_FragColor=vec4(water,alpha);','gl_FragColor=vec4(water * mix(vec3(1.),vec3(.39,.45,.55),forestCorruption),alpha);');
    m.needsUpdate=true;waters.push(m.uniforms.forestCorruption);
   }
  }
 });
 const group=new T.Group();group.name='forest-corruption-mist';group.visible=false;scene.add(group);
 const smoke=[];
 // At most 26 reusable world-space cards; no depth writes, geometry intersections,
 // render-target pass, or collision. Their world origins drift continuously.
 if(!soft)for(let i=0;i<26;i++){
  const mat=new T.SpriteMaterial({map:mistTexture(),color:0x272331,transparent:true,depthWrite:false,depthTest:true,fog:false,opacity:0});
  const p=new T.Sprite(mat);p.scale.set(6.3+(i%4)*1.3,1.45+(i%3)*.60,1);group.add(p);smoke.push(p);
 }
 let amount=0;
 const tint=new T.Color(0x9294a9),white=new T.Color(0xffffff),shade=new T.Color();
 const darkFog=new T.Color(0x22252e),darkBg=new T.Color(0x292b34),darkSun=new T.Color(0x89869b),darkHem=new T.Color(0x9aa4bb),darkGround=new T.Color(0x41404d);
 function setCorruption(value){
  amount=clamp(value);const a=amount;
  fog.color.copy(clearFog).lerp(darkFog,a);fog.near=clearNear+(1.8-clearNear)*a;fog.far=clearFar+(19-clearFar)*a;
  scene.background.copy(clearBg).lerp(darkBg,a);
  if(sky)sky.visible=a<.02;
  for(const {o,color,ground,intensity} of lamps){
   o.color.copy(color).lerp(o.isDirectionalLight?darkSun:darkHem,a);
   o.intensity=intensity*(1-a*(o.isDirectionalLight?.70:.34));
   if(ground)o.groundColor.copy(ground).lerp(darkGround,a);
  }
  shade.copy(white).lerp(tint,a);for(const [m,c] of paints)m.color.copy(c).multiply(shade);
  for(const u of waters)u.value=a;
  group.visible=a>.002;
  for(const [i,p] of smoke.entries())p.material.opacity=a*(.65+.08*(i%3));
 }
 function update(t,hero){
  if(!amount||!hero)return;
  // Repeating cells are deterministic in world coordinates. A card is
  // recycled only in the far ring, not immediately beside the player.
  const span=20,wrap=v=>((v+span/2)%span+span)%span-span/2;
  for(const [i,p] of smoke.entries()){
   const x=hero.x+wrap((i*7.193+t*.11)-hero.x),z=hero.z+wrap((i*11.253-t*.065)-hero.z);
   const d=Math.hypot(x-hero.x,z-hero.z),edge=Math.max(0,Math.min(1,(12-d)/2.6)),near=Math.max(0,Math.min(1,(d-1.8)/2));
   p.position.set(x,height(x,z)+.65+(i%4)*.37+.16*Math.sin(t*.22+i*2),z);
   p.material.opacity=amount*(.65+.09*(i%3))*edge*near;
  }
 }
 return {setCorruption,update,amount:()=>amount};
}
