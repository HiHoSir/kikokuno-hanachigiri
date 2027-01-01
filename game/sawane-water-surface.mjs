import * as T from './assets/three.mjs';
import {smallBoatNavigationMask,OUTER_SEA_NAVY} from './sawane-regional-water.mjs?v=fuujin1';
import {inkRockLibrary,placeLibrary} from './ink-props.mjs?v=rockPaint1';
import {quietShoreGLSL,seaShoreGLSL,shoreCycleGLSL} from './water-edge.mjs?v=waterPresence2';

// Shared reflected sky approximation, using the exact visible panorama and
// cloud phase. The reflected view ray is distorted by small surface waves.
// It is an environment lookup, not a planar reflection render target.
const daylightUniforms=()=>({daylightPanorama:{value:null},daylightPhase:{value:0},daylightTime:{value:0},daylightReflection:{value:0}});
const daylightReflectionGLSL=`
 uniform sampler2D daylightPanorama;
 uniform float daylightPhase,daylightTime,daylightReflection;
 vec3 daylightWater(vec3 body,vec3 p,float strength,float roughness){
  if(daylightReflection<.5)return body;
  vec3 viewDir=normalize(cameraPosition-p);
  float t=daylightTime;
  float rip=sin(p.z*5.8+p.x*1.1-t*.85);
  float fine=sin(p.x*4.3-p.z*1.7+t*.49);
  float rippleFade=1.-.64*smoothstep(16.,65.,distance(cameraPosition,p));
  vec3 n=normalize(vec3(fine*.013*roughness*rippleFade,1.,rip*.021*roughness*rippleFade));
  vec3 ray=reflect(-viewDir,n);
  float u=atan(ray.x,-ray.z)/6.2831853-daylightPhase;
  float v=clamp(.44+asin(clamp(ray.y,0.,1.))*.80,0.,.985);
  vec3 skyColor=texture2D(daylightPanorama,vec2(u,v)).rgb;
  float fresnel=pow(1.-clamp(viewDir.y,0.,1.),3.);
  return mix(body,skyColor,clamp(strength*(.34+.63*fresnel),0.,.84));
 }
`;
const connectedWindGLSL=`
 uniform vec2 shoreWindTransition;
 float regionalShoreWind(vec3 worldPoint){
  return shoreWindTransition.y>0.?shoreWind*smoothstep(shoreWindTransition.x-shoreWindTransition.y,shoreWindTransition.x+shoreWindTransition.y,worldPoint.x):shoreWind;
 }
 float regionalShoreClock(float windy){
  return shoreWindTransition.y>0.?daylightTime:mix(daylightTime,shoreClock,windy);
 }
`;
export function createSeaWater({fog=true,windShore=false,windTransition=[0,0],smallBoatRange=false}={}){
 const nav=smallBoatRange?smallBoatNavigationMask():null;
 const material=new T.ShaderMaterial({
  side:T.DoubleSide,vertexColors:true,fog,depthWrite:true,transparent:false,
  uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),...daylightUniforms(),shoreWind:{value:Number(windShore)},shoreClock:{value:0},shoreWindTransition:{value:new T.Vector2(...windTransition)},boatRangeEnabled:{value:Number(smallBoatRange)},boatRangeMask:{value:nav?.texture??null},boatRangeAtlas:{value:new T.Vector4(nav?.offset.x??0,nav?.offset.z??0,nav?.width??1,nav?.height??1)},outerSeaNavy:{value:OUTER_SEA_NAVY}},
  vertexShader:`
   varying vec3 p,col;
   attribute vec3 shoreInfo; varying vec3 vShoreInfo;
   uniform float daylightTime,shoreWind,shoreClock;
   ${shoreCycleGLSL}
   ${connectedWindGLSL}
   #include <fog_pars_vertex>
   void main(){
    p=(modelMatrix*vec4(position,1.)).xyz;col=color;vShoreInfo=shoreInfo;
    // The thin swash rises onto the actual beach and falls back; only
    // coastal mesh vertices near zero signed depth can be displaced.
    float lift=0.;
    if(shoreInfo.y>.5&&shoreInfo.y<1.5){
     float windy=regionalShoreWind(p);
     float phase=shorePhase(p.xz,regionalShoreClock(windy),windy);
     lift=shoreRunup(phase,windy)*(1.-smoothstep(.22,1.20,abs(shoreInfo.x)));
    }
    vec3 raised=position+vec3(0.,lift,0.);
    p=(modelMatrix*vec4(raised,1.)).xyz;vShoreInfo.x+=lift;
    vec4 mvPosition=modelViewMatrix*vec4(raised,1.);gl_Position=projectionMatrix*mvPosition;
    #include <fog_vertex>
   }`,
  fragmentShader:`
   varying vec3 p,col;
   varying vec3 vShoreInfo; uniform float shoreWind,shoreClock,boatRangeEnabled;
   uniform sampler2D boatRangeMask;uniform vec4 boatRangeAtlas;uniform vec3 outerSeaNavy;
   #include <fog_pars_fragment>
   ${daylightReflectionGLSL}
   ${seaShoreGLSL}
   ${connectedWindGLSL}
   void main(){
    float t=daylightTime;
    float windy=regionalShoreWind(p)*(1.-smoothstep(1.45,1.55,vShoreInfo.y));
    float ordinary=p.z*5.4+p.x*.28+sin(p.x*.73+p.z*.19)*1.7-t*.8;
    float coastal=(p.x*.94-p.z*.342)*4.0+.94*sin(p.x*.56+p.z*1.52)-t*2.02;
    float wave=sin(mix(ordinary,coastal,windy));
    float ripplePatch=.5+.5*sin(p.x*1.35+p.z*.41+t*.23);
    // Break coastal crests into short, tapered wind streaks instead of
    // a repeating stripe across the entire view. Offshore this is only
    // a faint glint; the signed shoreline supplies the whitewash.
    float coastalPatch=smoothstep(.15,.78,sin(p.x*.57+p.z*1.56)+.48*sin(p.x*1.38-p.z*.79+t*.18));
    ripplePatch=mix(ripplePatch,ripplePatch*coastalPatch,windy);
    float nearDetail=1.-smoothstep(22.,80.,distance(cameraPosition,p));
    float wavelet=smoothstep(.69,.995,wave)*ripplePatch*nearDetail;
    vec3 body=col*(.96+.045*wave*nearDetail);
    vec3 water=daylightWater(body,p,.83,1.);
    water=mix(water,vec3(.73,.89,.96),wavelet*mix(.075,.18,windy));
    if(vShoreInfo.y<1.5)water=shoreSeaWash(water,p,vShoreInfo,regionalShoreClock(windy),windy);
    if(boatRangeEnabled>.5){
     vec2 cell=p.xz+boatRangeAtlas.xy,uv=(cell+.5)/boatRangeAtlas.zw;
     float allowed=0.;if(uv.x>=0.&&uv.x<=1.&&uv.y>=0.&&uv.y<=1.)allowed=texture2D(boatRangeMask,uv).r;
     float depthShade=vShoreInfo.y<.5?1.:smoothstep(.42,1.15,vShoreInfo.x);
     float dark=(1.-allowed)*depthShade;
     // Keep a little wave texture, but deny the bright reflected cyan in the outer sea.
     water=mix(water,outerSeaNavy*(.90+.10*wave*nearDetail),dark*.94);
    }
    gl_FragColor=vec4(water,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
   }`
 });
 material.defaultAttributeValues.shoreInfo=[0,0,1];
 material.userData.waterFamily='sawane';material.userData.waterKind='sea';return material;
}

