import {mountWindRoadStops} from './wind-road-stop-scene.mjs?v=windRoadStops1';
import {stopClearance} from './wind-road-stops.mjs?v=windRoadStops1';
import * as T from './assets/three.mjs';
import {makeExpeditionScene,makeWorldBoat} from './world-expedition-scene.mjs?v=windRoadStops1';
import {regionalWoodland} from './sawane-regional-tree.mjs?v=rockPaint1';
import {regionalGroundSample} from './sawane-regional-art.mjs?v=rockPaint1';
import {meshData,face,geometryFor,inkRockLibrary,placeLibrary} from './ink-props.mjs?v=rockPaint1';
import {celMaterial} from './toon.mjs';
import {WIND_MODEL,WEST_REGION_OFFSET,WIND_BRIDGE,WIND_PIER,WIND_LOOKOUT,WIND_ENTRY,WIND_DOCK,WIND_ROCK_SPACING,windRockSite,windTerrain,windFloor,windWalkable} from './wind-field-model.mjs?v=windRoadStops1';
const C=n=>new T.Color(n),quad=(g,a,b,c,d,k)=>{face(g,a,b,c,k);face(g,a,c,d,k);};
const hash=(i,j)=>{const n=Math.sin(i*97.13+j*67.79)*43758.5453;return n-Math.floor(n);};
const wood=celMaterial({vertexColors:true,side:T.DoubleSide});
const leaves=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
function box(g,x,y,z,w,h,d,col){
 const a=[x-w/2,y,z-d/2],b=[x+w/2,y,z-d/2],c=[x+w/2,y,z+d/2],e=[x-w/2,y,z+d/2],A=[a[0],y+h,a[2]],B=[b[0],y+h,b[2]],D=[c[0],y+h,c[2]],E=[e[0],y+h,e[2]];
 for(const [n,m,k,l,f] of [[A,E,D,B,1.07],[a,b,B,A,.77],[b,c,D,B,.90],[c,e,E,D,.97],[e,a,A,E,.85]])quad(g,n,m,k,l,C(col).multiplyScalar(f));
}
const mesh=(g,mat=wood)=>new T.Mesh(geometryFor(g),mat);
// Use the identical textured rock library as the existing field. Grass and
// dwarf shrubs are one small batch per real chunk, not per-object draws.
function decorateChunk(group,{x0,z0,x1,z1,soft}){
 const rocks=[],grass=meshData(),step=3.0;
 const owns=(x,z)=>x>=x0&&x<x1&&z>=z0&&z<z1;
 for(let i=Math.floor(x0/WIND_ROCK_SPACING);i<=Math.ceil(x1/WIND_ROCK_SPACING);i++)for(let j=Math.floor(z0/WIND_ROCK_SPACING);j<=Math.ceil(z1/WIND_ROCK_SPACING);j++){
  const q=windRockSite(i,j);if(q&&owns(q.x,q.z))rocks.push(q);
 }
 if(rocks.length)group.add(placeLibrary(inkRockLibrary(),rocks,soft,'wind-coastal-rocks'));
 for(let i=Math.floor(x0/step);i<=Math.ceil(x1/step);i++)for(let j=Math.floor(z0/step);j<=Math.ceil(z1/step);j++){
  const x=(i+.25+.5*hash(i,j))*step,z=(j+.25+.5*hash(j+55,i))*step;if(!owns(x,z))continue;
  const t=windTerrain(x,z);if(stopClearance({x,z})||!['corridor','wind'].includes(t.region)||t.kind!=='land'||t.shore<.65||t.road<1.65||hash(i+62,j)>.64)continue;
  // Windswept long coastal grass at varied heights, always rooted on the ground.
  for(let k=0;k<5;k++){
   const X=x+(hash(k,i+j)-.5)*.66,Z=z+(hash(j+k,i)-.5)*.66,h=.19+.26*hash(k,i*4+j),y=windFloor({x:X,z:Z})-.025;
   const angle=.3+hash(k+22,j)*1.6,ux=Math.cos(angle),uz=Math.sin(angle),w=.035+hash(j,k)*.02;
   const base=[X,y,Z],mid=[X+ux*h*.27,y+h*.51,Z+uz*h*.27],tip=[X+ux*h*.74,y+h*.93,Z+uz*h*.74],m=C([0x7c8952,0x899c61,0x9eaa71][k%3]);
   for(const s of [-1,1]){const edge=[mid[0]-uz*w*s,mid[1],mid[2]+ux*w*s];face(grass,base,edge,mid,m);face(grass,mid,edge,tip,m.clone().multiplyScalar(.86));}
  }
 }
 if(grass.p.length){const m=mesh(grass,leaves);m.name='wind-coastal-grass';group.add(m);}
}
function mountPier(scene,soft){
 const p=WIND_PIER,g=meshData(),z=p.a.z,len=p.b.x-p.a.x;
 const n=Math.ceil(len/.32);
 for(let j=0;j<n;j++)box(g,p.a.x+len*(j+.5)/n,p.y-.13,z,len/n-.012,.13,p.width*2,0xa17d53+(j%3)*0x030201);
 for(let j=0;j<4;j++)for(const s of [-1,1]){
  const x=p.a.x+j*len/3;box(g,x,-.65,z+s*(p.width-.13),.16,p.y+.65,.16,0x6f5039);
  if(j<3)box(g,x,p.y,z+s*(p.width-.13),.14,.45,.14,0x805d3f);
 }
 const pier=mesh(g);pier.name='windfield-pier';scene.add(pier);
 const boat=makeWorldBoat();boat.name='windfield-moored-boat';boat.rotation.y=.24;boat.scale.set(.72,.72,.72);
 boat.position.set(p.b.x+.46,.015,z+1.25);scene.add(boat);
 return pier;
}
function mountWindSigns(scene,soft){
 const poles=meshData(),flags=[],mat=new T.MeshLambertMaterial({side:T.DoubleSide,color:0xf2e4c4});
 // Bridge ends and the cape share the same wind direction. Cloth strips
 // move via six segments, and are stationary with reduced motion.
 const rows=[
  [WIND_BRIDGE.a.x-2.2,WIND_BRIDGE.a.z+1.8,0], [WIND_BRIDGE.b.x-2.2,WIND_BRIDGE.b.z-2.0,1],
  [WIND_LOOKOUT.x-.95,WIND_LOOKOUT.z+1.9,2], [WIND_ENTRY.x+1.2,WIND_ENTRY.z-2.2,3],
 ];
 for(const [x,z,k] of rows){
  const y=windFloor({x,z});box(poles,x,y-.10,z,.11,2.35,.11,0x765537);box(poles,x+.25,y+2.10,z,.58,.075,.075,0x7a634a);
  const geom=new T.PlaneGeometry(.86,.49,6,2),cloth=new T.Mesh(geom,mat.clone());cloth.material.color.setHex(k%2?0x476c85:0xe8d7a4);
  cloth.position.set(x+.50,y+1.82,z);cloth.name='wind-banner-'+k;scene.add(cloth);flags.push({cloth,k,base:geom.attributes.position.array.slice()});
 }
 const posts=mesh(poles);posts.name='wind-banner-poles';scene.add(posts);
 return time=>{for(const {cloth,k,base} of flags){const v=cloth.geometry.attributes.position;for(let i=0;i<v.count;i++){
  const j=i*3,x=base[j],y=base[j+1],w=(x+.43)/.86;v.setXYZ(i,x,y+.07*w*Math.sin(time*2.9+w*5+k),.14*w*Math.sin(time*3.3+w*7+k));}
  v.needsUpdate=true;if(!soft)cloth.geometry.computeVertexNormals();
 }};
}
// Draw actual existing landmarks and forest positions on the other side of
// the seam. The old field remains its own canonical scene. Meshes share
// its geometry/materials, not a newly invented substitute settlement.
function mountWesternNeighbor(scene,source,atlas,soft){
 const group=new T.Group();group.name='preserved-western-neighborhood';
 const {x:dx,z:dz}=WEST_REGION_OFFSET;
 for(const original of source.stage.neighborObjects??[]){
  const copy=original.clone(true);copy.position.x+=dx;copy.position.z+=dz;
  copy.traverse(o=>{o.castShadow=false;if(/foreground|fade-/i.test(o.name))o.visible=false;});
  group.add(copy);
 }
 const rows=[],seen=new Set();
 source.scene.traverse(o=>{
  for(const p of o.userData.natureCanopies??[]){
   if(p.x<8||p.x>65||p.z<-55||p.z>28)continue;
   const x=p.x+dx,z=p.z+dz,key=p.x+':'+p.z+':'+p.kind;
   if(seen.has(key)||windTerrain(x,z).region!=='preserved')continue;
   seen.add(key);rows.push({...p,x,z,y:windFloor({x,z})+p.y-source.stage.height(p.x,p.z)});
  }
 });
 const trees=regionalWoodland(rows,atlas,'preserved-western-forest',{height:(x,z)=>windFloor({x,z})});
 if(trees){trees.traverse(o=>{if(o.userData.canopyCameraFacing)o.userData.canopyCameraFacing.value=1;});group.add(trees);}
 else for(const name of ['overland-forest','overland-dense-forest']){const o=source.scene.getObjectByName(name);if(o){const copy=o.clone(true);copy.position.x+=dx;copy.position.z+=dz;group.add(copy);}}
 scene.add(group);return group;
}
export function buildWindField(scene,soft=false,atlas=null,getWesternSource=null){
 const model={...WIND_MODEL,groundPaint(t,x,z){
  if(t.region!=='preserved'||t.kind!=='land')return null;
  const q=regionalGroundSample('world',x-WEST_REGION_OFFSET.x,z-WEST_REGION_OFFSET.z);
  return {color:new T.Color(...q.rgb),soil:q.mix,cover:q.forest};
 }};
 const field=makeExpeditionScene(scene,{soft,stage:2,atlas,model,decorateChunk});
 mountPier(scene,soft);const wave=mountWindSigns(scene,soft),stops=mountWindRoadStops(scene,soft);
 let west=null,westGroup=null;
 const height=(x,z)=>windFloor({x,z}),obstacles={blocks(ox,oz,x,z,r=.16){
  if(!windWalkable(x,z,r))return true;
  if(west&&windTerrain(x,z).region==='preserved'){const d=WEST_REGION_OFFSET;return west.stage.obstacles.blocks(ox-d.x,oz-d.z,x-d.x,z-d.z,r);}
  return false;
 }};
 return {height,obstacles,spawnObstacles:obstacles,castPositions:[],residentPositions:stops.positions,windRoadReady:stops.readyCount,setHandled:stops.setHandled,windfield:true,isResolved:()=>true,
  update(t,_opened,cam,hero){
   const nearWest=hero.x<205&&hero.z>104;
   if(nearWest&&!westGroup&&getWesternSource){west=getWesternSource();if(west){if(!west.stage.isResolved())west.stage.setResolved(true);westGroup=mountWesternNeighbor(scene,west,atlas,soft);}}
   if(westGroup)westGroup.visible=nearWest;
   field.update(hero);field.occlusion({...hero,y:height(hero.x,hero.z)+.72},cam,scene.userData.foregroundTargets?.[1]);wave(t);stops.update(t,hero,cam,height);
  },
  chunkCount:field.chunkCount
 };
}

