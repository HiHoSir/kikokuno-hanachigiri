import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../../game/assets/three.mjs';
import {WIND_DOSOJIN,WIND_DOSOJIN_MARKERS,WIND_STOP_SOLIDS} from '../../game/wind-road-stops.mjs';
import {windWalkable,windFloor,windTerrain,WIND_ROADS,WIND_STOPS,toContinuousWorld,restoreWindRoadPosition,walkWind} from '../../game/wind-field-model.mjs';
import {windAction,windMarkers,windEncounterSafe} from '../../game/wind-field.mjs';
import {WIND_INSPECT_PAGES} from '../../game/wind-field-text.mjs';
import {rubySegments,plainText} from '../../game/furigana.mjs';
import {mountRoadsideDosojin} from '../../game/roadside-dosojin.mjs';

test('two distinct guardians stand off existing paths and give readable, facing-sensitive route hints',()=>{
 assert.equal(WIND_DOSOJIN.length,2);
 assert.equal(new Set(WIND_DOSOJIN.map(s=>s.variant)).size,2);
 for(const site of WIND_DOSOJIN){
  const {approach:p,x,z,id}=site;
  assert.ok(windTerrain(x,z).road>=1.55);
  assert.ok(windTerrain(x,z).shore>1);
  assert.ok(windWalkable(p.x,p.z));
  assert.equal(windWalkable(x,z),false);
  if(site.sign)assert.equal(windWalkable(site.sign.x,site.sign.z),false);
  assert.ok(windMarkers(p).includes(id));
  const face=[x-p.x,z-p.z];assert.equal(windAction(p,face)?.id,id);
  assert.notEqual(windAction(p,face.map(a=>-a))?.id,id);
  assert.ok(WIND_DOSOJIN_MARKERS.some(m=>m.id===id));
  for(const page of WIND_INSPECT_PAGES[id]){
   assert.equal(plainText(rubySegments(page)),page);
   assert.ok(!rubySegments(page).some(([w,r])=>/\p{Script=Han}/u.test(w)&&!r),page);
  }
  const old=toContinuousWorld(site),saved=restoreWindRoadPosition(old);
  assert.ok(saved&&Math.hypot(saved.x-old.x,saved.z-old.z)<2);
 }
});
test('neither new guardian alters main-road/branch traversal or creates a new encounter-free zone',()=>{
 for(const route of [...WIND_ROADS.slice(0,2),...WIND_ROADS.slice(2,5),...WIND_STOPS.filter(s=>s.id==='sea-overlook').map(s=>s.path)]){
  const p={...route[0]};
  for(const q of route.slice(1)){const d=Math.hypot(q.x-p.x,q.z-p.z);if(d)assert.ok(walkWind(p,q.x-p.x,q.z-p.z,d)>d-.04,JSON.stringify({p,q}));}
 }
 assert.equal(windEncounterSafe(WIND_DOSOJIN[0].approach),false,'retired tea shelter no longer suppresses encounters');
 assert.equal(windEncounterSafe(WIND_DOSOJIN[1].approach),false,'ordinary path near the island statue remains encounter-enabled');
});
test('guardians build grounded low-draw meshes with real varied relief and translated scene anchors',()=>{
 const root=new T.Scene(),ox=-85,oz=-175;
 const statues=mountRoadsideDosojin(root,false,{ox,oz});
 const cam=new T.PerspectiveCamera(52,1,.1,150);cam.position.set(102,10,-31);
 for(const site of WIND_DOSOJIN){
  const p={x:site.x+ox,z:site.z+oz};
  statues.update(0,p,cam,(x,z)=>windFloor({x:x-ox,z:z-oz}));
  const o=root.getObjectByName(site.id);assert.ok(o);assert.ok(o.visible);
  assert.ok(Math.abs(o.position.y-windFloor(site))<.01);
  const relief=o.getObjectByName(site.id+'-relief');assert.ok(relief?.isMesh);
  assert.equal(relief.material.userData.rockPaint,true);
  assert.ok(relief.geometry.getAttribute('position').count>300);
  assert.equal(relief.material.userData.dosojinRelief,true);
  const uv=relief.geometry.getAttribute('dosojinReliefUV'),position=relief.geometry.getAttribute('position');
  assert.equal(uv.count,position.count,'texture follows the real carved face mesh');
  const left=site.variant==='standing',range=left?[.045,.187]:[.30,.47];
  let art=0,bare=0;
  for(let i=0;i<uv.count;i++){
   const u=uv.getX(i),v=uv.getY(i),blend=uv.getZ(i);
   if(blend>.1){art++;assert.ok(u>=range[0]&&u<=range[1]&&v>0&&v<1);}
   else if(!blend)bare++;
  }
  assert.ok(art>300&&bare>300,'only the stone front references the approved texture');
  const tex=readFileSync(new URL('../../game/assets/dosojin-relief.webp',import.meta.url));
  assert.equal(tex.subarray(0,4).toString(),'RIFF');assert.ok(tex.length<160*1024);
  let meshes=0;o.traverse(o=>{if(!o.isMesh)return;if(!o.name.includes('-foreground-'))meshes++;
   for(const name of ['position','color','uv']) assert.ok(o.geometry.attributes[name]?.array.every(Number.isFinite),o.name+' '+name);
  });
  assert.ok(meshes<=4,'do not add hundreds of independent relief meshes');
  assert.ok(WIND_STOP_SOLIDS.some(s=>s.id===site.id));
 }
});