// The original Sawane material and the regional surfaces share the same
// painted water palette, directional glints and sun response.
// No reflection render pass or additional render targets.
const sunOnWater=` vec3 sunOnWater(vec3 p,float fast){
  if(reflection<.5)return vec3(0.);
  vec3 viewDir=normalize(cameraPosition-p);
  vec3 halfDir=normalize(viewDir+lightDir);
  float u=sin(p.x*5.4+p.z*7.2-clock*(1.1+fast*4.1));
  float v=sin(p.x*11.0-p.z*2.8+clock*(.6+fast*1.97));
  float w=sin(p.z*16.5+p.x*1.8-clock*(.75+fast*3.5));
  vec3 normal=normalize(vec3(u*.10+v*.11,1.,v*.10+w*.12-fast*.105));
  float spec=max(dot(halfDir,normal),0.);
  float sunCatch=pow(spec,34.)*.56+pow(spec,92.)*.78;
  float openSky=smoothstep(-.22,.7,sin(p.z*.53+p.x*.46)+.36*cos(p.z*.91));
  float fresnel=pow(1.-max(viewDir.y,0.),4.);
  return vec3(1.,.91,.66)*sunCatch*(.15+.85*openSky)+vec3(.08,.115,.115)*fresnel*(.35+.65*openSky);
 }`;
