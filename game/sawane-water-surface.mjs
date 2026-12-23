import * as T from './assets/three.mjs';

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
export function createSawaneWater({ink=false,reflection=true,lightDir=new T.Vector3(-22,28,14)}={}){
 const material=new T.ShaderMaterial({side:T.DoubleSide,vertexColors:true,uniforms:{clock:{value:0},gate:{value:0},brook:{value:0},reflection:{value:reflection?1:0},lightDir:{value:lightDir.clone().normalize()}},vertexShader:`
 varying vec3 p; varying vec3 col;void main(){p=position;col=color;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `,fragmentShader:`
 uniform float clock,gate,brook,reflection;uniform vec3 lightDir;varying vec3 p,col;
${sunOnWater}
 void main(){
  bool river=p.x>10.9;
  if(brook>.5){
   float curl=sin(p.z*.89+p.x*1.74+sin(p.z*1.21)*.65);
   float glimmer=smoothstep(.37,.96,sin(p.z*1.21-clock*1.8+p.x*4.6));
   vec3 baseWet=mix(vec3(.048,.18,.163),vec3(.15,.34,.283),.52+.34*curl);
   gl_FragColor=vec4(mix(baseWet,col,.20)+glimmer*vec3(.05,.078,.072)+sunOnWater(p,1.),1.);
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
  gl_FragColor=vec4(${ink?'mix(water,vec3(.18,.46,.42),.27)':'water'},1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`});
 material.userData.waterFamily='sawane';
 return material;
}

// Map-specific coordinates, not separate rendering systems. Streams have
// cross-current ribbons, ponds have broken slow ripples, lakes broad wavelets.
const modes={lake:0,brook:1,pool:2,spring:3};
export function createRegionalWater(kind,lightDir=new T.Vector3(-22,28,14),options={}){
 if(!Object.hasOwn(modes,kind))throw new Error('Unknown water profile: '+kind);
 const fall=kind==='spring',clear=kind==='pool'&&options.clearShallows===true;
 const material=new T.ShaderMaterial({
  side:T.DoubleSide,vertexColors:true,transparent:fall||clear,depthWrite:!fall&&!clear,fog:true,
  uniforms:T.UniformsUtils.merge([T.UniformsLib.fog,{
   clock:{value:0},reflection:{value:1},restored:{value:0},clearShallows:{value:Number(clear)},caveStill:{value:Number(kind==='pool'&&options.caveStill===true)},lightDir:{value:lightDir.clone().normalize()}
  }]),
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
   uniform float clock,reflection,restored,clearShallows,caveStill;
   uniform vec3 lightDir;
   varying vec3 p,col;
   #if WATER_MODE == 3
   varying vec2 flowUv;
   #else
   varying float vWaterDepth;
   #endif
   #include <fog_pars_fragment>
   ${sunOnWater}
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
      vec2 q=vec2(p.z+.43*p.x,p.x-clock*.9*direction);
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
     #endif
     water=mix(water,vec3(.045,.22,.23),shadow*.25*strength);
     water=mix(water,vec3(.83,.94,.89),strength*(lace*.65+glint*.25));
     water+=sunOnWater(p,fast)*.30;
     #if WATER_MODE == 2
     if(clearShallows>.5){
      // Draw the actual riverbed beneath the surface, not a fake painted
      // shallow color. Reflected lines remain visible across the entire route.
      float depthMix=smoothstep(.05,1.35,vWaterDepth);
      float shallow=1.-depthMix;
      float caustic=smoothstep(.86,.985,sin(q.x*15.8+.7*sin(q.y*8.9))*sin(q.y*14.2+.9*cos(q.x*9.6)));
      water=mix(water,vec3(.38,.61,.57),shallow*.27*(1.-caveStill*.48));
      water=mix(water,vec3(.89,.96,.86),shallow*(caustic*.34+lace*.20)*(1.-caveStill*.68));
      alpha=clamp(mix(.30,.96,depthMix)+shallow*(.28*lace+.16*glint+.14*caustic),.25,.97);
      if(caveStill>.5){water=mix(water,vec3(.035,.20,.20),.42);alpha=mix(.25,.70,depthMix)+.11*lace;}
     }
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
 const pos=mesh.geometry.getAttribute('position'),depth=new Float32Array(pos.count);
 for(let i=0;i<pos.count;i++)depth[i]=Math.max(0,sample(pos.getX(i),pos.getZ(i),pos.getY(i)));
 mesh.geometry.setAttribute('waterDepth',new T.BufferAttribute(depth,1));
 return mesh;
}
