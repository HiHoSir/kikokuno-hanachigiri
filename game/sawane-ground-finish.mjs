import {dryPathPaint} from './walkability-visual-cues.mjs?v=walkRead1';
import * as T from './assets/three.mjs';
import {naturalBedrockTexture} from './natural-bedrock.mjs?v=cliffPass1';
import {maps} from './materials.mjs?v=naturalForest1';
import {forestSurface} from './natural-forest.mjs?v=cameraClear1';

const ramp=(lo,hi,x)=>{const t=Math.min(1,Math.max(0,(x-lo)/(hi-lo)));return t*t*(3-2*t);};
const colors={
 grass:0x84994d,grassWarm:0x9da45c,hillside:0x697e50,high:0x60765a,path:0xbc995d,pathLight:0xd6b77d,
 wet:0x8d8051,bank:0x9b8660,garden:0x906e46,paddy:0x78674b,paddyDeep:0x695842,berm:0x76874f,fringe:0x708457,ridge:0x647b65,far:0x688476
};
const C=Object.fromEntries(Object.entries(colors).map(([k,v])=>[k,new T.Color(v)]));
function brush(x,z){
 const ix=Math.floor(x),iz=Math.floor(z),u=ramp(0,1,x-ix),v=ramp(0,1,z-iz);
 const mark=(i,j)=>{const n=Math.sin(i*127.14+j*77.31)*43758.5453;return n-Math.floor(n);};
 const a=mark(ix,iz),b=mark(ix+1,iz),c=mark(ix,iz+1),d=mark(ix+1,iz+1);
 return (a+(b-a)*u)*(1-v)+(c+(d-c)*u)*v;
}
const broad=(x,z)=>.64*brush(x*.72+z*.29,z*.64-x*.13)+.36*brush(x*1.97,z*1.83);
const grain=(x,z)=>brush(x*3.36+z*.72,z*3.45);