// Keep the approved underground spring's transmission. Outdoors the
// floor is still visible in shallows, but the surface has its own optical
// body even at small depths (especially the compressed-scale field lake).
const springTransmission=`float springAlpha(float depthMix,float lace){
 return mix(.25,.70,depthMix)+.11*lace;
}`;
const outdoorProfiles=Object.freeze({
 lake:[.49,.98,.90,.995],brook:[.38,.91,.95,.98],
 pool:[.38,.95,1.35,.99],paddy:[.36,.60,.45,.72]
});
const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
export function outdoorWaterOpacity(kind,depth,viewY=1,gleam=0){
 const [low,high,range,cap]=outdoorProfiles[kind];
 return Math.min(cap,low+(high-low)*smooth(.025,range,depth)+.16*(1-Math.max(0,Math.min(1,viewY)))**3+.07*Math.max(0,Math.min(1,gleam)));
}
const waterProfileGLSL=kind=>'vec4('+outdoorProfiles[kind].map(v=>v.toFixed(3)).join(',')+')';
const outdoorTransmission=`
 float outdoorWaterAlpha(float depth,float viewY,float gleam,vec4 profile){
  float grazing=pow(1.-clamp(viewY,0.,1.),3.);
  return min(profile.w,mix(profile.x,profile.y,smoothstep(.025,profile.z,depth))+.16*grazing+.07*clamp(gleam,0.,1.));
 }
`;
export function createSawaneWater({ink=false,reflection=true,clearShallows=false,lightDir=new T.Vector3(-22,28,14)}={}){
 const material=new T.ShaderMaterial({side:T.DoubleSide,vertexColors:true,transparent:clearShallows,depthWrite:!clearShallows,opacity:clearShallows?.72:1,uniforms:{...daylightUniforms(),clock:{value:0},gate:{value:0},brook:{value:0},reflection:{value:reflection?1:0},lightDir:{value:lightDir.clone().normalize()}},vertexShader:`
 varying vec3 p; varying vec3 col;
 ${clearShallows?'attribute float waterDepth; varying float vWaterDepth;':''}
 void main(){p=position;col=color;${clearShallows?'vWaterDepth=waterDepth;':''}gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `,fragmentShader:`
 uniform float clock,gate,brook,reflection;uniform vec3 lightDir;varying vec3 p,col;
${sunOnWater}
 ${daylightReflectionGLSL}
 ${clearShallows?'varying float vWaterDepth; '+outdoorTransmission+quietShoreGLSL:''}
 void main(){
  bool river=p.x>10.9;
  if(brook>.5){
   float curl=sin(p.z*.89+p.x*1.74+sin(p.z*1.21)*.65);
   float glimmer=smoothstep(.37,.96,sin(p.z*1.21-clock*1.8+p.x*4.6));
   vec3 baseWet=mix(vec3(.048,.18,.163),vec3(.15,.34,.283),.52+.34*curl);
   vec3 brookColor=daylightWater(mix(baseWet,col,.20)+glimmer*vec3(.05,.078,.072)+sunOnWater(p,1.),p,.50,1.35);
   ${clearShallows?'brookColor=shoreQuietLace(brookColor,p,vWaterDepth,clock,.62,1.5,0.);':''}
   gl_FragColor=vec4(brookColor,${clearShallows?'outdoorWaterAlpha(vWaterDepth,normalize(cameraPosition-p).y,glimmer*.5,'+waterProfileGLSL('brook')+')':'1.'});
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   return;
  }
  float v=river?1.0:.17;
  vec2 adv=vec2(p.x,p.z-clock*(river?.53:.17));
  float f=sin(adv.y*17.+sin(adv.x*7.8+adv.y*3.0)*2.1);
  float ripple=sin(p.z*13.9-clock*4.0*v+sin(p.x*10.)*2.)*.5+.5;
  float lace=pow(max(0.,sin(p.x*6.9+sin(p.z*4.-clock*2.*v)*2.+clock*.45)),17.)*pow(ripple,3.);
  float glint=pow(ripple,18.)*(.5+.5*sin(p.x*16.4+p.z*3.1-clock*.57));
  vec3 sky=mix(vec3(.35,.57,.58),vec3(.82,.85,.74),.52+.44*sin(p.z*.36+p.x*.13));
  vec3 water=mix(mix(col,sky,river?.32:.57),vec3(.95,.98,.95),(river?.63:.29)*lace+.18*glint);
  water=mix(water,vec3(.80,.90,.83),smoothstep(.94,.998,f)*(river?.25:.06));
  float tonal=floor(dot(water,vec3(.27,.55,.18))*14.+.34)/14.;
  water += (tonal-dot(water,vec3(.27,.55,.18)))*.68;
  water+=sunOnWater(p,river?1.:.20);
  if(gate>.5 && p.z < -1.8 && p.z > -4.5)water+=.035*lace;
  ${clearShallows?'float alpha=outdoorWaterAlpha(vWaterDepth,normalize(cameraPosition-p).y,lace,river?'+waterProfileGLSL('brook')+':'+waterProfileGLSL('paddy')+');':''}
  ${clearShallows?`if(!river){
   // Quiet reflected sky and narrow moving threads at the surface; the
   // wet soil and submerged stems remain visible instead of painted green.
   float shallowSky=pow(1.-max(normalize(cameraPosition-p).y,0.),3.);
   float crest=sin(p.z*9.4+p.x*.86-clock*.39+sin(p.x*2.1+p.z*.6)*.7);
   float broken=smoothstep(.02,.82,sin(p.x*3.6+p.z*.31+clock*.23)+.34*cos(p.x*2.3-p.z*.79));
   float waterline=smoothstep(.94,.995,crest)*broken;
   float film=.08+.13*shallowSky;
   water=mix(water,vec3(.57,.75,.77),film);
   water+=vec3(.18,.22,.21)*waterline*.44;
   alpha=min(.72,alpha+.025*shallowSky+.035*waterline);
  }`:''}
  water=daylightWater(${ink?'mix(water,vec3(.18,.46,.42),.27)':'water'},p,river?.54:.56,river?1.3:.45);
  gl_FragColor=vec4(water,${clearShallows?'alpha':'1.'});
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`});
 material.userData.waterFamily='sawane';
 material.userData.springClarity=clearShallows;
 return material;
}