// Attach the wind geometry to the actual western Scene. All position-bearing
// meshes (including canopy shader anchors) use western world metres, not a
// translated second scene. The original sun, sky, fog and camera stay active.
import {toWindAtlas,toContinuousWorld,continuousWalkable} from './wind-field-model.mjs?v=windRoadStops1';
import {WORLD_EAST_LIMIT,SEA,overlandFloor,overlandGrid} from './overland.mjs?v=fieldFocus2';
export function buildConnectedWind(scene,soft,atlas,west){
 const ox=-WEST_REGION_OFFSET.x,oz=-WEST_REGION_OFFSET.z;
 const edge=WORLD_EAST_LIMIT;
 const loc=p=>toContinuousWorld(p),shift=p=>toWindAtlas(p);
 const point=(x,z)=>({x,z});
 const oldHeight=(x,z)=>overlandFloor(x,z,overlandGrid(soft),true);
 // Exact original profile at the join; the existing new-side road grading
 // is retained beyond its first metre.
 const sample=(x,z)=>{
  const p=shift(point(x,z)),t=windTerrain(p.x,p.z);
  if(x<=edge)return {...t,x,z,y:oldHeight(x,z)};
  return {...t,x,z};
 };
 const height=(x,z)=>{
  if(x<=edge)return west.height(x,z);
  const p=shift(point(x,z));
  if(x>=edge+1)return windFloor(p);
  // Wind grid has 1m vertices. Match the old renderer's actual edge rather
  // than resampling the western side onto the new grid.
  const f=x-edge;
  return oldHeight(edge,z)*(1-f)+windFloor(shift(point(edge+1,z)))*f;
 };
 const model={...WIND_MODEL,originX:ox,originZ:oz,treeGridX:ox,treeGridZ:oz,waterY:SEA,
  delta:(a,b)=>a-b, includeChunk:(i)=>ox+i*WIND_MODEL.GRID_CHUNK>=edge,
  terrain:sample,floor:p=>height(p.x,p.z),
  BRIDGE:{...WIND_BRIDGE,a:loc(WIND_BRIDGE.a),b:loc(WIND_BRIDGE.b)},
  STRUCTURES:WIND_MODEL.STRUCTURES.map(loc),LANDMARKS:WIND_MODEL.LANDMARKS.map(loc),
  treeSite:(i,j)=>{const p=WIND_MODEL.treeSite(i,j);return p&&loc(p);},
  groundPaint(t,x,z){
   if(t.region!=='preserved'||t.kind!=='land')return null;
   const q=regionalGroundSample('world',x,z);
   return {color:new T.Color(...q.rgb),soil:q.mix,cover:q.forest};
  }
 };
 const props=new T.Group();props.name='wind-field-props';props.position.set(ox,0,oz);
 scene.add(props);mountPier(props,soft);const wave=mountWindSigns(props,soft),stops=mountWindRoadStops(scene,soft,{ox,oz});
 const field=makeExpeditionScene(scene,{soft,stage:2,atlas,model,embedded:true,decorateChunk(group,bounds){
  const q=new T.Group();q.position.set(ox,0,oz);group.add(q);
  decorateChunk(q,{x0:bounds.x0-ox,x1:bounds.x1-ox,z0:bounds.z0-oz,z1:bounds.z1-oz,soft});
 }});
 const old=west.obstacles,oldSpawn=west.spawnObstacles;
 function blocks(ox,oz,x,z,r=.16){
  if(x<edge)return old.blocks(ox,oz,x,z,r);
  return !continuousWalkable(x,z,r,true,true)||old.blocks(ox,oz,x,z,r);
 }
 return {...west,height,residentPositions:stops.positions,windRoadReady:stops.readyCount,setHandled(ids){west.setHandled?.(ids);stops.setHandled(ids);},obstacles:{blocks},spawnObstacles:{blocks(ox,oz,x,z,r=.16){
  return x<edge?oldSpawn.blocks(ox,oz,x,z,r):blocks(ox,oz,x,z,r);
 }},connectedWind:true,chunkCount:field.chunkCount,
 update(t,opened,cam,hero,...args){
  west.update(t,opened,cam,hero,...args);
  field.update(hero);
  field.occlusion({...hero,y:height(hero.x,hero.z)+.72},cam,scene.userData.foregroundTargets?.[1]);
  wave(t);stops.update(t,hero,cam,height);
 }
 };
}