const terrainShade=(dx,dz)=>.98+.12*Math.tanh((dx*.58-dz*.76)*.80)-.05*ramp(.6,2.6,Math.hypot(dx,dz));
const rectangular=(x,z)=>ramp(-.48,.89,4.66-Math.abs(x-7.85))*ramp(-.45,.74,z+13.64)*(1-ramp(-6.01,-4.99,z));
function cache(fn){
 const samples=new Map();
 return (x,z)=>{
  const key=Math.round(x*10000)+','+Math.round(z*10000);
  let paint=samples.get(key);if(paint===undefined){paint=fn(x,z);samples.set(key,paint);if(samples.size>2400)samples.delete(samples.keys().next().value);}
  return paint;
 };
}
export function createValleyFinish({terrain,pathDistance,shore,rootShade}){
 const t=cache((x,z)=>terrain(x,z)), w=.32;
 return cache((x,z)=>{
  const center=t(x,z),a=t(x-w,z),b=t(x+w,z),c=t(x,z-w),d=t(x,z+w);
  const [dx,dz]=[(b.y-a.y)/(2*w),(d.y-c.y)/(2*w)];
  const softBroad=broad(x,z), fine=grain(x,z), shoreDistance=shore(x,z);
  const dryGrass=C.grass.clone().lerp(C.grassWarm,ramp(.18,.84,softBroad)*.63);
  const hillside=ramp(.31,1.72,(center.rise??0)+.30*Math.hypot(dx,dz));
  const slope=C.hillside.clone().lerp(C.high,ramp(2,12,center.y)*.62);
  dryGrass.lerp(slope,hillside*.81);
  const garden=([center,a,b,c,d].map(k=>k.type==='garden'?1:0).reduce((n,b)=>n+b,0))/5;
  const paddy=([center,a,b,c,d].map(k=>k.type==='paddy'?1:0).reduce((n,b)=>n+b,0))/5;
  const berm=([center,a,b,c,d].map(k=>k.type==='berm'?1:0).reduce((n,b)=>n+b,0))/5;
  const sandyShore=1-ramp(.07,.74,shoreDistance);
  const grassBoundary=(softBroad-.5)*.22+(fine-.5)*.08;
  let path=Math.max(1-ramp(.76,1.24,pathDistance(x,z)+grassBoundary),rectangular(x,z)*.95);
  path*=1-Math.max(garden,paddy,sandyShore*.88);
  path=dryPathPaint(path,shoreDistance);
  if(center.type==='paddy'||center.type==='berm')path*=.20;
  const brown=C.path.clone().lerp(C.pathLight,ramp(.12,.89,softBroad)*.76);
  const base=dryGrass.lerp(C.berm,berm*.7).lerp(brown,path).lerp(C.bank,sandyShore*.68).lerp(C.wet,sandyShore*.36);
  // Wet cultivated clay is bare soil, not a grass texture under the clear water.
  const mud=C.paddyDeep.clone().lerp(C.paddy,ramp(.13,.9,softBroad)*.86);
  base.lerp(C.garden,garden*.89).lerp(mud,paddy*.98);
  base.multiplyScalar((.95+.16*(softBroad-.5)+.074*(fine-.5))*terrainShade(dx,dz)*rootShade(x,z));
  const nativeForest=(center.type==='hillside'?1:ramp(.55,2.4,center.rise??0)*.90)*ramp(1.3,3.0,pathDistance(x,z));
  const groundProtected=['paddy','garden','berm','stream'].includes(center.type)?1:Math.max(garden,paddy,berm,sandyShore);
  const {forest,moss}=forestSurface({density:nativeForest,road:path,protectedLand:groundProtected,moisture:(1-ramp(.3,3.6,shoreDistance))});
  base.lerp(C.hillside,moss*.32);
  return {rgb:[base.r,base.g,base.b],mix:Math.max(path,Math.min(.85,sandyShore*.65+garden*.85),paddy*.91),forest};
 });
}
export function createFringeFinish(height,distance){
 const h=cache(height);
 return cache((x,z)=>{
  const y=h(x,z),w=.85,b=broad(x*.44,z*.44),d=distance(x,z);
  const dx=(h(x+w,z)-h(x-w,z))/(2*w),dz=(h(x,z+w)-h(x,z-w))/(2*w);
  const color=C.fringe.clone().lerp(C.hillside,ramp(0,9,y)*.70)
   .lerp(C.ridge,ramp(7,25,d)*.84).lerp(C.far,ramp(23,43,d)*.64);
  color.multiplyScalar((.94+(b-.5)*.19)*terrainShade(dx,dz));
  return {rgb:[color.r,color.g,color.b],mix:0,forest:.96};
 });
}
export function paintPatch(buffer,points,sample){
 for(const p of points){
  const f=sample(p[0],p[2]);buffer.p.push(...p);buffer.c.push(...f.rgb);buffer.mix.push(f.mix);buffer.forest?.push(f.forest??0);buffer.rock?.push(f.rock??0);
 }
}
export function groundFinishMaterial({forest=false,bedrock=false,dryForest=false,localForest=null}={}){
 const m=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const grass=maps.grassmat?.tx,dirt=maps.pathmat?.tx,forestMap=forest?maps.forestmat?.tx:null,rockMap=bedrock?naturalBedrockTexture():null;
 localForest=forestMap&&dryForest?localForest:null;
 m.name='sawane-continuous-ground';
 if(bedrock)m.userData.naturalBedrock=true;
 if(!grass||!dirt)return m;
 m.customProgramCacheKey=()=> 'sawane-terrain-paper-4-'+Boolean(forestMap)+(bedrock?'-slope-soil1-'+Boolean(rockMap):'')+(dryForest?'-dry-litter':'')+(localForest?'-forest-paint-v1':'');
 m.onBeforeCompile=s=>{
  if(localForest){s.uniforms.localCedarLitter={value:localForest['cedar-litter']};s.uniforms.localMixedLitter={value:localForest['mixed-litter']};s.uniforms.localTrail={value:localForest.trail};s.uniforms.localWetBank={value:localForest['wet-bank']};}
  s.uniforms.valleyGrass={value:grass};s.uniforms.valleyDirt={value:dirt};if(forestMap)s.uniforms.forestFloor={value:forestMap};if(rockMap)s.uniforms.bedrockTexture={value:rockMap};
  s.vertexShader=(localForest?'attribute float forestGreenCover; attribute float forestWetCover; varying float vForestGreenCover; varying float vForestWetCover;\n':'')+(dryForest?'attribute float dryForestCover; varying float vDryForestCover;\n':'')+(rockMap?'attribute float bedrockPaint; varying float vBedrockPaint;\n':'')+(forestMap?'attribute float forestCover; varying float vForestCover;\n':'')+'attribute float soilPaint; varying float vSoilPaint; varying vec3 vTerrainPaper;\n'+s.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\nvTerrainPaper=position;vSoilPaint=soilPaint;'+(localForest?'vForestGreenCover=forestGreenCover;vForestWetCover=forestWetCover;':'')+(dryForest?'vDryForestCover=dryForestCover;':'')+(forestMap?'vForestCover=forestCover;':'')+(rockMap?'vBedrockPaint=bedrockPaint;':''));
  s.fragmentShader=(localForest?'uniform sampler2D localCedarLitter; uniform sampler2D localMixedLitter; uniform sampler2D localTrail; uniform sampler2D localWetBank; varying float vForestGreenCover; varying float vForestWetCover;\n':'')+(dryForest?'varying float vDryForestCover;\n':'')+(rockMap?'uniform sampler2D bedrockTexture; varying float vBedrockPaint;\n':'')+(forestMap?'uniform sampler2D forestFloor; varying float vForestCover;\n':'')+'uniform sampler2D valleyGrass; uniform sampler2D valleyDirt; varying float vSoilPaint; varying vec3 vTerrainPaper;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 k=vec2(vTerrainPaper.x,vTerrainPaper.z+vTerrainPaper.y*.47);
   vec2 kdx=dFdx(k),kdy=dFdy(k);

   float soilWeight=clamp(vSoilPaint,0.,1.);
   float rockWeight=${rockMap?'clamp(vBedrockPaint,0.,1.)':'0.'};
   float grassDetail=0.,dirtDetail=0.;
   vec3 grassInk=vec3(0.);
   // Explicit gradients keep mip selection stable across blend boundaries.
   ${bedrock?`
   // The tilted paper projection z+y*.47 becomes singular on a steep
   // downhill bank. Keep it on gentle surfaces, blend to stable vertical
   // projections on steep soil just as the forest and rock already do.
   vec3 soilP=vTerrainPaper,soilDx=dFdx(soilP),soilDy=dFdy(soilP);
   vec3 soilN=abs(normalize(cross(soilDx,soilDy)));
   float sideMix=smoothstep(.08,.60,1.-soilN.y);
   vec2 sideW=pow(soilN.xz,vec2(4.));sideW/=max(.00001,sideW.x+sideW.y);
   vec3 soilProjectionWeights=vec3(sideW.x*sideMix,1.-sideMix,sideW.y*sideMix);
   `:''}
   if(${rockMap?'rockWeight<.97&&':''}soilWeight<1.){
    ${bedrock?`
    if(soilProjectionWeights.y>.003)grassInk=textureGrad(valleyGrass,k*.58,kdx*.58,kdy*.58).rgb*soilProjectionWeights.y;
    if(soilProjectionWeights.x>.003)grassInk+=textureGrad(valleyGrass,vec2(-soilP.z,soilP.y)*.58,vec2(-soilDx.z,soilDx.y)*.58,vec2(-soilDy.z,soilDy.y)*.58).rgb*soilProjectionWeights.x;
    if(soilProjectionWeights.z>.003)grassInk+=textureGrad(valleyGrass,vec2(soilP.x,soilP.y)*.58,soilDx.xy*.58,soilDy.xy*.58).rgb*soilProjectionWeights.z;
    `:'grassInk=textureGrad(valleyGrass,k*.58,kdx*.58,kdy*.58).rgb;'}
    grassDetail=dot(grassInk,vec3(.28,.56,.16));
   }
   vec2 dirtScale=vec2(.68,.81);
   if(${rockMap?'rockWeight<.97&&':''}soilWeight>0.){
    ${bedrock?`
    vec3 dirtInk=vec3(0.);
    if(soilProjectionWeights.y>.003)dirtInk=textureGrad(valleyDirt,k*dirtScale,kdx*dirtScale,kdy*dirtScale).rgb*soilProjectionWeights.y;
    if(soilProjectionWeights.x>.003)dirtInk+=textureGrad(valleyDirt,vec2(-soilP.z,soilP.y)*dirtScale,vec2(-soilDx.z,soilDx.y)*dirtScale,vec2(-soilDy.z,soilDy.y)*dirtScale).rgb*soilProjectionWeights.x;
    if(soilProjectionWeights.z>.003)dirtInk+=textureGrad(valleyDirt,vec2(soilP.x,soilP.y)*dirtScale,soilDx.xy*dirtScale,soilDy.xy*dirtScale).rgb*soilProjectionWeights.z;
    dirtDetail=dot(dirtInk,vec3(.31,.52,.17));
    `:'dirtDetail=dot(textureGrad(valleyDirt,k*dirtScale,kdx*dirtScale,kdy*dirtScale).rgb,vec3(.31,.52,.17));'}
   }
   float fine=mix((grassDetail-.29)*.43,(dirtDetail-.29)*.43,soilWeight);
   diffuseColor.rgb*=clamp(1.+fine*(1.-rockWeight),.83,1.14);
   ${bedrock?`
   float grassWeight=(1.-soilWeight)*(1.-rockWeight);
   if(grassWeight>.01){
    float meadowLight=clamp(.76+dot(diffuseColor.rgb,vec3(.29,.55,.16))*1.3,.82,1.32);
    diffuseColor.rgb=mix(diffuseColor.rgb,grassInk*meadowLight,grassWeight*.30);
   }
   `:''}
   ${forestMap?`
   vec3 q=vTerrainPaper*.29;
   vec3 paperDx=dFdx(vTerrainPaper),paperDy=dFdy(vTerrainPaper);
   vec3 qdx=paperDx*.29,qdy=paperDy*.29;
   float forestWeight=clamp(vForestCover,0.,1.);
   // Water beds, cultivated ground and clear trails need no forest lookup.
   if(forestWeight>0.){
    vec3 n=abs(normalize(cross(paperDx,paperDy)));
    vec3 w=pow(n,vec3(4.));
    w/=max(.0001,w.x+w.y+w.z);
    vec3 vegetation=vec3(0.);
    // Preserve the previous horizontal-only rule on flat terrain and the
    // original weighted side projections on steep, densely forested terrain.
    if(w.y<.98&&vForestCover>.02){
     if(w.y>0.)vegetation=textureGrad(forestFloor,q.xz,qdx.xz,qdy.xz).rgb*w.y;
     if(w.x>.003)vegetation+=textureGrad(forestFloor,vec2(q.z,-q.y),vec2(qdx.z,-qdx.y),vec2(qdy.z,-qdy.y)).rgb*w.x;
     if(w.z>.003)vegetation+=textureGrad(forestFloor,vec2(q.x,-q.y),vec2(qdx.x,-qdx.y),vec2(qdy.x,-qdy.y)).rgb*w.z;
    }else{
     vegetation=textureGrad(forestFloor,q.xz,qdx.xz,qdy.xz).rgb;
    }
    ${dryForest?`float litter=dot(vegetation,vec3(.28,.56,.16));vec3 needles=vec3(.42,.31,.20)*(.67+litter*1.30);vegetation=mix(vegetation,needles,clamp(vDryForestCover,0.,1.));`:''}
    float baseL=dot(diffuseColor.rgb,vec3(.29,.55,.16));
    float light=clamp(.64+baseL*1.42,.67,1.15);
    diffuseColor.rgb=mix(diffuseColor.rgb,vegetation*light,forestWeight*${localForest?'.25':'.90'});
   }
   `:''}
   ${localForest?`
   // Local forest only: true cedar needles, broadleaf litter, moist banks and
   // trampled soil sampled in world metres. The old green texture appears in
   // organic patches rather than across the entire ground.
   vec2 fuv=vec2(vTerrainPaper.x+vTerrainPaper.z*.11,vTerrainPaper.z-vTerrainPaper.x*.11)*.86;
   vec2 fdx=dFdx(fuv),fdy=dFdy(fuv);
   float lW=clamp(vForestCover,0.,1.),pathW=clamp(vSoilPaint,0.,1.),dryW=clamp(vDryForestCover,0.,1.),wetW=clamp(vForestWetCover,0.,1.),greenW=clamp(vForestGreenCover,0.,1.);
   vec3 localPaint=diffuseColor.rgb;
   if(lW>.005){
     vec3 leafPaint=vec3(0.);
     if(dryW<.995)leafPaint+=textureGrad(localMixedLitter,fuv,fdx,fdy).rgb*(1.-dryW);
     if(dryW>.005)leafPaint+=textureGrad(localCedarLitter,fuv+vec2(.31,.19),fdx,fdy).rgb*dryW;
     if(wetW>.005)leafPaint=mix(leafPaint,textureGrad(localWetBank,fuv+vec2(.53,.37),fdx,fdy).rgb,wetW*.94);
     leafPaint=mix(leafPaint,grassInk,greenW*.62);
     localPaint=mix(localPaint,leafPaint,lW*.97);
   }
   if(pathW>.005)localPaint=mix(localPaint,textureGrad(localTrail,fuv*1.10,fdx*1.10,fdy*1.10).rgb,pathW*.92);
   float groundLight=clamp(.68+dot(diffuseColor.rgb,vec3(.29,.55,.16))*1.28,.74,1.10);
   diffuseColor.rgb=mix(diffuseColor.rgb,localPaint*groundLight,1.-rockWeight);
   `:''}
   ${rockMap?`
   // A geological face uses world-space slope projections, with stable mip
   // gradients and no extra pass. Grass and dirt lookups are skipped on
   // fully exposed rock; no rock texture lookup at all on unexposed ground.
   // Slope-aware world projections keep the rock face from stretching.
   // Periodic atlas and larger scale prevent mirrored chevron artifacts.
   vec3 rp=vTerrainPaper*vec3(.25,.28,.25);
   vec3 rdx=dFdx(rp),rdy=dFdy(rp);
   vec3 rn=abs(normalize(cross(rdx,rdy)));
   vec3 rw=pow(rn,vec3(7.));rw/=max(.00001,rw.x+rw.y+rw.z);
   if(rockWeight>.012){
    vec3 rockInk=vec3(0.);
    if(rw.x>.007)rockInk+=textureGrad(bedrockTexture,vec2(-rp.z,rp.y),vec2(-rdx.z,rdx.y),vec2(-rdy.z,rdy.y)).rgb*rw.x;
    if(rw.z>.007)rockInk+=textureGrad(bedrockTexture,vec2(rp.x,rp.y)+vec2(.26,.39),vec2(rdx.x,rdx.y),vec2(rdy.x,rdy.y)).rgb*rw.z;
    if(rw.y>.007)rockInk+=textureGrad(bedrockTexture,rp.xz,rdx.xz,rdy.xz).rgb*rw.y;
    float light=clamp(.70+dot(diffuseColor.rgb,vec3(.29,.55,.16))*1.48,.76,1.36);
    diffuseColor.rgb=mix(diffuseColor.rgb,rockInk*light,rockWeight*.90);
   }
   `:''}
  `);
 };
 return m;
}
