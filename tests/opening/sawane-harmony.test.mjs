import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Box3,Texture,Vector3} from '../../game/assets/three.mjs';
import {buildInkWoodland,woodlandNearHouse} from '../../game/ink-world.mjs';
import {meshGroundHeight,terrainGrid,seatedTerrain} from '../../game/foundation.mjs';
import {pathDistance,streamX,streamWidth} from '../../game/world.mjs';
import {fitSceneryRoot,embedDryStone,sceneryPoint,isDryWoodlandSite} from '../../game/sawane-harmony.mjs';
test('a bough across steep terrain is only accepted after clearing the whole crown footprint',()=>{
 const head={x:0,y:0,z:0,sx:4,sy:4,sz:4,angle:0};
 const leaves=[[.39,.17,.09],[-.38,.20,0],[.16,.73,-.15],[.11,.12,.28]];
 const hill=(x,z)=>Math.max(0,x*.97+z*.31);
 const fit=fitSceneryRoot(head,leaves,{ground:hill,accept:()=>true});
 assert.ok(fit&&fit.x<0);
 for(const p of leaves){const [x,y,z]=sceneryPoint(fit,p);assert.ok(y>hill(x,z));}
 assert.equal(fitSceneryRoot(head,leaves,{ground:hill,accept:()=>false}),null);
});
test('a dry hillside rock is sunk to its downhill foot, but a stream rock is left alone',()=>{
 const block={x:0,y:-.026,z:0,sx:.7,sz:.50,sy:.35,angle:0};
 const ground=(x,z)=>x*.40+z*.32;
 const dry=embedDryStone(block,ground),wet=embedDryStone(block,ground,true);
 assert.equal(wet,block);
 assert.ok(dry.y<block.y&&dry.y>-.32);
 assert.deepEqual([dry.x,dry.z,dry.sx,dry.sz],[block.x,block.z,block.sx,block.sz]);
});
test('harmony trees use dry ground, keep the path and eaves, and register matching trunks',()=>{
 const spec=[[-13.9,16.1,7.4,true],[-14.7,11,5.9,true],[-15.4,15.2,8.3,false],[-18.3,14.5,7.6,false],
 [-13.6,19,7.9,false],[-17.8,3,6.4,false],woodlandNearHouse,[16.9,-6.6,6.3,false],[18.9,-8.7,7.4,false],[19.75,-7,4.8,false]];
 const house=new Box3(new Vector3(3.60,0,-13.3),new Vector3(12.6,8,-7.8));
 const m=new Texture(), g=buildInkWoodland(spec,false,[house],false,null,false,m,m,m,true);
 const {trunks,natureCanopies,siteAudit}=g.userData;
 assert.ok(siteAudit.checked>5);
 for(const p of natureCanopies){
  assert.ok(Math.abs(p.y-meshGroundHeight(p.x,p.z,terrainGrid(false)))<.07);
  assert.ok(isDryWoodlandSite(p));
  assert.ok(trunks.some(c=>c.x===p.x&&c.z===p.z));
  if(p.x===woodlandNearHouse[0])assert.equal(p.z,woodlandNearHouse[1]);
  if(p.x===14.4)assert.equal(p.z,-4.65);
 }
 assert.ok(g.getObjectByName('sawane-upright-cedar'));
});
for(const [name,styled,farm] of [['layout',false,false],['unified art',true,false],['the final garden',true,true]])test(name+' keeps the house, mirror, sluice, trail and hillside exit reachable',async()=>{
 const T=await import('../../game/assets/three.mjs');
 const {build}=await import('../../game/scene.mjs');
 const {spawn,step,interact}=await import('../../game/world.mjs');
 const {resolveValleyInteraction}=await import('../../game/valley-interaction.mjs');
 const {sampleOpening}=await import('../../game/opening.mjs');
 const {valleyAssetFor}=await import('./valley-audit-assets.mjs');
 const {decodeElder}=await import('../../game/valley-cast.mjs');
 const load=T.TextureLoader.prototype.load;T.TextureLoader.prototype.load=()=>new T.Texture();
 try{
  const scene=new T.Scene(),tex=new Texture();
  Object.assign(scene.userData,{sawaneHarmony:true,sawanePainted:{trees:tex,herbs:tex},sawaneComposed:tex,sawaneUprightCedar:tex,sawaneStyle:styled?tex:null,sawaneGround:farm,sawaneFarm:farm,sawaneBunds:farm,sawaneGarden:farm});
  const elders=Object.fromEntries(['farmer','host'].map(r=>[r,decodeElder(valleyAssetFor(r))]));
  const stage=build(scene,false,true,elders,true,true);
  if(farm){assert.ok(scene.getObjectByName('sawane-rice-clumps')?.count>150);assert.ok(scene.getObjectByName('sawane-crop-daikon')?.count>5);assert.ok(scene.getObjectByName('sawane-water-striders'));}
  const visit=[{...spawn}],seen=new Set(),reached=new Set(),actions=new Set(),stride=.27;
  for(let i=0;i<visit.length;i++){
   const p=visit[i];const where=interact(p);if(where)reached.add(where.id);
   for(const state of ['unmet','asked','helped'])for(const tea of ['invited','heard']){
    const pick=resolveValleyInteraction(p,{cast:stage.castPositions,story:true,state,tea,garden:farm});if(pick)actions.add(pick.id);
   }
   if(Math.hypot(p.x-8,p.z+8.28)<.34)reached.add('porch');
   for(const [dx,dz] of [[1,0],[0,1],[-1,0],[0,-1]]){
    const k=Math.round((p.x+dx*stride-spawn.x)/stride)+','+Math.round((p.z+dz*stride-spawn.z)/stride);
    if(seen.has(k))continue;
    const q={...p};
    if(step(q,dx,dz,stride,'ink',stage.obstacles,stage.castPositions,farm)<stride-.015)continue;
    seen.add(k);visit.push(q);
   }
  }
  const expected=['farmer','help-gate','host','mirror','tea','trail-stone','valley-exit','water'];
  if(farm)expected.push('garden-crop');
  assert.deepEqual([...actions].sort(),expected.sort());
  assert.deepEqual([...reached].sort(),['house','mirror','porch','sluice']);
  const forests=scene.children.filter(m=>m.name==='ink-woodland');
  assert.ok(forests[0].userData.siteAudit.checked>20);
  if(styled){
   assert.ok(forests[0].userData.styledBackgroundTrees>45);
   for(const g of forests)assert.ok(g.children.every(m=>!m.name.endsWith('-leaves')));
  }
  const ray=new T.Raycaster();
  scene.updateMatrixWorld(true);
  for(const aspect of [.56,1.78])for(let t=.9;t<22;t+=.23){
   const s=sampleOpening(t,aspect);if(s.fade>.48)continue;
   const eye=new T.Vector3(...s.eye),dst=new T.Vector3(...s.focus);
   ray.set(eye,dst.clone().sub(eye).normalize());ray.far=Math.min(1.6,dst.distanceTo(eye));
   assert.equal(ray.intersectObjects(forests,true).length,0,`opening at ${aspect}/${t}`);
  }
 }finally{T.TextureLoader.prototype.load=load;}
});