// Map-specific coordinates, not separate rendering systems. Streams have
// cross-current ribbons, ponds have broken slow ripples, lakes broad wavelets.
const modes={lake:0,brook:1,pool:2,spring:3};
export function createRegionalWater(kind,lightDir=new T.Vector3(-22,28,14),options={}){
 if(!Object.hasOwn(modes,kind))throw new Error('Unknown water profile: '+kind);
 const fall=kind==='spring',clear=!fall&&options.clearShallows===true,clarity=clear&&options.springClarity===true;
 const material=new T.ShaderMaterial({
  side:T.DoubleSide,vertexColors:true,transparent:fall||clear,depthWrite:!fall&&!clear,opacity:clarity?.72:1,fog:true,
  uniforms:{...daylightUniforms(),...T.UniformsUtils.merge([T.UniformsLib.fog,{
   clock:{value:0},reflection:{value:1},restored:{value:0},clearShallows:{value:Number(clear)},springClarity:{value:Number(clarity)},flowZ:{value:Number(options.flowAxis==='z')},caveStill:{value:Number(kind==='pool'&&options.caveStill===true)},lightDir:{value:lightDir.clone().normalize()}
  }])},
  defines:{WATER_MODE:modes[kind]},
  vertexShader:`
   varying vec3 p,col;
   #if WATER_MODE == 3
   varying vec2 flowUv;
   #else
   attribute float waterDepth;
   varying float vWaterDepth;
   #endif
   #include <fog_pars_vertex>
   void main(){
    p=(modelMatrix*vec4(position,1.)).xyz;
    col=color;
    #if WATER_MODE == 3
    flowUv=uv;
    #else
    vWaterDepth=waterDepth;
    #endif
    vec4 mvPosition=modelViewMatrix*vec4(position,1.);
    gl_Position=projectionMatrix*mvPosition;
    #include <fog_vertex>
   }
  `,
  fragmentShader:`
   uniform float clock,reflection,restored,clearShallows,caveStill,springClarity,flowZ;
   uniform vec3 lightDir;
   varying vec3 p,col;
   #if WATER_MODE == 3
   varying vec2 flowUv;
   #else
   varying float vWaterDepth;
   #endif
   #include <fog_pars_fragment>
   ${sunOnWater}
   ${daylightReflectionGLSL}
   ${springTransmission}
   ${outdoorTransmission}
   #if WATER_MODE != 3
   ${quietShoreGLSL}
   #endif
   void main(){
    vec3 water;
    float alpha=1.;
    #if WATER_MODE == 3
     // Multiple overlapping falling ribbons, not wire lines on a solid slab.
     float t=flowUv.y-clock*1.10,u=flowUv.x;
     float streak=sin(u*37.+sin(t*7.+u*13.)*.64+sin(t*21.)*.24);
     float fast=sin(t*29.+u*13.+sin(u*21.)*1.4);
     float body=.5+.5*sin(u*19.+t*3.+sin(t*13.)*.48);
     float light=smoothstep(.12,.94,streak)*(.52+.48*smoothstep(-.6,.85,fast));
     water=mix(col,vec3(.20,.49,.51),.24);
     water=mix(water,vec3(.84,.94,.91),.78*light+.10*body);
     float fringes=smoothstep(0.,.12,u)*smoothstep(0.,.12,1.-u);
     alpha=fringes*(.83+.17*light);
    #else
     #if WATER_MODE == 1
      float direction=mix(1.,-1.,(1.-restored)*smoothstep(-3.0,-2.2,p.x)*(1.-smoothstep(2.3,3.0,p.x)));
      vec2 q=mix(vec2(p.z+.43*p.x,p.x-clock*.9*direction),vec2(p.x+.05*sin(p.z*.55),p.z-clock*.9),flowZ);
      float strength=.83,fast=1.;
     #elif WATER_MODE == 2
      vec2 q=vec2(p.z+.43*p.x+.20*sin(p.x*1.0+p.z*.66),p.x-clock*.19+.24*sin(p.z*1.7));
      float strength=mix(.68,.23,caveStill),fast=.24;
     #else
      vec2 q=vec2(p.z*.57+p.x*.11-clock*.10,p.x*.69+clock*.035);
      float strength=.36,fast=.17;
     #endif
     #if WATER_MODE == 0
     float wave=sin(q.x*10.5+.72*sin(q.y*2.1)+.22*sin(q.y*4.2+q.x*1.9));
     #else
     float wave=sin(q.x*12.9+sin(q.y*4.0)*1.28+.58*sin(q.y*9.1+q.x*1.2)+.91*sin(q.x*2.2+q.y*1.7));
     #endif
     float fine=sin(q.x*22.8-q.y*3.5+sin(q.y*7.8)*1.51);
     float broad=sin(q.y*2.8+q.x*2.2+sin(q.x*2.1-q.y*.7)*1.4);
     float patches=smoothstep(-.25,.64,sin(q.y*4.7+q.x*1.4)+.56*cos(q.y*7.1-q.x*2.0)+.24*sin(q.x*9.0+q.y*9.1));
     float lace=smoothstep(.88,.988,wave)*patches;
     float glint=smoothstep(.95,.998,fine)*smoothstep(.25,.94,broad);
     float shadow=smoothstep(.56,.98,-wave)*(.38+.62*smoothstep(-.75,.7,broad));
     vec3 reflected=mix(vec3(.035,.19,.20),vec3(.12,.35,.36),.5+.5*broad);
     water=mix(col,reflected,.32+.13*fast);
     #if WATER_MODE == 2
      float depth=smoothstep(.28,3.1,vWaterDepth);
      water=mix(water,vec3(.024,.145,.17),depth*.58);
     #elif WATER_MODE == 0
      float depth=smoothstep(.35,7.5,vWaterDepth);
      water=mix(water,vec3(.035,.18,.21),depth*.30);
      // Lake water needs a recognizable cool body over the warm terrain.
      // The overworld compresses its true bed depth to about one metre.
      float opticalDepth=smoothstep(.04,1.35,vWaterDepth);
      water=mix(water,mix(vec3(.105,.39,.43),vec3(.035,.18,.26),opticalDepth),.62);
      water+=vec3(.018,.035,.046)*broad;
     #endif
     water=mix(water,vec3(.045,.22,.23),shadow*.25*strength);
     water=mix(water,vec3(.83,.94,.89),strength*(lace*.65+glint*.25));
     water+=sunOnWater(p,fast)*.30;
     if(clearShallows>.5){
      // Draw the actual riverbed beneath the surface, not a fake painted
      // shallow color. Reflected lines remain visible across the entire route.
      float depthMix=smoothstep(.05,1.35,vWaterDepth);
      float shallow=1.-depthMix;
      float caustic=smoothstep(.86,.985,sin(q.x*15.8+.7*sin(q.y*8.9))*sin(q.y*14.2+.9*cos(q.x*9.6)));
      water=mix(water,vec3(.38,.61,.57),shallow*.27*(1.-caveStill*.48));
      water=mix(water,vec3(.89,.96,.86),shallow*(caustic*.34+lace*.20)*(1.-caveStill*.68));
      float surfaceLight=lace*.65+glint*.35;
      #if WATER_MODE == 0
       alpha=outdoorWaterAlpha(vWaterDepth,normalize(cameraPosition-p).y,surfaceLight,${waterProfileGLSL('lake')});
      #elif WATER_MODE == 1
       alpha=outdoorWaterAlpha(vWaterDepth,normalize(cameraPosition-p).y,surfaceLight,${waterProfileGLSL('brook')});
      #else
       alpha=outdoorWaterAlpha(vWaterDepth,normalize(cameraPosition-p).y,surfaceLight,${waterProfileGLSL('pool')});
      #endif
      if(caveStill>.5){water=mix(water,vec3(.035,.20,.20),.42);alpha=springAlpha(depthMix,lace);
       if(springClarity>.5)alpha=mix(alpha,1.,smoothstep(1.35,2.8,vWaterDepth));}

     }
     if(caveStill<.5){
      float deepReflection=smoothstep(.03,1.5,vWaterDepth);
      water=daylightWater(water,p,mix(.43,.82,deepReflection),mix(.55,1.25,fast));
     }
     #if WATER_MODE == 1
      water=shoreQuietLace(water,p,vWaterDepth,clock,.56,1.4,0.);
     #elif WATER_MODE == 2
      water=shoreQuietLace(water,p,vWaterDepth,clock,.16,.10,caveStill);
     #else
      water=shoreQuietLace(water,p,vWaterDepth,clock,.42,.30,0.);
     #endif
    #endif
    gl_FragColor=vec4(water,alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
   }
  `
 });
 material.userData.waterFamily='sawane';
 material.userData.waterKind=kind;
 material.userData.clearShallows=clear;
 material.userData.springClarity=clarity;
 return material;
}
export function updateRegionalWater(material,t,restored=false){
 material.uniforms.clock.value=t;
 material.uniforms.restored.value=Number(restored);
}

