import test from 'node:test';
import assert from 'node:assert/strict';
import {denseForestSites} from '../../game/natural-forest.mjs';
import {groundFinishMaterial} from '../../game/sawane-ground-finish.mjs';
import {canopyFinishMaterial} from '../../game/natural-forest.mjs';
import {maps} from '../../game/materials.mjs?v=naturalForest1';
import * as T from '../../game/assets/three.mjs';

const source=(material)=>{
 const shader={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#include <color_fragment>'};
 material.onBeforeCompile(shader);return shader.fragmentShader;
};
test('terrain reads with zero contribution are gated with explicit mip gradients',()=>{
 for(const k of ['grassmat','pathmat','forestmat','canopymat'])maps[k]={tx:new T.Texture()};
 const ground=source(groundFinishMaterial({forest:true}));
 assert.match(ground,/if\(soilWeight<1\.\)/);
 assert.match(ground,/if\(soilWeight>0\.\)/);
 assert.match(ground,/if\(forestWeight>0\.\)/);
 assert.match(ground,/textureGrad\(valleyGrass/);
 assert.match(ground,/textureGrad\(valleyDirt/);
 assert.match(ground,/textureGrad\(forestFloor/);
 assert.doesNotMatch(ground,/texture2D\(/);
 const canopy=source(canopyFinishMaterial());
 assert.match(canopy,/textureGrad\(forestCanopy/);
 assert.doesNotMatch(canopy,/texture2D\(/);
});
const hash=(i,j,k=0)=>{const n=Math.sin(i*97.31+j*69.57+k*28.91)*43758.5453;return n-Math.floor(n);};
function original({bounds,spacing,limit,eligible,height,existing,seed}){
 const [west,east,north,south]=bounds,candidates=[],gap=spacing*.60;
 for(let j=0;north+j*spacing<south;j++)for(let i=0;west+i*spacing<east;i++){
  const x=west+(i+.18+.64*hash(i,j,1+seed))*spacing,z=north+(j+.18+.64*hash(i,j,2+seed))*spacing;
  if(!eligible(x,z)||existing.some(p=>Math.hypot(x-p.x,z-p.z)<gap))continue;
  const y=height(x,z);if(!Number.isFinite(y))continue;
  const h=3.7+2.35*hash(i,j,3+seed),k=hash(i,j,4+seed);
  candidates.push({x,z,y:y-.025,kind:k<.54?'cedar-far':k<.90?'maple-far':'pine-far',sx:h*(.88+.20*hash(i,j,5+seed)),sy:h,sz:h*.92,angle:hash(i,j,6+seed)*6.283,tone:.84+.15*hash(i,j,7+seed),rank:hash(i,j,8+seed)});
 }
 const plants=[];
 for(const {rank,...p} of candidates.sort((a,b)=>a.rank-b.rank)){
  if(plants.length>=limit)break;
  if(plants.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<gap))continue;
  plants.push(p);
 }
 return plants;
}
test('indexed forest sites preserve every approved placement, including negative coordinates',()=>{
 for(const spacing of [.43,1.6,3.1])for(const seed of [0,15,79]){
  const o={bounds:[-9,13,-11,16],spacing,limit:190,eligible:(x,z)=>Math.sin(x)*Math.cos(z)>.1,height:(x,z)=>x+z,existing:[{x:-1,z:0},{x:3,z:-4},{x:0,z:0}],seed};
  assert.deepEqual(denseForestSites(o),original(o));
 }
});
test('index eliminates distant-tree comparisons without reducing density',()=>{
 let reads=0;
 const existing=Array.from({length:450},(_,i)=>({get x(){reads++;return i%25*3-40;},z:Math.floor(i/25)*3-28}));
 const o={bounds:[-40,40,-28,28],spacing:1.6,limit:380,eligible:()=>true,height:()=>1,existing,seed:42};
 const expected=original(o),linear=reads;reads=0;
 const actual=denseForestSites(o),indexed=reads;
 assert.deepEqual(actual,expected);
 assert.ok(indexed<linear*.05,`linear=${linear}, indexed=${indexed}`);
 console.log({linear,indexed,plants:actual.length});
});
test('regional dirt and grass use side projections on the steep bank, not a collapsed X/Z projection',()=>{
 for(const k of ['grassmat','pathmat','forestmat'])maps[k]={tx:new T.Texture()};
 const regional=source(groundFinishMaterial({forest:true,bedrock:true}));
 assert.match(regional,/soilProjectionWeights/);
 assert.match(regional,/textureGrad\(valleyGrass,vec2\(-soilP\.z,soilP\.y\)/);
 assert.match(regional,/textureGrad\(valleyGrass,vec2\(soilP\.x,soilP\.y\)/);
 assert.match(regional,/textureGrad\(valleyDirt,vec2\(-soilP\.z,soilP\.y\)/);
 assert.match(regional,/textureGrad\(valleyDirt,vec2\(soilP\.x,soilP\.y\)/);
 assert.doesNotMatch(source(groundFinishMaterial({forest:true})),/soilProjectionWeights/);
});
