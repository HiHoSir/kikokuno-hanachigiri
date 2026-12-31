// The forest's anomaly is part of the saved chapter, not a different map.
// One small depth-tested batch of world-space wisps and the existing fog.
import * as T from './assets/three.mjs';
import {FOREST_CONTRACT_FLAG} from './forest-dungeon-story.mjs?v=forestMiasmaTrial2';
import {OUTLINE_ISLANDS,futureIslandTerrain} from './world-island-outlines.mjs?v=woodworkVillage1';
import {WEST_REGION_OFFSET} from './earth-journey.mjs?v=earthCompact1';
import {FOREST_DUNGEON,FOREST_SANCTUM,FOREST_LOCAL_POINTS,forestLocalTerrain} from './forest-dungeon-layout.mjs?v=forestFallen1';
const localZones=new Set(['forest-dungeon','forest-sanctum','woodwork-village']);
const worldZones=new Set(['world','windfield']);
const smooth=(lo,hi,x)=>{const t=Math.max(0,Math.min(1,(x-lo)/(hi-lo)));return t*t*(3-2*t);};
const rand=(i,j)=>{const x=Math.sin(i*142.139+j*79.341)*43758.545;return x-Math.floor(x);};
const lerp=(a,b,t)=>a+(b-a)*t;
const atlasPos=(zone,p)=>zone==='world'?{x:p.x+WEST_REGION_OFFSET.x,z:p.z+WEST_REGION_OFFSET.z}:p;
export function forestMiasmaTarget(zone,p,handled=[]){
 if(handled.includes(FOREST_CONTRACT_FLAG)||!p)return 0;
 if(zone==='woodwork-village')return .69;
 if(zone==='forest-sanctum')return 1;
 if(zone==='forest-dungeon')return lerp(.96,.66,1-smooth(2,9,Math.hypot(p.x-FOREST_LOCAL_POINTS.gap.x,p.z-FOREST_LOCAL_POINTS.gap.z)));
 if(worldZones.has(zone)){const q=atlasPos(zone,p),t=futureIslandTerrain(q.x,q.z);return t?.outlineIsland==='forest'&&t.kind==='land'?smooth(0,4,t.shore):0;}
 return 0;
}
export function forestMistSites(zone,height){
 const out=[];let b,step;
 const wide=worldZones.has(zone);
 if(wide){b=OUTLINE_ISLANDS.find(q=>q.id==='forest');step=5.6;}
 else if(zone==='forest-dungeon'){b=FOREST_DUNGEON.bounds;step=5.4;}
 else if(zone==='forest-sanctum'){b=FOREST_SANCTUM.bounds;step=3.4;}
 else if(zone==='woodwork-village'){b={minX:-19,maxX:19,minZ:-15,maxZ:15};step=5;}
 else return [];
 for(let i=Math.ceil(b.minX/step);i<b.maxX/step;i++)for(let j=Math.ceil(b.minZ/step);j<b.maxZ/step;j++){
  const x=(i+.21+.57*rand(i,j))*step,z=(j+.10+.66*rand(j,i+7))*step;
  let p={x,z},maxWidth=Infinity;
  if(wide){const t=futureIslandTerrain(x,z);if(t?.outlineIsland!=='forest'||t.shore<=2.2)continue;maxWidth=t.shore*1.45;
   if(zone==='world')p={x:x-WEST_REGION_OFFSET.x,z:z-WEST_REGION_OFFSET.z};
  }else if(zone==='forest-dungeon'){const t=forestLocalTerrain(zone,x,z);if(t.road<=2.1||t.water||t.bridge)continue;}
  else if(zone==='forest-sanctum'){const t=forestLocalTerrain(zone,x,z);if(t.road<2||Math.hypot(x,z+3.7)<2.7)continue;}
  else if(Math.abs(x)<10&&Math.abs(z)<7)continue; // village centre remains legible
  const y=height(p.x,p.z);if(!Number.isFinite(y))continue;
  const seed=rand(i+20,j+4),w=Math.min(maxWidth,(wide?6.5:3.6)+(wide?6.0:3.2)*seed),h=(wide?2.3:1.35)+(wide?2.2:1.4)*seed;
  out.push({...p,y:y+(wide?1.95:1.20)+h*.34,w,h,seed,order:rand(i+35,j+81)});
 }
 if(zone==='forest-sanctum')for(const [x,z,w,h,seed] of [[-4.6,-5.3,5.8,3.4,.31],[4.2,-5.1,5.2,3.1,.65],[-4.5,0,4.9,2.7,.17],[4.9,-.6,5.1,2.7,.81]]){const y=height(x,z);if(Number.isFinite(y))out.push({x,z,y:y+1.15+h*.25,w,h,seed,order:-1});}
 return out.sort((a,b)=>a.order-b.order).slice(0,60);
}
const vert=`attribute vec2 size;attribute float seed;uniform float mistTime;uniform vec2 mistViewer;uniform float nearFade;varying vec2 q;varying float vSeed,vFade;
void main(){q=uv;vSeed=seed;vec3 p=position;float a=mistTime*.19+seed*6.283;p.x+=.30*sin(a);p.z+=.22*cos(a*.7);p.y+=.10*sin(a*1.39);vFade=smoothstep(nearFade,nearFade+3.,distance(p.xz,mistViewer));vec4 mv=modelViewMatrix*vec4(p,1.);mv.xy+=(uv-.5)*size;gl_Position=projectionMatrix*mv;}`;
const frag=`uniform float mistTime,mistAmount;varying vec2 q;varying float vSeed,vFade;
float H(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1.,0.)),f.x),mix(H(i+vec2(0.,1.)),H(i+1.),f.x),f.y);}
void main(){vec2 uv=q;vec2 p=uv*vec2(4.3,2.8)+vec2(vSeed*21.+mistTime*.10,vSeed*13.);float n=.65*N(p)+.25*N(p*2.05)+.10*N(p*4.8);float edge=1.-smoothstep(.35,.97,length((uv-.5)*2.));float alpha=edge*smoothstep(.23,.76,n)*mistAmount*vFade*.76;vec3 col=mix(vec3(.009,.012,.019),vec3(.055,.049,.078),n);gl_FragColor=vec4(col,alpha);
#include <colorspace_fragment>
}`;
// Shade nearby surfaces as well as distant fog. Use scene-local clones,
// preserving the existing painted/facing/wind shader and dynamic uniforms.
// Clearing the contract resets the single uniform exactly, not a replacement
// scene or a screen-sized filter. Player/party are inserted after this pass.
const tintGLSL=`uniform float forestSurfaceShade;
vec3 forestTint(vec3 c){float l=dot(c,vec3(.2126,.7152,.0722));vec3 muted=mix(c,l*vec3(.78,.86,1.),forestSurfaceShade*.43);return muted*mix(vec3(1.),vec3(.31,.36,.47),forestSurfaceShade);}`;
function bindLocalForestTint(scene,shade){
 const cache=new WeakMap();
 const bind=source=>{
  if(!source||source.userData?.waterFamily||source.uniforms?.daylightReflection)return source;
  if(cache.has(source))return cache.get(source);
  if(source.isShaderMaterial&&!source.fragmentShader.includes('#include <colorspace_fragment>'))return source;
  if(!source.isShaderMaterial&&!source.isMeshBasicMaterial&&!source.isMeshStandardMaterial&&!source.isMeshToonMaterial&&!source.isMeshLambertMaterial&&!source.isMeshPhongMaterial)return source;
  const m=source.clone(),before=source.onBeforeCompile,key=source.customProgramCacheKey.bind(source);
  m.customProgramCacheKey=()=>key()+':forest-miasma-tint';
  if(source.isShaderMaterial){m.uniforms={...source.uniforms,forestSurfaceShade:shade};m.fragmentShader=tintGLSL+'\n'+source.fragmentShader.replace('#include <colorspace_fragment>','gl_FragColor.rgb=forestTint(gl_FragColor.rgb);\n#include <colorspace_fragment>');m.onBeforeCompile=before;}
  else m.onBeforeCompile=function(shader,renderer){before.call(this,shader,renderer);shader.uniforms.forestSurfaceShade=shade;shader.fragmentShader=tintGLSL+'\n'+shader.fragmentShader.replace('#include <opaque_fragment>','outgoingLight=forestTint(outgoingLight);\n#include <opaque_fragment>');};
  cache.set(source,m);return m;
 };
 scene.traverse(o=>{if(!o.isMesh||o.userData?.water||o.material?.userData?.waterFamily)return;if(Array.isArray(o.material))o.material=o.material.map(bind);else o.material=bind(o.material);});
}
export function mountForestAtmosphere(scene,zone,height,{soft=false}={}){
 if(soft||!localZones.has(zone)&&!worldZones.has(zone))return null;
 const surfaceShade={value:0};if(localZones.has(zone))bindLocalForestTint(scene,surfaceShade);
 const sites=forestMistSites(zone,height),positions=[],sizes=[],seed=[],uv=[],idx=[];
 for(const p of sites){const j=positions.length/3;for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){positions.push(p.x,p.y,p.z);sizes.push(p.w,p.h);seed.push(p.seed);uv.push(u,v);}idx.push(j,j+1,j+2,j,j+2,j+3);}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('size',new T.Float32BufferAttribute(sizes,2));geo.setAttribute('seed',new T.Float32BufferAttribute(seed,1));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);
 const material=new T.ShaderMaterial({uniforms:{mistTime:{value:0},mistAmount:{value:0},mistViewer:{value:new T.Vector2()},nearFade:{value:worldZones.has(zone)?2.8:2.1}},vertexShader:vert,fragmentShader:frag,transparent:true,depthWrite:false,depthTest:true,side:T.DoubleSide});
 const mesh=new T.Mesh(geo,material);mesh.name='forest-anomaly-smoke';mesh.userData.staticShadowDisabled=true;mesh.frustumCulled=false;mesh.renderOrder=5;mesh.visible=false;scene.add(mesh);
 const baseline=scene.fog?.clone(),dark=new T.Color(0x292b32),wide=worldZones.has(zone);let handled=[],amount=0,opacity=0,initial=true;
 const setHandled=(ids,immediate=false)=>{handled=Array.isArray(ids)?ids:[];if(immediate)initial=true;};
 function update(dt,time,hero,reduce=false){
  if(!hero)return;
  const target=forestMiasmaTarget(zone,hero,handled),targetOpacity=handled.includes(FOREST_CONTRACT_FLAG)?0:1;
  // When viewed from the sea, mist remains attached to the forest, while the
  // global fog stays at the ordinary sea/other-island baseline.
  const step=reduce||initial?1:Math.min(1,Math.max(0,dt)*1.8);
  amount=lerp(amount,target,step);opacity=lerp(opacity,targetOpacity,step);
  if(Math.abs(amount-target)<.001)amount=target;if(Math.abs(opacity-targetOpacity)<.001)opacity=targetOpacity;initial=false;
  surfaceShade.value=amount*.88;mesh.visible=opacity>.005;material.uniforms.mistAmount.value=opacity*(wide?.87:.99);material.uniforms.mistTime.value=reduce?0:time;material.uniforms.mistViewer.value.set(hero.x,hero.z);
  if(baseline&&scene.fog){const fog=scene.fog;fog.color.copy(baseline.color).lerp(dark,amount*(wide?.72:.90));
   if(fog.isFogExp2)fog.density=lerp(baseline.density,.031,amount);
   else{fog.near=lerp(baseline.near,zone==='woodwork-village'?12:7,amount);fog.far=lerp(baseline.far,zone==='woodwork-village'?45:29,amount);}}
 }
 return {mesh,setHandled,update,snapshot:()=>({amount,opacity,surfaceShade:surfaceShade.value,sites:sites.length})};
}