// Use actual bank/depth samples from the map mesh. No off-screen rendering
// and no extra water geometry; only one scalar per existing vertex.
export function paintRegionalDepth(mesh){
 const sample=mesh.userData.natureWater.depth;
 const pos=mesh.geometry.getAttribute('position'),prev=mesh.geometry.getAttribute('waterDepth'),depth=prev?.count===pos.count?prev.array:new Float32Array(pos.count);
 for(let i=0;i<pos.count;i++)depth[i]=Math.max(0,sample(pos.getX(i),pos.getZ(i),pos.getY(i)));
 if(prev?.count===pos.count)prev.needsUpdate=true;else mesh.geometry.setAttribute('waterDepth',new T.BufferAttribute(depth,1));
 return mesh;
}


// Reuse the existing rounded regional stone meshes as real underwater detail.
// Only sample a shallow, permanently submerged bed; distant deep water,
// steep banks, cultivated paddies, and traversability remain untouched.
export function submergedStoneSites({bounds,spacing=.72,bed,water}){
 const [x0,x1,z0,z1]=bounds,sites=[];
 const hash=(i,j,k)=>{const n=Math.sin(i*73.62+j*39.83+k*19.17)*43758.545;return n-Math.floor(n);};
 for(let j=0;z0+j*spacing<z1;j++)for(let i=0;x0+i*spacing<x1;i++){
  if(hash(i,j,1)<.31)continue;
  const x=x0+(i+.12+.76*hash(i,j,2))*spacing,z=z0+(j+.12+.76*hash(i,j,3))*spacing;
  const level=water(x,z),base=bed(x,z),d=level-base;
  if(!Number.isFinite(d)||d<.15||d>1.12)continue;
  const size=.10+.13*hash(i,j,4),sy=size*(.44+.23*hash(i,j,5));
  const samples=[base,...[-1,1].flatMap(a=>[-1,1].map(b=>bed(x+a*size*.7,z+b*size*.65)))];
  if(samples.some(v=>!Number.isFinite(v))||Math.max(...samples)-Math.min(...samples)>.13)continue;
  const y=Math.min(...samples)+.006;
  if(y+sy>level-.035)continue;
  sites.push({x,y,z,sx:size,sy,sz:size*(.65+.35*hash(i,j,6)),kind:hash(i,j,7)>.45?'brook':'bank',angle:6.28*hash(i,j,8),tone:1.05+.38*hash(i,j,9)});
 }
 return sites;
}
export function mountSubmergedStones(scene,config,soft,name='submerged-shallows'){
 const sites=submergedStoneSites(config);
 if(sites.length)scene.add(placeLibrary(inkRockLibrary(),sites,soft,name));
 return sites;
}
