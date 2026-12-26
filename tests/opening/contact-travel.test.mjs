import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../../game/earth-journey.mjs';
import * as W from '../../game/overland.mjs';
import {resolveValleyInteraction} from '../../game/valley-interaction.mjs';
import {VALLEY_EXIT} from '../../game/valley-trail.mjs';
import {fieldInteraction,FIELD_RETURN} from '../../game/northeast-field.mjs';
import {readFileSync} from 'node:fs';

test('ordinary paths cannot be activated by the investigate button',()=>{
 assert.equal(resolveValleyInteraction(VALLEY_EXIT,{story:true})?.id,undefined);
 assert.equal(fieldInteraction(FIELD_RETURN)?.id,undefined);
 const app=readFileSync(new URL('../../game/app.mjs',import.meta.url),'utf8');
 assert.doesNotMatch(app,/if\(s\?\.map\)\{travelOldRoad/);
 assert.doesNotMatch(app,/restoredPass\(zone,journeyTravel\(\),mizuchiResolved\)/);
});

test('earth village entry is a directional line across the approach, not a circle',()=>{
 // The two shoulder approaches cross the same boundary at opposite edges.
 assert.equal(typeof E.earthTravelOptions,'function');
 const route=E.earthTravelOptions('world',true,false).find(r=>r.id==='earth-enter');
 assert.ok(route.halfWidth>=1.0);
});

import {walkingRoutes,walkingTransition} from '../../game/map-transitions.mjs';
import {stepField} from '../../game/northeast-field.mjs';
import {stepLake} from '../../game/lakeside.mjs';
import {step} from '../../game/world.mjs';
import * as T from '../../game/assets/three.mjs';
import {buildOverland} from '../../game/overland-scene.mjs';
import {buildNorthEastField} from '../../game/northeast-field-scene.mjs';
import {buildLakeside} from '../../game/lakeside-scene.mjs';
import {buildEarthScene} from '../../game/earth-scene.mjs';
import {build} from '../../game/scene.mjs';
import {valleyAssetFor} from './valley-audit-assets.mjs';
import {decodeElder} from '../../game/valley-cast.mjs';
import {walkContinuous,walkBridgeVillage,walkWind} from '../../game/wind-field-model.mjs';
import {buildConnectedWind,buildBridgeVillage,buildWindField} from '../../game/wind-field-scene.mjs';
const progress={lakeCrossed:true,earthResolved:true,front:true,windStoryFlags:7};
const zones=['valley','field','world','lake','earth','clay','earthland','bridge-village','windfield'];
const point=(route,d,across)=>{
 const n=Math.hypot(...route.through),u=route.through[0]/n,v=route.through[1]/n,at=route.line??route.at;
 return {x:at.x+d*u+across*v,z:at.z+d*v-across*u};
};
test('every ordinary route crosses at the center and both ends, including diagonal motion, never by proximity alone',()=>{
 for(const zone of zones)for(const r of walkingRoutes(zone,progress)){
  for(const side of [-.92,0,.92]){
   const a=point(r,-.25,r.halfWidth*side),b=point(r,.18,r.halfWidth*side);
   assert.equal(walkingTransition(zone,a,b,progress)?.id,r.id,r.id+' '+side);
   assert.equal(walkingTransition(zone,b,a,progress),undefined,r.id+' reverse');
   assert.equal(walkingTransition(zone,a,a,progress),undefined,r.id+' stationary');
  }
  assert.equal(walkingTransition(zone,point(r,-.05,-r.halfWidth*.7),point(r,-.05,r.halfWidth*.7),progress),undefined,r.id+' parallel');
  assert.equal(walkingTransition(zone,point(r,-.4,r.halfWidth+.16),point(r,.4,r.halfWidth+.16),progress),undefined,r.id+' outside');
  assert.equal(walkingTransition(zone,point(r,-.3,-r.halfWidth*.9),point(r,.3,r.halfWidth*.9),progress)?.id,r.id,r.id+' diagonal');
  assert(!walkingTransition(r.map,r.position,r.position,progress),r.id+' landed');
 }
});
test('chapter gates cannot be crossed while locked',()=>{
 for(const r of E.earthTravelOptions('world',true,true)){
  assert(!walkingTransition('world',point(r,-.4,0),point(r,.4,0),{lakeCrossed:false,earthResolved:false,front:true}));
  if(['earth-next','earth-north-enter'].includes(r.id))assert(!walkingTransition('world',point(r,-.4,0),point(r,.4,0),{lakeCrossed:true,earthResolved:false,front:true}));
 }
});
test('actual terrain and scene obstacles allow walking through each entrance from center and both sides',()=>{
 for(const soft of [true,false]){
  const scene=new T.Scene();scene.userData.lakeFrontEntry=true;
  const worldScene=new T.Scene();
  const stages={world:buildConnectedWind(worldScene,soft,null,buildOverland(worldScene,soft,true,false,false,true)),'bridge-village':buildBridgeVillage(new T.Scene(),soft,null),windfield:buildWindField(new T.Scene(),soft,null),field:buildNorthEastField(new T.Scene(),soft,true),lake:buildLakeside(scene,soft,true,false)};
  const load=T.TextureLoader.prototype.load;
  T.TextureLoader.prototype.load=()=>new T.Texture();
  try{stages.valley=build(new T.Scene(),soft,true,Object.fromEntries(['farmer','host'].map(role=>[role,decodeElder(valleyAssetFor(role))])),true,true);}finally{T.TextureLoader.prototype.load=load;}
  for(const zone of ['earth','clay','earthland'])stages[zone]=buildEarthScene(new T.Scene(),zone,soft);
  for(const stage of Object.values(stages))stage.setResolved?.(true);
  for(const zone of Object.keys(stages))for(const r of walkingRoutes(zone,progress)){
   for(const side of [-.75,0,.75]){
    const p=point(r,-.55,r.halfWidth*side),from={...p};
    const n=Math.hypot(...r.through),u=r.through[0]/n,v=r.through[1]/n;
    const obstacles=stages[zone].obstacles;
    const length=.83;
    if(zone==='world')walkContinuous(p,u,v,length,obstacles,true,true);
    else if(zone==='bridge-village')walkBridgeVillage(p,u,v,length,obstacles,true);
    else if(zone==='windfield')walkWind(p,u,v,length,obstacles);
    else if(zone==='lake')stepLake(p,u,v,length,obstacles,true);
    else if(zone==='valley')step(p,u,v,length,'ink',obstacles,stages.valley.castPositions);
    else if(zone==='field')stepField(p,u,v,length,obstacles);
    else E.walkEarth(zone,p,u,v,length,obstacles,true);
    assert.equal(walkingTransition(zone,from,p,progress)?.id,r.id,JSON.stringify({soft,zone,id:r.id,side,from,p}));
   }
  }
 }
});

test('water mirror restoration never removes the foothills from ordinary walking routes',()=>{
 // The world and valley entrances are the same before and after the water
 // bond. The mirror itself is the only separately unlocked travel action.
 const expected={world:{'overland-return':'field'},valley:{'valley-exit':'field'},field:{'ridge-enter':'world','return-valley':'valley'}};
 for(const restored of [false,true])for(const [zone,exits] of Object.entries(expected)){
  for(const [id,map] of Object.entries(exits)){
   const r=walkingRoutes(zone,{...progress,mizuchiResolved:restored}).find(r=>r.id===id);
   assert.equal(walkingTransition(zone,point(r,-.3,0),point(r,.3,0),{...progress,mizuchiResolved:restored}).map,map);
  }
 }
 // The actual scene transition must consume the shared route, not redirect
 // it after the story flag becomes true.
 const app=readFileSync(new URL('../../game/app.mjs',import.meta.url),'utf8');
 assert.doesNotMatch(app,/restoredPass\(/,'water mirror restoration redirects a normal route');
});

