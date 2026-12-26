import test from 'node:test';
import assert from 'node:assert/strict';
import {createValleyFinish,createFringeFinish,paintPatch} from '../../game/sawane-ground-finish.mjs';

const surface=(x,z)=>({type:x<1?'path':x>5?'hillside':'grass',y:.08*x+.11*z+Math.max(0,x-5)**2*.035,rise:Math.max(0,x-5)});
const pathDistance=(x,z)=>Math.abs(x);
const get=()=>createValleyFinish({terrain:surface,pathDistance,shore:()=>100,rootShade:()=>1});
test('ground colors are shared by adjacent terrain triangles and keep road distinct from grass',()=>{
 const f=get(),a=f(.42,2.1),b=f(.42,2.1);
 assert.deepEqual(a,b);
 assert.ok(a.mix>.91);
 assert.ok(f(2.4,2.1).mix<.09);
 const l=f(.98,1.3),r=f(1.02,1.3);
 assert.ok(Math.max(...l.rgb.map((v,i)=>Math.abs(v-r.rgb[i])))<.09);
 // No dependence on triangle winding, random state, or caller.
 assert.deepEqual(f(5.01,-3.99),get()(5.01,-3.99));
});
test('continuous colors do not move the actual ground triangles',()=>{
 const p=[],colors=[],mix=[],tri=[[0,1.12,2],[.2,1.13,2],[0,1.12,2.2]],f=get();
 paintPatch({p,c:colors,mix},tri,f);
 assert.deepEqual(p,tri.flat());
 assert.equal(colors.length,p.length);
 assert.equal(mix.length,3);
 assert.ok(colors.every(Number.isFinite));
 const g=createFringeFinish((x,z)=>3+.12*x-.33*z,(x,z)=>Math.max(0,x+z));
 assert.ok(g(8,3).rgb.every(Number.isFinite));
 assert.ok(Math.abs(g(8,2.98).mix-g(8,3.02).mix)<.05);
});
test('the live valley keeps its positions and water, but gives the soil continuous tone samples',async()=>{
 const T=await import('../../game/assets/three.mjs');
 const {build}=await import('../../game/scene.mjs');
 const {decodeElder}=await import('../../game/valley-cast.mjs');
 const {valleyAssetFor}=await import('./valley-audit-assets.mjs');
 const {createHash}=await import('node:crypto');
 const digest=a=>createHash('sha256').update(new Uint8Array(a.buffer,a.byteOffset,a.byteLength)).digest('hex');
 const texture=new T.Texture(),load=T.TextureLoader.prototype.load;
 T.TextureLoader.prototype.load=()=>texture;
 try{
  const elders=Object.fromEntries(['farmer','host'].map(r=>[r,decodeElder(valleyAssetFor(r))]));
  function frame(sawaneGround){
   const s=new T.Scene();
   Object.assign(s.userData,{sawanePainted:{trees:texture,herbs:texture},sawaneComposed:texture,sawaneUprightCedar:texture,sawaneHarmony:true,sawaneStyle:texture,sawaneGround});
   const stage=build(s,false,true,elders,true,true);
   const land=s.children.filter(m=>m.userData.surface);
   return {land,stage,water:s.children.filter(m=>m.userData.water),tree:s.getObjectByName('sawane-shaped-trees')};
  }
  const base=frame(false),finish=frame(true);
  assert.equal(base.stage.obstacles.size,finish.stage.obstacles.size);
  const ground=s=>s.land.map(m=>digest(m.geometry.attributes.position.array));
  const water=s=>s.water.map(m=>digest(m.geometry.attributes.position.array));
  assert.deepEqual(ground(base),ground(finish));
  assert.deepEqual(water(base),water(finish));
  const paddy=finish.water.find(m=>m.name==='sawane-paddy-water');
  assert(paddy?.material.transparent&&paddy.material.depthWrite===false);
  assert.equal(paddy.geometry.attributes.waterDepth.count,paddy.geometry.attributes.position.count);
  assert.match(paddy.material.fragmentShader,/outdoorWaterAlpha\(vWaterDepth/);
  assert.match(paddy.material.fragmentShader,/vec4\(0\.360,0\.600,0\.450,0\.720\)/);
  assert.deepEqual(base.tree.geometry.attributes.position.array,finish.tree.geometry.attributes.position.array);
  assert.ok(finish.land.every(m=>m.geometry.attributes.soilPaint.count===m.geometry.attributes.position.count));
  assert.ok(finish.land.every(m=>m.material.name==='sawane-continuous-ground'));
  assert.notDeepEqual(base.land.map(m=>digest(m.geometry.attributes.color.array)),finish.land.map(m=>digest(m.geometry.attributes.color.array)));
 }finally{T.TextureLoader.prototype.load=load;}
});

test('clear rice paddies reveal wet earthy soil rather than grassy terrain under water',()=>{
 const t=(x,z)=>({type:x<0?'paddy':'grass',y:x<0?.2:.35,wet:x<0?.345:undefined,rise:0});
 const finish=createValleyFinish({terrain:t,pathDistance:()=>100,shore:()=>100,rootShade:()=>1});
 const bed=finish(-4,4),grass=finish(4,4);
 assert(bed.mix>.72,'flooded paddy uses soil texture, not the grass pattern');
 assert(bed.rgb[0]>bed.rgb[1]&&bed.rgb[1]>bed.rgb[2],'bed is warm wet soil');
 assert(grass.mix<.08,'dry green hillside unchanged');
 assert(grass.rgb[1]>grass.rgb[0]);
});
