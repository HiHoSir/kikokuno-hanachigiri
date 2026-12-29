// Optional deterministic GPU regression, not an FPS measurement.
// Run against a served checkout or dist-release/game/ (MAP_TEST_URL).
import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const engine=process.env.WALK_ENGINE??'chromium',driver=engine==='webkit'?webkit:chromium;
const base=process.env.MAP_TEST_URL??'http://127.0.0.1:8791/game/';
const launch={};
if(engine==='chromium'&&process.env.LOCAL_CHROMIUM==='1'){
 const {default:binary}=await import('@sparticuz/chromium');
 Object.assign(launch,{executablePath:await binary.executablePath(),args:binary.args});
}
const browser=await driver.launch(launch);
try{
 const page=await browser.newPage({viewport:{width:480,height:360}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 // Same origin as real assets, but no game loop/title/save/animation timing.
 const entry=new URL('__actor-shadow-projection-test.html',base).href;
 await page.route(entry,r=>r.fulfill({contentType:'text/html',body:'<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,"><body style="margin:0"></body>'}));
 await page.goto(entry);
 const result=await page.evaluate(async(base)=>{
  const load=path=>import(new URL(path,base).href);
  const [T,A,L,G,M,B,H]=await Promise.all([
   load('assets/three.mjs'),load('actor-directional-shadow.mjs'),load('local-directional-shadow.mjs'),
   load('sawane-ground-finish.mjs'),load('materials.mjs?v=naturalForest1'),
   load('natural-bedrock.mjs?v=cliffPass1'),load('hizuki-3d.mjs')
  ]);
  await Promise.all([M.loadMaterials(),B.loadNaturalBedrockTexture()]);
  const hero=await H.loadHizuki3D(false);hero.update('stand',0,.43,1,1000);
  const width=480,height=360,renderer=new T.WebGLRenderer({antialias:false,alpha:false,preserveDrawingBuffer:true});
  renderer.setSize(width,height,false);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;document.body.append(renderer.domElement);
  const world=new T.Scene();world.background=new T.Color(0x7cae9e);world.userData.actorEnvironment='field';world.add(new T.DirectionalLight(0xffffff,1.5));
  // Original field material including its painted ground shader, on a simple
  // fixed plane so shadows cannot be hidden by trees or moving geometry.
  const g=new T.PlaneGeometry(24,24,12,12);g.rotateX(-Math.PI/2);const count=g.attributes.position.count;
  const color=new Float32Array(count*3),soil=new Float32Array(count),forest=new Float32Array(count),rock=new Float32Array(count);
  for(let i=0;i<count;i++){color.set([.55,.42,.25],i*3);soil[i]=.65;forest[i]=.12;}
  g.setAttribute('color',new T.BufferAttribute(color,3));g.setAttribute('soilPaint',new T.BufferAttribute(soil,1));
  g.setAttribute('forestCover',new T.BufferAttribute(forest,1));g.setAttribute('bedrockPaint',new T.BufferAttribute(rock,1));
  const ground=new T.Mesh(g,G.groundFinishMaterial({forest:true,bedrock:true}));ground.userData.surface=true;world.add(ground);
  const staticRock=new T.Mesh(new T.BoxGeometry(.8,1.6,.8),new T.MeshBasicMaterial({color:0x888888}));
  staticRock.position.set(8,.8,8);staticRock.name='mainland-rock-stub';world.add(staticRock);
  hero.root.position.set(0,.026,0);world.add(hero.root);world.updateMatrixWorld(true);
  const meshes=[];hero.root.traverse(o=>{if(o.isMesh)meshes.push({o,parent:o.parent,geometry:o.geometry,material:o.material,castShadow:o.castShadow,
   pose:o.geometry.attributes.position.array.slice(),version:o.geometry.attributes.position.version,matrix:o.matrixWorld.clone()});});
  const profile=L.localShadowProfile('field'),trial=A.createActorDirectionalShadow(profile);
  trial.shader={vertex:A.actorShadowVertexGLSL,assign:A.actorShadowVertexAssignGLSL,fragment:A.actorShadowFragmentGLSL};
  const refresh=L.installLocalDirectionalShadows(world,'field',false,trial);
  let compiled;const before=ground.material.onBeforeCompile;
  ground.material.onBeforeCompile=function(s,r){before.call(this,s,r);compiled=s;};
  refresh({x:0,z:0});const submitted=trial.update(renderer,[hero.root],hero.root.position,1000);
  const rt=new T.WebGLRenderTarget(width,height),camera=new T.PerspectiveCamera(38,width/height,.1,80),views=[];
  const direction=new T.Vector3(...profile.direction),origin=new T.Vector3(0,1.2,0);
  const projected=origin.clone().addScaledVector(direction,-origin.y/direction.y);
  const u=origin.clone().applyMatrix4(trial.uniforms.actorCastMatrix.value),v=projected.clone().applyMatrix4(trial.uniforms.actorCastMatrix.value);
  const sameRay=Math.hypot(u.x-v.x,u.y-v.y)<1e-7&&v.z>u.z;
  const read=on=>{
   trial.uniforms.actorCastReady.value=Number(on);renderer.setRenderTarget(rt);renderer.render(world,camera);
   const rgba=new Uint8Array(width*height*4);renderer.readRenderTargetPixels(rt,0,0,width,height,rgba);return rgba;
  };
  for(const [name,eye,focus] of [['side',[5.1,5,3.4],[0,.3,-1.1]],['field-like',[-1,2.47,5],[.8,1.03,-3]]]){
   camera.position.set(...eye);camera.lookAt(...focus);camera.updateMatrixWorld(true);
   read(false);refresh({x:0,z:0});const off=read(false),on=read(true);
   let darker=0,lighter=0,max=0;
   for(let i=0;i<on.length;i+=4){
    const d=off[i]-on[i]+off[i+1]-on[i+1]+off[i+2]-on[i+2];
    if(d>6)darker++;else if(d< -6)lighter++;max=Math.max(max,d);
   }
   const ndc=projected.clone().project(camera),x=Math.floor((ndc.x*.5+.5)*width),y=Math.floor((ndc.y*.5+.5)*height),i=(y*width+x)*4,images=[];
   for(const flag of [false,true]){
    trial.uniforms.actorCastReady.value=Number(flag);renderer.setRenderTarget(null);renderer.render(world,camera);images.push(renderer.domElement.toDataURL('image/png'));
   }
   views.push({name,darker,lighter,max,sampleOff:[...off.slice(i,i+3)],sampleOn:[...on.slice(i,i+3)],images});
  }
  const unmoved=meshes.every(({o,parent,geometry,material,castShadow,pose,version,matrix})=>
   o.parent===parent&&o.geometry===geometry&&o.material===material&&o.castShadow===castShadow&&
   o.geometry.attributes.position.version===version&&o.geometry.attributes.position.array.every((x,i)=>x===pose[i])&&o.matrixWorld.equals(matrix));
  const integration=Boolean(compiled?.fragmentShader.includes('actorCastAmount()*actorCastStrength')&&compiled?.uniforms.actorCastDepth?.value===trial.uniforms.actorCastDepth.value);
  const info={...trial.info};trial.release();L.releaseLocalDirectionalShadow(world);rt.dispose();renderer.dispose();
  return {submitted,sameRay,unmoved,integration,info,views};
 },base);
 fs.mkdirSync('test-results',{recursive:true});
 for(const v of result.views){
  for(const [i,image] of v.images.entries())fs.writeFileSync('test-results/'+engine+'-actor-shadow-projection-'+v.name+'-'+(i?'on':'off')+'.png',Buffer.from(image.split(',')[1],'base64'));
  delete v.images;
 }
 assert.ok(result.submitted&&result.sameRay&&result.integration&&result.unmoved,'real pose projected through current field shader without changing the actor');
 const side=result.views.find(v=>v.name==='side'),sum=a=>a.reduce((n,x)=>n+x,0);
 assert.ok(side.darker>100&&side.lighter===0,'same exact side view must darken real ground pixels only');
 assert.ok(sum(side.sampleOn)<sum(side.sampleOff)*.85,'projected point visibly darkens');
 assert.deepEqual(errors,[]);
 console.log(engine,'actor projection pixel regression',JSON.stringify(result));
}finally{await browser.close();}
