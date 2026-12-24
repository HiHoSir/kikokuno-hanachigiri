// The woodland surface and its decorations share the same bounded sampling.
// No per-frame generation, collision primitives, or new render targets.
import * as T from './assets/three.mjs';
import {maps} from './materials.mjs?v=naturalForest1';
import {regionalWoodland} from './sawane-regional-tree.mjs?v=foregroundUnity1';
import {fitBankPlants} from './sawane-painted.mjs?v=sawanePaint1';
const clamp=x=>Math.max(0,Math.min(1,x));
export const ease=(a,b,v)=>{const u=clamp((v-a)/(b-a));return u*u*(3-2*u);};
const hash=(i,j,k=0)=>{const n=Math.sin(i*97.31+j*69.57+k*28.91)*43758.5453;return n-Math.floor(n);};
export const WOODLAND_LIMITS=Object.freeze({foothill:220,world:380,lake:180,valley:160,earth:150,understory:190});
export function forestSurface({density=1,road=0,track=0,protectedLand=0,moisture=0}={}){
 const allowed=clamp(1-protectedLand)*(1-clamp(road));
 const cover=clamp(density)*allowed*(1-.65*clamp(track));
 const moss=clamp(moisture)*cover*(1-.6*clamp(track));
 return {forest:cover,moss};
}
// The exclusion radius is smaller than or equal to one cell; only the
// surrounding nine cells can contain an overlapping tree. Keep the same
// strict distance comparison and rank ordering as the original scan.
function exclusionGrid(gap,initial=[]){
 const cells=new Map(),key=(i,j)=>i+','+j;
 const cell=v=>Math.floor(v/gap);
 const add=p=>{
  const k=key(cell(p.x),cell(p.z));
  let bucket=cells.get(k);if(!bucket)cells.set(k,bucket=[]);
  bucket.push(p);
 };
 for(const p of initial)add(p);
 return {add,near(x,z){
  const i=cell(x),j=cell(z);
  for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){
   for(const p of cells.get(key(i+dx,j+dz))??[]){
    if(Math.hypot(x-p.x,z-p.z)<gap)return true;
   }
  }
  return false;
 }};
}
export function denseForestSites({bounds,spacing=1.6,limit,eligible,height,existing=[],seed=0}){
 const [west,east,north,south]=bounds,candidates=[];
 const gap=spacing*.60, occupied=exclusionGrid(gap,existing);
 for(let j=0;north+j*spacing<south;j++)for(let i=0;west+i*spacing<east;i++){
  // Variable cell jitter and height produce contiguous but uneven crown cover.
  const x=west+(i+.18+.64*hash(i,j,1+seed))*spacing,z=north+(j+.18+.64*hash(i,j,2+seed))*spacing;
  if(!eligible(x,z)||occupied.near(x,z))continue;
  const y=height(x,z);if(!Number.isFinite(y))continue;
  const h=3.7+2.35*hash(i,j,3+seed),k=hash(i,j,4+seed);
  const kind=k<.54?'cedar-far':k<.90?'maple-far':'pine-far';
  candidates.push({x,z,y:y-.025,kind,sx:h*(.88+.20*hash(i,j,5+seed)),sy:h,sz:h*.92,angle:hash(i,j,6+seed)*6.283,tone:.84+.15*hash(i,j,7+seed),rank:hash(i,j,8+seed)});
 }
 // Select spatially throughout the region, never just the first grid rows.
 candidates.sort((a,b)=>a.rank-b.rank);
 const plants=[],selected=exclusionGrid(gap);
 for(const {rank,...p} of candidates){
  if(plants.length>=limit)break;
  if(selected.near(p.x,p.z))continue;
  plants.push(p);selected.add(p);
 }
 return plants;
}
export function mountDenseForest(scene,options,name){
 const atlas=scene.userData.regionalTreeAtlas;
 if(!atlas)return [];
 const plants=denseForestSites(options),grove=regionalWoodland(plants,atlas,name);
 if(grove)scene.add(grove);
 return plants;
}
export function forestUnderstorySites({bounds,spacing=.68,limit=WOODLAND_LIMITS.understory,eligible,height,seed=0}){
 const [west,east,north,south]=bounds,rows=[];
 for(let j=0;north+j*spacing<south;j++)for(let i=0;west+i*spacing<east;i++){
  const x=west+(i+.14+.72*hash(i,j,1+seed))*spacing,z=north+(j+.14+.72*hash(i,j,2+seed))*spacing;
  if(!eligible(x,z))continue;
  const y=height(x,z);if(!Number.isFinite(y))continue;
  // Lower-value open patches alternate with colonies, not lawn-wide scatter.
  const colony=.5+.5*Math.sin(x*1.13+Math.sin(z*.72)*2.1)*Math.cos(z*.94-x*.25);
  if(hash(i,j,3+seed)>.46+.49*colony)continue;
  const kind=hash(i,j,4+seed)<.70?'fern':hash(i,j,5+seed)<.62?'shrub':'sorrel';
  rows.push({kind,x,z,y:y-.016,h:.30+.38*hash(i,j,6+seed),seed:hash(i,j,7+seed)*6.28,rank:hash(i,j,8+seed)-colony*.32});
 }
 return rows.sort((a,b)=>a.rank-b.rank).slice(0,limit).map(({rank,...p})=>p);
}
export function mountForestUnderstory(scene,options,name){
 const atlas=scene.userData.regionalHerbAtlas;
 if(!atlas)return [];
 const rows=forestUnderstorySites(options);
 const patch=fitBankPlants(rows,atlas,options.limit??WOODLAND_LIMITS.understory);
 if(patch){patch.name=name;patch.userData.plantCount=rows.length;scene.add(patch);}
 return rows;
}
// A dense canopy painted onto distant topography. Its geometry, fog, and
// original color remain unchanged, including on texture-load failure.
export function canopyFinishMaterial(){
 const m=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),map=maps.canopymat?.tx;
 m.name='distant-forest-canopy';
 if(!map)return m;
 m.customProgramCacheKey=()=> 'distant-forest-canopy-v3';
 m.onBeforeCompile=s=>{
  s.uniforms.forestCanopy={value:map};
  s.vertexShader='varying vec3 vCanopyGround;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvCanopyGround=position;');
  s.fragmentShader='uniform sampler2D forestCanopy; varying vec3 vCanopyGround;\n'+s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
   vec3 q=vCanopyGround*.035;
   vec3 groundDx=dFdx(vCanopyGround),groundDy=dFdy(vCanopyGround);
   vec3 qdx=groundDx*.035,qdy=groundDy*.035;
   vec3 n=abs(normalize(cross(groundDx,groundDy)));
   vec3 w=pow(n,vec3(4.));
   w/=max(.0001,w.x+w.y+w.z);
   vec3 crown=vec3(0.);
   if(w.y>0.)crown=textureGrad(forestCanopy,q.xz,qdx.xz,qdy.xz).rgb*w.y;
   if(w.x>.003)crown+=textureGrad(forestCanopy,vec2(q.z,-q.y),vec2(qdx.z,-qdx.y),vec2(qdy.z,-qdy.y)).rgb*w.x;
   if(w.z>.003)crown+=textureGrad(forestCanopy,vec2(q.x,-q.y),vec2(qdx.x,-qdx.y),vec2(qdy.x,-qdy.y)).rgb*w.z;
   float detail=dot(crown,vec3(.29,.55,.16));
   diffuseColor.rgb*=clamp(.72+detail*1.68,.64,1.18);
   diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.92,1.02,.90),.35);`);
 };
 return m;
}
