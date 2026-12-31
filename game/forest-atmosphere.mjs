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
  const seed=rand(i+20,j+4),plume=seed>.73?1:0;
  const w=Math.min(maxWidth,(wide?6.5:3.6)+(wide?6.0:3.2)*seed)*(plume?.73:1),h=plume?(wide?4.2:3.4)+seed*1.25:(wide?1.8:1.05)+(wide?1.5:1.1)*seed;
  // Low moving banks reach the forest floor, with taller separate wisps
  // rising where the actual forest is dense instead of a flat fog plane.
  out.push({...p,y:y+(wide?.72:.35)+h*.47,w,h,seed,plume,order:rand(i+35,j+81)});
 }
 if(zone==='forest-sanctum')for(const [x,z,w,h,seed,plume] of [[-4.6,-5.3,5.8,1.8,.31,0],[4.2,-5.1,5.2,1.7,.65,0],[-4.5,0,4.9,1.9,.17,0],[4.9,-.6,5.1,1.8,.81,0],[-3.0,-1.7,3.1,4.4,.22,1],[3.6,-2.6,3.0,4.1,.52,1],[-5.0,-4.0,3.2,4.7,.77,1],[5.2,-5.0,3.2,4.2,.38,1]]){
  const y=height(x,z);if(Number.isFinite(y))out.push({x,z,y:y+.25+h*.46,w,h,seed,plume,order:-1});
 }
 return out.sort((a,b)=>a.order-b.order).slice(0,58);
}
// The horizontal banks, rising wisps and two near-volume slices use one
// depth-tested batch. Near slices are sampled in world coordinates, so the
// party and nearby scenery can be engulfed without a transparent circle.
const vert=`attribute vec2 size;attribute float seed,plume,nearLayer;uniform float mistTime;uniform vec3 mistViewer;varying vec2 q,vMistWorld;varying float vSeed,vPlume,vNear;
void main(){q=uv;vSeed=seed;vPlume=plume;vNear=nearLayer;vec3 p=position;if(nearLayer>.5){vec3 back=vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]);p=mistViewer+vec3(0.,1.05,0.)+back*(.75+nearLayer*1.05);}float a=mistTime*.36+seed*6.283;p.x+=mix(.82,.40,plume)*sin(a);p.z+=mix(.42,.25,plume)*cos(a*.76);p.y+=mix(.10,.28,plume)*sin(a*1.39);vec2 offset=(uv-.5)*size;vec3 right=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);vec3 up=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);vMistWorld=(p+right*offset.x+up*offset.y).xz;vec4 mv=modelViewMatrix*vec4(p,1.);mv.xy+=offset;gl_Position=projectionMatrix*mv;}`;
const frag=`uniform float mistTime,mistAmount,nearAmount;varying vec2 q,vMistWorld;varying float vSeed,vPlume,vNear;
float H(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1.,0.)),f.x),mix(H(i+vec2(0.,1.)),H(i+1.),f.x),f.y);}
void main(){float t=mistTime;vec2 uv=q;float curl=sin(uv.y*7.1-t*.64+vSeed*7.5)*.14+sin(uv.y*15.+t*.35+vSeed*12.)*.04;uv.x+=vPlume*curl;vec2 drift=mix(vec2(-t*.27,t*.04),vec2(sin(t*.28+vSeed)*.50,-t*.44),vPlume);vec2 p=uv*mix(vec2(5.3,2.6),vec2(3.8,5.0),vPlume)+vec2(vSeed*21.,vSeed*13.)+drift;float warp=N(p*.63+vec2(t*.06,-t*.09));p.x+=warp*.75;float n=.62*N(p)+.27*N(p*2.05)+.11*N(p*4.8);float r=length((uv-.5)*2.);float edge=1.-smoothstep(.30,.96,r+(warp-.5)*.14);float alpha=edge*smoothstep(.12,.61,n)*mistAmount*mix(.88,.97,vPlume);if(vNear>.5){vec2 wp=vMistWorld*.66+vec2(-t*.19,t*.08)+vec2(vNear*5.8,vNear*3.7);n=.68*N(wp)+.32*N(wp*2.17);alpha=edge*(.24+.68*smoothstep(.10,.78,n))*nearAmount;}vec3 col=mix(vec3(.004,.005,.009),vec3(.055,.039,.075),n);gl_FragColor=vec4(col,alpha);
#include <colorspace_fragment>
}`;
// Shade nearby surfaces as well as distant fog. Use scene-local clones,
// preserving the existing painted/facing/wind shader and dynamic uniforms.
// Clearing the contract resets the single uniform exactly, not a replacement
// scene or a screen-sized filter. Near-volume slices also veil the party.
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
 const sites=forestMistSites(zone,height),positions=[],sizes=[],seed=[],plumes=[],nearLayers=[],uv=[],idx=[];
 for(const p of [...sites,{x:0,y:0,z:0,w:8.8,h:5.6,seed:.35,plume:0,nearLayer:1},{x:0,y:0,z:0,w:9.8,h:6.4,seed:.73,plume:0,nearLayer:2}]){const j=positions.length/3;for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){positions.push(p.x,p.y,p.z);sizes.push(p.w,p.h);seed.push(p.seed);plumes.push(p.plume);nearLayers.push(p.nearLayer??0);uv.push(u,v);}idx.push(j,j+1,j+2,j,j+2,j+3);}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('size',new T.Float32BufferAttribute(sizes,2));geo.setAttribute('seed',new T.Float32BufferAttribute(seed,1));geo.setAttribute('plume',new T.Float32BufferAttribute(plumes,1));geo.setAttribute('nearLayer',new T.Float32BufferAttribute(nearLayers,1));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);
 const material=new T.ShaderMaterial({uniforms:{mistTime:{value:0},mistAmount:{value:0},mistViewer:{value:new T.Vector3()},nearAmount:{value:0}},vertexShader:vert,fragmentShader:frag,transparent:true,depthWrite:false,depthTest:true,side:T.DoubleSide});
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
  surfaceShade.value=amount*.88;mesh.visible=opacity>.005;material.uniforms.mistAmount.value=opacity*(wide?.96:.99);material.uniforms.mistTime.value=reduce?0:time;material.uniforms.mistViewer.value.set(hero.x,height(hero.x,hero.z),hero.z);material.uniforms.nearAmount.value=amount*.82;
  if(baseline&&scene.fog){const fog=scene.fog;fog.color.copy(baseline.color).lerp(dark,amount*(wide?.72:.90));
   // User approved the surface darkness, then asked for poorer visibility.
   // Increase only distance obscuration; retain the exact surface tint.
   const visibility=Math.sqrt(amount);
   if(fog.isFogExp2)fog.density=lerp(baseline.density,.049,visibility);
   else{fog.near=lerp(baseline.near,zone==='woodwork-village'?6:2.5,visibility);fog.far=lerp(baseline.far,zone==='woodwork-village'?24:zone==='forest-sanctum'?12.5:15.0,visibility);}}
 }
 return {mesh,setHandled,update,snapshot:()=>({amount,opacity,surfaceShade:surfaceShade.value,envelopment:material.uniforms.nearAmount.value,sites:sites.length,plumes:sites.filter(p=>p.plume).length,time:material.uniforms.mistTime.value})};
}
