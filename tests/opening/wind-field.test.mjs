import test from 'node:test';
import assert from 'node:assert/strict';
import {EAST_PORT_GATE} from '../../game/east-port-layout.mjs';
import * as W from '../../game/wind-field-model.mjs';
import {walkingRoutes,walkingTransition} from '../../game/map-transitions.mjs';
import {earthWalkable,EARTH_NEXT_GATE,EARTH_NEXT_RETURN} from '../../game/earth-journey.mjs';
import {overlandWalkable,geography} from '../../game/overland.mjs';
const lerp=(a,b,t)=>({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});
test('the approved new region road and bridge are genuinely passable from the existing exit',()=>{
 for(const road of W.WIND_ROADS){
  for(let i=1;i<road.length;i++){
   const a=road[i-1],b=road[i],n=Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.25);
   for(let j=0;j<=n;j++){const p=lerp(a,b,j/n);assert.ok(W.windWalkable(p.x,p.z,.16),JSON.stringify(p));}
  }
 }
 for(const road of W.WIND_ROADS){
  const p={...road[0]};
  for(let i=1;i<road.length;i++){const b=road[i],d=Math.hypot(b.x-p.x,b.z-p.z);const n=W.walkWind(p,(b.x-p.x)/d,(b.z-p.z)/d,d);assert.ok(n>d-.05,JSON.stringify(b));assert.ok(Math.hypot(p.x-b.x,p.z-b.z)<.05);}
 }
});
test('bridge is walkable deck only, not sea on either side',()=>{
 const {a,b,width,y}=W.WIND_BRIDGE,p=lerp(a,b,.5),d=Math.hypot(b.x-a.x,b.z-a.z),n=[-(b.z-a.z)/d,(b.x-a.x)/d];
 assert.ok(W.windWalkable(p.x,p.z));assert.equal(W.windFloor(p),y);
 for(const s of [-1,1])assert.equal(W.windWalkable(p.x+n[0]*(width+.6)*s,p.z+n[1]*(width+.6)*s),false);
});
test('the old gate is no longer a map transition and legacy intermediate exits remain valid',()=>{
 const open={lakeCrossed:true,earthResolved:true};
 for(const progress of [{},{lakeCrossed:true},open])assert.ok(!walkingRoutes('world',progress).some(r=>r.id==='earth-next'));
 assert.ok(!walkingRoutes('windfield',open).some(r=>r.id==='windfield-return'));
 const old=walkingRoutes('earthland',open);
 assert.ok(old.some(r=>r.id==='earthland-return'&&r.map==='world'));
 const forward=old.find(r=>r.id==='windfield-enter');
 assert.equal(forward.map,'world');
 assert.deepEqual(forward.position,W.toContinuousWorld(W.WIND_START));
});
test('the short joining street preserves the old terrain and has smooth continuous footings',()=>{
 const join=W.WIND_JOIN_ROAD;assert.ok(join?.length>=4);
 for(let x=147;x<=150;x+=.25){
  const z=165,t=W.windTerrain(x,z),o=geography(x-W.WEST_REGION_OFFSET.x,z-W.WEST_REGION_OFFSET.z,false,true);
  assert.equal(t.region,'preserved');assert.equal(t.y,o.y);assert.ok(W.windWalkable(x,z));
 }
 for(let i=1;i<join.length;i++){
  const a=join[i-1],b=join[i],n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)*4);
  for(let j=0;j<=n;j++){
   const p=lerp(a,b,j/n);assert.ok(W.windWalkable(p.x,p.z),JSON.stringify(p));
   if(j){const prev=lerp(a,b,(j-1)/n);assert.ok(Math.abs(W.windFloor(p)-W.windFloor(prev))<.24,JSON.stringify(p));}
  }
 }
});
import * as T from '../../game/assets/three.mjs';
import {buildWindField,buildEastPort} from '../../game/wind-field-scene.mjs';
import {windEncounterSite} from '../../game/wind-field.mjs';
test('new region renderer uses the same real bridge and pier deck dimensions and same terrain floor',()=>{
 const scene=new T.Scene(),stage=buildWindField(scene,true,null);
 const hero={...W.WIND_START},cam=new T.PerspectiveCamera(72,1,.09,160);cam.position.set(hero.x+5,14,hero.z+13);
 stage.update(0,false,cam,hero);
 assert.ok(scene.getObjectByName('wind-bridge-deck'));
 const deck=scene.getObjectByName('wind-bridge-deck');deck.geometry.computeBoundingBox();
 assert.ok(deck.geometry.boundingBox.max.x-deck.geometry.boundingBox.min.x>30);
 assert.equal(scene.getObjectByName('windfield-pier'),undefined);
 assert.ok(scene.getObjectByName('windfield-pier-landmark'));
 const port=new T.Scene(),portStage=buildEastPort(port,true);portStage.update(0,false,cam,EAST_PORT_GATE.inside);assert.equal(port.getObjectByName('windfield-pier'),undefined);
 assert.equal(stage.height(W.WIND_PIER.b.x-.4,W.WIND_PIER.b.z),W.WIND_PIER.y);
 let land=null;scene.traverse(o=>{if(o.isMesh&&o.geometry?.attributes.soilPaint)land=o;});
 assert.ok(land);const v=land.geometry.attributes.position;
 for(let i=0;i<v.count;i+=83){const x=v.getX(i),z=v.getZ(i);if(!W.windBridgeAt({x,z})&&!W.windPierAt({x,z}))assert.ok(Math.abs(v.getY(i)-W.windFloor({x,z}))<.002);}
});
test('new region encounter uses existing roster at safe footings, never on bridge or gate',()=>{
 const scene=new T.Scene(),stage=buildWindField(scene,true,null);
 const p={x:(W.WIND_BRIDGE.a.x+W.WIND_BRIDGE.b.x)/2,z:(W.WIND_BRIDGE.a.z+W.WIND_BRIDGE.b.z)/2};
 assert.equal(windEncounterSite(p,[0,-1],stage),null);
 assert.equal(windEncounterSite(W.WIND_START,[1,0],stage),null);
 assert.equal(windEncounterSite(W.WIND_JOIN_START,[1,0],stage),null);
 let event;
 for(const q of W.WIND_ROADS[0])for(const h of [[0,-1],[1,0],[0,1],[-1,0]])if(!event)event=windEncounterSite(q,h,{...stage,random:()=>.2});
 assert.ok(event);assert.ok(W.windWalkable(event.x,event.z));assert.equal(event.zone,'windfield');
});
import {loadSuspend,writeSuspend,loadRecord,writeRecord} from '../../game/suspend.mjs';
import {rubySegments} from '../../game/furigana.mjs';
import {WIND_INSPECT_PAGES,WIND_TEXT_RUBY} from '../../game/wind-field-text.mjs';
import {recordedAmbienceMix} from '../../game/ambience.mjs';
test('new field ordinary saves keep progress and reject inaccessible stage or open water',()=>{
 const map=new Map(),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
 const save={zone:'windfield',...EAST_PORT_GATE.back,face:[1,0],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:true,mizuchiSeen:true,mizuchiResolved:true,lakeCrossed:true,earthSeen:true,earthResolved:true,earthBell:true,earthBriefed:true,handled:['mizuchi-boss','earth-guardian'],heart:150,money:100};
 assert.ok(writeSuspend(storage,save));assert.deepEqual(loadSuspend(storage),save);assert.ok(writeRecord(storage,save));assert.deepEqual(loadRecord(storage),save);
 assert.equal(writeSuspend(storage,{...save,earthResolved:false}),false);
 assert.equal(writeSuspend(storage,{...save,x:250,z:145}),false);
 assert.deepEqual(loadSuspend(storage),save);
 const legacy={...save,zone:'earthland',...W.WIND_LOCAL_BACK};assert.ok(writeSuspend(storage,legacy));assert.deepEqual(loadSuspend(storage),legacy);
 const seam={...save,...W.WIND_JOIN_START};assert.ok(writeRecord(storage,seam));assert.deepEqual(loadRecord(storage),seam);
});
test('the wind region keeps all contextual ruby and uses recorded wind and water ambience',()=>{
 for(const phrase of [...Object.keys(WIND_TEXT_RUBY),...Object.values(WIND_INSPECT_PAGES).flat()]){
  const rows=rubySegments(phrase);assert.equal(rows.map(r=>r[0]).join(''),phrase);
  for(const [s,r] of rows)if(/\p{Script=Han}/u.test(s))assert.ok(r,phrase);
 }
 const deck={x:(W.WIND_BRIDGE.a.x+W.WIND_BRIDGE.b.x)/2,z:(W.WIND_BRIDGE.a.z+W.WIND_BRIDGE.b.z)/2};
 const mix=recordedAmbienceMix('windfield',deck,-.39);assert.ok(mix.surf.gain>.5&&mix.bridgeWind.gain>.5);
});
test('the direct region does not regenerate trees on the existing western terrain',()=>{
 for(let i=17;i<38;i++)for(let j=30;j<50;j++){
  const p=W.windTreeSite(i,j);if(p)assert.notEqual(W.windTerrain(p.x,p.z).region,'preserved');
 }
});
test('western scenery is reused by reference to its actual geometry, without moving the original',()=>{
 const old=new T.Scene(),treeGroup=new T.Group(),house=new T.Mesh(new T.BoxGeometry(),new T.MeshBasicMaterial());
 house.position.set(47,2,-4);old.add(house);treeGroup.name='overland-forest';old.add(treeGroup);
 const oldStage={neighborObjects:[house],isResolved:()=>true,height:()=>1,obstacles:{blocks:()=>false}};
 const scene=new T.Scene(),stage=buildWindField(scene,true,null,()=>({scene:old,stage:oldStage})),hero={...W.WIND_JOIN_START},cam=new T.PerspectiveCamera(72,1,.09,160);cam.position.set(hero.x+5,14,hero.z+13);
 stage.update(0,false,cam,hero);const group=scene.getObjectByName('preserved-western-neighborhood');assert.ok(group);
 const copy=group.children.find(o=>o.isMesh&&o.geometry===house.geometry);assert.ok(copy);assert.notEqual(copy,house);
 assert.equal(copy.position.x,house.position.x+W.WEST_REGION_OFFSET.x);assert.equal(copy.position.z,house.position.z+W.WEST_REGION_OFFSET.z);assert.equal(house.parent,old);
 stage.update(1,false,cam,W.WIND_VILLAGE);assert.equal(group.visible,false);
});
