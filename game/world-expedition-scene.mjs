import {mountSettlementDaylight} from './local-settlement-light.mjs?v=settlementPolish1';
import {fieldHamletHouse} from './field-settlement-art.mjs?v=settlementArea1';
import {marineCoastPaint} from './marine-coast.mjs?v=regionalRock1';
import {VESSELS} from './sea-vessel-stage.mjs?v=coastalBoat1';
export {createCoastalWind} from './coastal-wind.mjs?v=windWeather1';
import * as T from './assets/three.mjs';
import {createForegroundClearance} from './foreground-clearance.mjs?v=fieldAudit1';
import {meshData,face,geometryFor,appendWeatheredStone} from './ink-props.mjs?v=rockPaint1';
import {lakeCarpentry} from './architecture.mjs?v=localFences1';
import {celMaterial} from './toon.mjs';
import {groundFinishMaterial} from './sawane-ground-finish.mjs?v=fieldAudit1';
import {forestBambooPartition} from './forest-field-ecology.mjs?v=faunaArt1';
import {mountUnderstorySprites} from './forest-understory.mjs?v=fieldAudit1';
import {regionalWoodland} from './sawane-regional-tree.mjs?v=fieldAudit1';
import {createSeaWater} from './sawane-water-surface.mjs?v=fieldAudit1';
import {connectedSeaPaint} from './sawane-regional-water.mjs?v=fieldAudit1';
import {shoreImpactSites,makeCoastalImpact} from './water-edge.mjs?v=waterPresence2';
import {mountDaylightSky,bindDaylightWater} from './daylight-sky.mjs?v=waterSky1';
import * as defaultModel from './world-expedition-model.mjs?v=worldAtlasMain1';
const C=n=>new T.Color(n),cl=(n,a=0,b=1)=>Math.max(a,Math.min(b,n)),mix=(a,b,t)=>a+(b-a)*t;
const lerp=(a,b,t)=>a.clone().lerp(b,cl(t));
const grass=C(0x879954),warm=C(0xb0b774),forest=C(0x536e43),stone=C(0x8b8b7b),sand=C(0xc9b17d),dirt=C(0xc3a16c),snow=C(0xe5ece8),ice=C(0x92c0d3),red=C(0xb17a54),dark=C(0x4e5157),seaDeep=C(0x287ba8),seaShallow=C(0x61b5af);
const hash=(x,z)=>{const n=Math.sin(x*97.13+z*67.79)*43758.5453;return n-Math.floor(n);};
const quad=(g,a,b,c,d,color)=>{face(g,a,b,c,color);face(g,a,c,d,color);};
const woodMat=celMaterial({vertexColors:true,side:T.DoubleSide});
function cube(g,x,y,z,w,h,d,color){
 const a=[x-w/2,y,z-d/2],b=[x+w/2,y,z-d/2],c=[x+w/2,y,z+d/2],e=[x-w/2,y,z+d/2],A=[a[0],y+h,a[2]],B=[b[0],y+h,b[2]],D=[c[0],y+h,c[2]],E=[e[0],y+h,e[2]];
 for(const [n,m,k,l,f] of [[A,E,D,B,1.1],[a,b,B,A,.77],[b,c,D,B,.90],[c,e,E,D,.97],[e,a,A,E,.85]])quad(g,n,m,k,l,C(color).multiplyScalar(f));
}
function mesh(g,mat=woodMat){return new T.Mesh(geometryFor(g),mat);}
function arch(g,x,y,z,w=3,h=2.8){
 for(const side of [-1,1]){cube(g,x+side*w*.34,y,z,.25,h-.2,.27,0xb25839);cube(g,x+side*w*.34,y,z,.36,.17,.36,0x624b43);}
 cube(g,x,y+h-.47,z,w,.15,.28,0x9d4a35);cube(g,x,y+h-.16,z,w+.48,.20,.37,0xbf6950);cube(g,x,y+h+.04,z,w+.65,.12,.48,0x463d38);
}
function miniHouse(g,x,y,z,w,d,h,id='fisher'){
 // Approved common lake exterior carpentry at native proportions. Field
 // houses are small settlements, not oversized place-selection icons.
 lakeCarpentry(g,{x,y,z,w,d,h,id,detailed:false,exterior:true});
}
function groundColor(t,dx,dz){
 const wig=.5+.30*Math.sin(t.x*.10+t.z*.20)+.20*Math.cos(t.z*.31-t.x*.21),path=1-cl((t.road-.75)/1.8);
 if(t.kind==='ice')return {color:ice.clone().multiplyScalar(.95+.09*wig),soil:0,cover:0};
 if(t.kind==='sea'||t.kind==='lake'||t.kind==='river')return {color:sand.clone().multiplyScalar(.62+.22*wig),soil:1,cover:0};
 let color=lerp(grass,warm,wig*.65);
 color.lerp(forest,t.forest*.58);color.lerp(stone,cl((Math.hypot(dx,dz)-.15)*.32+(t.y-5)*.033));
 if(t.region==='east')color.lerp(red,(t.dry??0)*.67).lerp(snow,t.snow??0);
 if(t.region==='fire'||t.region==='center')color.lerp(dark,cl(.55+(t.y-1)*.08));
 if(t.region==='home')color.lerp(C(0x9db680),.27);
 color.lerp(sand,1-cl(t.shore/2.4));color.lerp(dirt,path*.84);
 if(t.crack>.05||t.ravine>.2)color.lerp(dark,Math.max(t.crack,t.ravine*.68));
 color.multiplyScalar(.96+.13*Math.tanh(dx*.46-dz*.66)+.06*(wig-.5));
 return {color,soil:Math.max(path,1-cl(t.shore/2.8),t.dry??0,t.crack),cover:t.forest*.72};
}
export function makeExpeditionScene(scene,{soft=false,stage=0,atlas,model=defaultModel,decorateChunk,embedded=false,wind=null}={}){
 const {WORLD_WIDTH,WORLD_HEIGHT,UNIT,GRID_CHUNK,GRID_SEGMENTS,terrain,floor,delta,artPoint,BRIDGE,LAKES,RIVERS,STORM,STRUCTURES,TREE_SPACING,treeSite,LANDMARKS}=model;
 const regional=Boolean(model.regionDecor),drawRadius=regional?86:109;
 const originX=model.originX??0,originZ=model.originZ??0,waterY=model.waterY??0,treeX=model.treeGridX??0,treeZ=model.treeGridZ??0;
 if(!embedded){scene.background=C(0xa5cbd1);scene.fog=new T.Fog(C(0xb3d2d5),55,regional?106:132);
 if(model.localSettlement)mountSettlementDaylight(scene);else{scene.add(new T.HemisphereLight(0xfff5df,0x71837b,1.65));const sun=new T.DirectionalLight(0xfff1cc,2.0);sun.position.set(-22,28,14);scene.add(sun);}
 mountDaylightSky(scene,soft);scene.userData.actorEnvironment='world';}
 const landMaterial=soft?new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}):groundFinishMaterial({forest:true,bedrock:Boolean(model.bedrockPaint)});
 const waterMaterial=soft?new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}):createSeaWater({windShore:Boolean(wind),windTransition:model.oceanWindTransition??[0,0],smallBoatRange:Boolean(model.connectedOcean)});
 if(wind&&!soft)waterMaterial.uniforms.shoreClock=wind.time;
 // Single shared flat distant water using the same shader, below the
 // nearer coastline-tinted geometry. No mirrored scene rendering.
 const seaBase=new T.PlaneGeometry(model.bedrockPaint?450:290,model.bedrockPaint?450:290);seaBase.rotateX(-Math.PI/2);
 const deepColor=model.connectedOcean?connectedSeaPaint(0,0,waterY,waterY-20,soft):seaDeep;
 seaBase.setAttribute('color',new T.Float32BufferAttribute(Array.from({length:seaBase.attributes.position.count},()=>[deepColor.r,deepColor.g,deepColor.b]).flat(),3));
 const farSea=new T.Mesh(seaBase,waterMaterial);farSea.position.y=waterY-.055;farSea.name='world-deep-sea';farSea.renderOrder=8;scene.add(farSea);bindDaylightWater(scene);
 const chunks=new Map();let repairProgress=0;const step=GRID_CHUNK,N=GRID_SEGMENTS,cols=Math.ceil(WORLD_WIDTH/step),rows=Math.ceil(WORLD_HEIGHT/step);
 const lakes=[];
 for(const l of LAKES.filter(l=>l.kind==='lake')){
  const g=new T.CircleGeometry(1,64);g.rotateX(-Math.PI/2);g.scale(l.rx*UNIT,1,l.rz*UNIT);const color=[];
  for(let i=0;i<g.attributes.position.count;i++){const f=i===0?0:1;const c=lerp(C(0x438f9e),C(0x81c2b6),f*.88);color.push(c.r,c.g,c.b);}
  g.setAttribute('color',new T.Float32BufferAttribute(color,3));g.setAttribute('shoreInfo',new T.Float32BufferAttribute(Array.from({length:g.attributes.position.count},()=>[0,2,1]).flat(),3));const w=new T.Mesh(g,waterMaterial);w.renderOrder=2;w.position.set(l.x*UNIT,l.level,l.z*UNIT);scene.add(w);lakes.push({obj:w,x:w.position.x,z:w.position.z});
 }
 // Rivers share the ordinary water shader; the same route/height is used by
 // the terrain sampler and walking/ford checks. No extra reflection draws.
 const rivers=[];
 for(const r of RIVERS){
  const positions=[],colors=[],index=[];
  for(let i=0;i<r.points.length;i++){
   const q=r.points[i],a=r.points[Math.max(0,i-1)],b=r.points[Math.min(r.points.length-1,i+1)],dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz)||1;
   const c=C(0x73b8b7);
   for(const sign of [-1,1]){positions.push(q.x+sign*dz/L*r.width,q.y+.035,q.z-sign*dx/L*r.width);colors.push(c.r,c.g,c.b);}
   if(i){let k=i*2;index.push(k-2,k,k-1,k,k+1,k-1);}
  }
  const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(positions,3));geom.setAttribute('color',new T.Float32BufferAttribute(colors,3));geom.setAttribute('shoreInfo',new T.Float32BufferAttribute(Array.from({length:positions.length/3},()=>[0,2,1]).flat(),3));geom.setIndex(index);geom.computeBoundingSphere();
  const o=new T.Mesh(geom,waterMaterial);o.renderOrder=2;o.name='world-stream-'+r.id;scene.add(o);const mid=r.points[Math.floor(r.points.length/2)];rivers.push({o,x:mid.x,z:mid.z});
 }
 const bridge=new T.Group();bridge.name='wind-bridge';scene.add(bridge);
 const b=meshData(),a=BRIDGE.a,end=BRIDGE.b,len=Math.hypot(end.x-a.x,end.z-a.z)+2*(BRIDGE.extend??0);
 const railParts=[];
 if(!model.localSettlement){
 const local=meshData();for(let i=0;i<Math.ceil(len/.48);i++){const ds=len/Math.ceil(len/.48),x=-len/2+ds*(i+.5);cube(local,x,-.12,0,ds-.018,.13,2.95,0xa27a50+(i%3)*0x030201);}
 for(let x=-len/2+.4;x<len/2;x+=3){for(const z of [-1.30,1.30])cube(local,x,-2,z,.18,2.9,.18,0x715039);}
 if(BRIDGE.decorate){
  // The real rail remains on both sides. Divide into physical post spans
  // for the same object-level fade already used on houses; deck and collision
  // stay exactly as before. Never cut the player's silhouette into the rail.
  const count=Math.ceil(len/6.4),span=len/count;
  const angle=-Math.atan2(end.z-a.z,end.x-a.x);
  for(const side of [-1,1]){
   cube(local,0,-.23,side*1.13,len,.16,.14,0x664b3b);
   for(let i=0;i<count;i++){
    const g=meshData(),lo=-len/2+i*span,hi=lo+span,mid=(lo+hi)/2;
    cube(g,mid,.60,side*1.36,span,.09,.10,0x89603e);
    cube(g,mid,.42,side*1.37,span,.075,.07,0xb5a37d);
    for(let x=-len/2+.3;x<len/2;x+=1.6)if(x>=lo&&x<hi){
     cube(g,x,-.08,side*1.37,.15,.87,.18,0x73523a);cube(g,x,.77,side*1.37,.22,.09,.22,0x8d7351);
    }
    const rail=mesh(g);rail.name='wind-bridge-rail-'+side+'-'+i;rail.rotation.y=angle;bridge.add(rail);railParts.push(rail);
   }
  }
 }else for(const z of [-1.36,1.36])cube(local,0,.60,z,len,.09,.10,0x89603e);
 const bridgeDeck=mesh(local);bridgeDeck.name='wind-bridge-deck';bridgeDeck.rotation.y=-Math.atan2(end.z-a.z,end.x-a.x);bridge.add(bridgeDeck);
 }
 bridge.position.set((a.x+end.x)/2,BRIDGE.y,(a.z+end.z)/2);bridge.visible=!model.localSettlement&&stage>=2;
 bridge.updateMatrixWorld(true);
 const railClearance=railParts.length?createForegroundClearance(railParts,{soft,samples:[.06,.12,.23,.40,.58,.78,1.33]}):null;
 let railWasNear=false;
 // Broken bridge state has short timber approaches, not an invisible blocker.
 const broken=new T.Group();scene.add(broken);
 if(!model.localSettlement)for(const p of [a,end]){const g=meshData();cube(g,0,-.1,0,2.1,.18,2.8,0x885f3c);const o=mesh(g);o.position.set(p.x,BRIDGE.y,p.z);o.rotation.y=-Math.atan2(end.z-a.z,end.x-a.x);broken.add(o);}
 broken.visible=!model.localSettlement&&stage<2;
 const storm=new T.Group();scene.add(storm);
 if(!regional&&!model.localSettlement){
 const stormGeom=new T.RingGeometry(1,1.14,96);stormGeom.rotateX(-Math.PI/2);stormGeom.scale(STORM.rx*UNIT,1,STORM.rz*UNIT);
 const stormMat=new T.MeshBasicMaterial({color:0xd5e4e5,transparent:true,opacity:.36,side:T.DoubleSide,depthWrite:false});
 const stormWater=new T.Mesh(stormGeom,stormMat);stormWater.position.set(STORM.x*UNIT,.06,STORM.z*UNIT);storm.add(stormWater);storm.visible=!regional&&stage<8;
 const waveGeo=new T.BufferGeometry(),vp=[];
 for(let i=0;i<100;i++){const a=i*Math.PI*2/100,r=UNIT*(.91+.16*hash(i,2)),x=STORM.x*UNIT+Math.cos(a)*r*STORM.rx,z=STORM.z*UNIT+Math.sin(a)*r*STORM.rz;
  for(let j=0;j<5;j++){const k=(j-2)*.65;vp.push(x+Math.sin(a)*k,.12+.07*Math.cos(k),z-Math.cos(a)*k);if(j!==4)vp.push(x+Math.sin(a)*(k+.65),.12+.07*Math.cos(k+.65),z-Math.cos(a)*(k+.65));}}
 waveGeo.setAttribute('position',new T.Float32BufferAttribute(vp,3));storm.add(new T.LineSegments(waveGeo,new T.LineBasicMaterial({color:0xe1eeee,transparent:true,opacity:.65})));
 }
 function chunk(i,j){
  const key=i+','+j;if(chunks.has(key))return chunks.get(key);
  const x0=originX+i*step,z0=originZ+j*step,x1=Math.min(originX+WORLD_WIDTH,x0+step),z1=Math.min(originZ+WORLD_HEIGHT,z0+step),dx=(x1-x0)/N,dz=(z1-z0)/N;
  const group=new T.Group(),pos=[],rgb=[],soil=[],cover=[],bedrock=[],waterPos=[],waterRGB=[],shoreInfo=[],idx=[],samples=[];
  let hasLand=false,hasSea=false;
  for(let k=0;k<=N;k++)for(let l=0;l<=N;l++){const x=x0+l*dx,z=z0+k*dz,t=terrain(x,z,stage);samples.push(t);hasLand ||= t.shore>0||Boolean(t.reefFeature);hasSea ||= t.shore>-8&&t.shore<3||Boolean(t.reefFeature);}
  for(let k=0;k<=N;k++)for(let l=0;l<=N;l++){
   const n=k*(N+1)+l,t=samples[n],x=x0+l*dx,z=z0+k*dz;
   const ax=samples[k*(N+1)+Math.max(0,l-1)].y,bx=samples[k*(N+1)+Math.min(N,l+1)].y,az=samples[Math.max(0,k-1)*(N+1)+l].y,bz=samples[Math.min(N,k+1)*(N+1)+l].y;
   const gx=model.bedrockPaint&&(l===0||l===N)?(terrain(x+dx,z,stage).y-terrain(x-dx,z,stage).y)/(2*dx):(bx-ax)/(2*dx);
   const gz=model.bedrockPaint&&(k===0||k===N)?(terrain(x,z+dz,stage).y-terrain(x,z-dz,stage).y)/(2*dz):(bz-az)/(2*dz);
   const base=model.groundPaint?.(t,x,z)??groundColor(t,gx,gz);
   const natural=model.bedrockPaint?.(t,x,z,gx,gz,base)??base;
   const at=model.marineOffset?{...t,x:x+model.marineOffset.x,z:z+model.marineOffset.z}:t;
   const {color,soil:sp,cover:f,rock=0}=regional&&t.region!=='preserved'?marineCoastPaint(at,gx,gz,natural):natural;
   pos.push(x,t.y,z);rgb.push(color.r,color.g,color.b);soil.push(sp);cover.push(f);bedrock.push(rock);
   waterPos.push(x,waterY,z);shoreInfo.push(waterY-t.y,1,Math.max(.15,Math.hypot(gx,gz)));const wc=model.connectedOcean?connectedSeaPaint(x,z,waterY,t.y,soft):t.reefFeature?lerp(C(0x6ba7a0),seaDeep,cl((waterY-t.y)/2.2)):lerp(seaShallow,seaDeep,cl(-t.shore/8));waterRGB.push(wc.r,wc.g,wc.b);
   if(k<N&&l<N)idx.push(n,n+N+1,n+1,n+1,n+N+1,n+N+2);
  }
  function geom(p,c,land){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(idx);if(land){g.setAttribute('soilPaint',new T.Float32BufferAttribute(soil,1));g.setAttribute('forestCover',new T.Float32BufferAttribute(cover,1));if(model.bedrockPaint)g.setAttribute('bedrockPaint',new T.Float32BufferAttribute(bedrock,1));g.computeVertexNormals();}g.computeBoundingSphere();return g;}
  let repairRows=null;
  if(hasLand){
   const landGeom=geom(pos,rgb,true),landMesh=new T.Mesh(landGeom,landMaterial);
   landMesh.userData.surface=true;
   landMesh.userData.marineReef=samples.some(t=>t.reefFeature);
   landMesh.userData.outlineIslands=[...new Set(samples.map(t=>t.outlineIsland).filter(Boolean))];
   group.add(landMesh);
   // Cache only the vertices affected by the real fissure. No scene redraw
   // pass and no per-frame sampling of the whole world.
   if(stage<2&&samples.some(t=>t.crack>.001)){
    repairRows=[];
    for(let k=0;k<=N;k++)for(let l=0;l<=N;l++){
     const n=k*(N+1)+l,t=samples[n];if(t.crack<=.001)continue;
     const x=x0+l*dx,z=z0+k*dz,healed=terrain(x,z,2);
     const gx=(terrain(x+dx,z,2).y-terrain(x-dx,z,2).y)/(2*dx),gz=(terrain(x,z+dz,2).y-terrain(x,z-dz,2).y)/(2*dz);
     const finish=groundColor(healed,gx,gz);
     repairRows.push({n,from:t.y,to:healed.y,old:rgb.slice(n*3,n*3+3),color:[finish.color.r,finish.color.g,finish.color.b],soil:soil[n],newSoil:finish.soil});
    }
    repairRows={geometry:landGeom,rows:repairRows};
   }
  }
  // Deep ocean has the same colour and shader as the single surrounding plane.
  // Draw only the shoreline variation, after terrain has populated depth.
  if(regional&&samples.some(t=>t.kind==='lake')){
   const flat=waterPos.slice(),colors=[],lakeIndexes=[];for(let i=0;i<samples.length;i++){flat[3*i+1]=.82;colors.push(.065,.31,.37);}
   for(let k=0;k<idx.length;k+=3)if([idx[k],idx[k+1],idx[k+2]].some(i=>samples[i].kind==='lake'))lakeIndexes.push(idx[k],idx[k+1],idx[k+2]);
   if(lakeIndexes.length){const wg=geom(flat,colors,false);wg.setAttribute('shoreInfo',new T.Float32BufferAttribute(Array.from({length:flat.length/3},()=>[0,2,1]).flat(),3));wg.setIndex(lakeIndexes);const water=new T.Mesh(wg,waterMaterial);water.renderOrder=2;group.add(water);}
  }
  if(hasSea&&model.chunkWater?.(i,j)!==false){
   const coastGeo=geom(waterPos,waterRGB,false);coastGeo.setAttribute('shoreInfo',new T.Float32BufferAttribute(shoreInfo,3));
   const coast=new T.Mesh(coastGeo,waterMaterial);coast.name='world-coastal-water';coast.renderOrder=2;group.add(coast);
   // Use precisely the same rendered terrain triangles. Spray is present
   // only at steep terrain contacts, not everywhere on the windy map.
   if(wind&&hasLand){
    const sites=shoreImpactSites({x0,z0,dx,dz,nx:N,nz:N,waterY,heights:samples.map(q=>q.y),limit:soft?12:24});
    const impact=makeCoastalImpact(sites,{time:wind.time,soft});if(impact)group.add(impact);
   }
  }
  const g=meshData(),treeRows=[],props=[];
  if(hasLand){
   for(let a=Math.floor((x0-treeX)/TREE_SPACING);a<=Math.ceil((x1-treeX)/TREE_SPACING);a++)for(let b=Math.floor((z0-treeZ)/TREE_SPACING);b<=Math.ceil((z1-treeZ)/TREE_SPACING);b++){const p=treeSite(a,b);if(p&&p.x>=x0&&p.x<x1&&p.z>=z0&&p.z<z1){const t=terrain(p.x,p.z,stage);if(t.kind==='land'&&t.crack<.12)treeRows.push({...p,y:floor(p,stage),calm:t.region==='forest'});}}
   if(treeRows.length){
    const partition=forestBambooPartition(treeRows,model.marineOffset);
    if(partition.bamboo.length)mountUnderstorySprites(group,partition.bamboo,'shizukumori-field-bamboo');
    const visibleTrees=partition.other;
    const woods=atlas&&regionalWoodland(visibleTrees,atlas,'atlas-woodland',{height:(x,z)=>terrain(x,z,stage).y,windPadding:wind?.padding??0});
    if(woods){woods.traverse(n=>{if(n.userData.canopyCameraFacing)n.userData.canopyCameraFacing.value=1;});if(!visibleTrees.every(t=>t.calm))wind?.canopy(woods);group.add(woods);}
    else {const fallback=wind?meshData():g,anchors=[];for(const t of visibleTrees){
     const before=fallback.p.length;
     // Asset-load failure only: keep the physical trunks visible so that
     // an invisible tree does not block the player. Normal trees use atlas.
     cube(fallback,t.x,t.y,t.z,.35,t.sy*.60,.35,0x755943);
     appendWeatheredStone(fallback,{x:t.x,y:t.y+t.sy*.45,z:t.z,rx:t.sx*.38,height:t.sy*.60,rz:t.sz*.38,color:C(0x587342)});
     if(wind)for(let a=before;a<fallback.p.length;a+=3)anchors.push(t.x,t.y,t.z,t.sy);
    }
    if(wind&&fallback.p.length){const o=mesh(fallback);o.material=woodMat.clone();o.name='wind-tree-fallback';o.geometry.setAttribute('treeAnchor',new T.Float32BufferAttribute(anchors,4));wind.canopy(o);group.add(o);}
   }
   }
   for(const q of STRUCTURES.filter(q=>q.x>=x0&&q.x<x1&&q.z>=z0&&q.z<z1)){
    const g=meshData(),y=floor(q,stage);
    // Contact foundations follow terrain rather than floating on a hillside.
    let low=y;for(const x of [-q.w/2,q.w/2])for(const z of [-q.d/2,q.d/2])low=Math.min(low,floor({x:q.x+x,z:q.z+z},stage));
    if(q.kind==='shrine'){arch(g,q.x,y,q.z);miniHouse(g,q.x,y,q.z-1.8,3.5,2.8,1.9,'inn');}
    else if(q.kind==='cave'){appendWeatheredStone(g,{x:q.x,y,z:q.z,rx:2.1,height:3,rz:1.5,color:0x857c6f});cube(g,q.x,y,q.z+1.20,1.45,1.95,.16,0x373334);cube(g,q.x-1.0,y,q.z+1.30,.2,2.1,.18,0x79614b);cube(g,q.x+1.0,y,q.z+1.30,.2,2.1,.18,0x79614b);cube(g,q.x,y+2.0,q.z+1.30,2.2,.17,.24,0x79614b);}
    else if(q.kind==='stone'){for(const side of [-1,1])appendWeatheredStone(g,{x:q.x+side*.9,y,z:q.z,rx:.60,height:1.8,rz:.35,color:side<0?0x88867a:0x9a8474});}
    else if(q.kind==='tree'){const tree=regionalWoodland([{x:q.x,y,z:q.z,kind:'maple',sx:6,sy:7.4,sz:6,angle:0}],atlas,'ancient-tree',{height:(x,z)=>floor({x,z},stage)});if(tree){tree.traverse(n=>{if(n.userData.canopyCameraFacing)n.userData.canopyCameraFacing.value=1;});group.add(tree);}}
    else if(q.kind==='castle'){for(let l=0;l<3;l++){const w=5.4-l*1.15,d=4.5-l*.9;miniHouse(g,q.x,y+l*2.15,q.z,w,d,1.75,'inn');}cube(g,q.x,low-.24,q.z,6.3,y-low+.3,5.7,0x706e69);}
    else if(q.id.includes('-proxy-')){
     const corners=[-1,1].flatMap(a=>[-1,1].map(b=>floor({x:q.x+a*q.w*.51,z:q.z+b*q.d*.51},stage)));
     const base=Math.max(y,...corners)+.02,foot=Math.max(.36,base-Math.min(...corners)+.08);
     fieldHamletHouse(g,{x:q.x,y:base,z:q.z,w:q.w,d:q.d,h:q.h,foot,style:q.id.startsWith('bridge-village-')?'wind':'ship',variant:q.id.charCodeAt(q.id.length-1)-97});
    }
    else{
     cube(g,q.x,low-.15,q.z,q.w+.1,Math.max(.15,y-low+.15),q.d+.08,0x8e8874);
     miniHouse(g,q.x,y,q.z,q.w,q.d,q.h,q.kind==='port'?'inn':q.kind==='kiln'?'gear':'fisher');
     if(q.kind==='kiln'){const kx=q.x+2.8,kz=q.z-1.1,ky=floor({x:kx,z:kz},stage);appendWeatheredStone(g,{x:kx,y:ky,z:kz,rx:1.4,height:1.8,rz:1.1,color:0x9f7557});cube(g,kx,ky,kz+1,1.0,.75,.12,0x453832);cube(g,kx,ky+1.35,kz,.48,.9,.48,0x916650);}
    }
    if(g.p.length){const obj=mesh(g);obj.name='world-structure-'+q.id;group.add(obj);props.push(obj);}
   }
   // Cropped, cultivated strips beside Sawane's actual landmark.
   const farm=LANDMARKS.find(q=>q.id==='sawane');
   if(farm)for(let r=0;r<4;r++){const qx=farm.x+4+r*1.15,qz=farm.z+3.4;if(qx<x0||qx>=x1||qz<z0||qz>=z1)continue;if(terrain(qx,qz,stage).kind!=='land')continue;const y=floor({x:qx,z:qz},stage);cube(g,qx,y+.03,qz,.95,.08,3.5,0x8c794e);for(let k=0;k<5;k++)cube(g,qx,y+.14,qz-1.3+k*.62,.55,.15,.30,0x88a64b);}
  }
  const vista=artPoint(105,610);
  if(!regional&&vista.x>=x0&&vista.x<x1&&vista.z>=z0&&vista.z<z1)appendWeatheredStone(g,{x:vista.x,z:vista.z-.58,y:floor({x:vista.x,z:vista.z-.58},stage),rx:.72,height:.48,rz:.45,color:0x8a8979});
  decorateChunk?.(group,{x0,z0,x1,z1,soft});
  if(g.p.length)group.add(mesh(g));
  scene.add(group);scene.userData.staticShadowRegistry?.register(group);const row={group,x:(x0+x1)/2,z:(z0+z1)/2,i,j,last:0,repairRows,clearance:createForegroundClearance(props,{soft})};chunks.set(key,row);if(repairProgress)applyRepair(row);return row;
 }
 // A chunk owns its tree materials and geometry, but shares terrain/sea/props
 // materials and atlas textures. Dispose owned GPU resources on eviction.
 function evict(o){wind?.release(o.group);scene.userData.staticShadowRegistry?.unregister(o.group);scene.remove(o.group);const mats=new Set(),geoms=new Set();o.group.traverse(n=>{if(n.geometry)geoms.add(n.geometry);if(n.material&&!n.material.userData?.sharedShadowReceiver&&!([landMaterial,waterMaterial,woodMat].includes(n.material)))mats.add(n.material);});for(const g of geoms)g.dispose();for(const m of mats)m.dispose();}
 let updateKey='',tick=0;
 function update(p){
  tick++;farSea.position.x=p.x;farSea.position.z=p.z;
  const i=Math.floor((p.x-originX)/step),j=Math.floor((p.z-originZ)/step),key=i+':'+j;
  // Retain only nearby chunks; no world-wide redraw, repeated land copies
  // are placed on the nearest side of the periodic map for seam crossing.
  if(key!==updateKey){updateKey=key;
   for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++){
    const u=embedded?i+a:((i+a)%cols+cols)%cols,v=embedded?j+b:((j+b)%rows+rows)%rows;
    if(u<0||u>=cols||v<0||v>=rows||model.includeChunk?.(u,v)===false)continue;
    const xc=originX+(u*step+Math.min(WORLD_WIDTH,(u+1)*step))/2,zc=originZ+(v*step+Math.min(WORLD_HEIGHT,(v+1)*step))/2;
    if(Math.hypot(delta(xc,p.x,WORLD_WIDTH),delta(zc,p.z,WORLD_HEIGHT))<drawRadius){const o=chunk(u,v);o.last=tick;}
   }
   for(const [k,o] of chunks){const d=Math.hypot(delta(o.x,p.x,WORLD_WIDTH),delta(o.z,p.z,WORLD_HEIGHT));o.group.visible=d<drawRadius+6;if(d>drawRadius+49){evict(o);chunks.delete(k);}}
  }
  for(const o of chunks.values())o.group.position.set(p.x+delta(o.x,p.x,WORLD_WIDTH)-o.x,0,p.z+delta(o.z,p.z,WORLD_HEIGHT)-o.z);
  for(const l of lakes)l.obj.position.set(p.x+delta(l.x,p.x,WORLD_WIDTH),l.obj.position.y,p.z+delta(l.z,p.z,WORLD_HEIGHT));
  for(const o of [bridge,broken]){o.position.x=p.x+delta((a.x+end.x)/2,p.x,WORLD_WIDTH);o.position.z=p.z+delta((a.z+end.z)/2,p.z,WORLD_HEIGHT);}
  // broken meshes use world positions, keep their local transform separate.
  broken.position.set(p.x+delta(0,p.x,WORLD_WIDTH),0,p.z+delta(0,p.z,WORLD_HEIGHT));
  for(const r of rivers)r.o.position.set(p.x+delta(r.x,p.x,WORLD_WIDTH)-r.x,0,p.z+delta(r.z,p.z,WORLD_HEIGHT)-r.z);
  const sx=p.x+delta(STORM.x*UNIT,p.x,WORLD_WIDTH)-STORM.x*UNIT,sz=p.z+delta(STORM.z*UNIT,p.z,WORLD_HEIGHT)-STORM.z*UNIT;storm.position.set(sx,0,sz);
 }
 function applyRepair(row){
  if(!row.repairRows)return;
  const {geometry:g,rows}=row.repairRows,p=g.attributes.position,c=g.attributes.color,soil=g.attributes.soilPaint;
  for(const q of rows){
   p.setY(q.n,mix(q.from,q.to,repairProgress));
   c.setXYZ(q.n,...q.old.map((v,i)=>mix(v,q.color[i],repairProgress)));
   soil.setX(q.n,mix(q.soil,q.newSoil,repairProgress));
  }
  p.needsUpdate=c.needsUpdate=soil.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere();
 }
 function setRepairProgress(value){const next=cl(value);if(Math.abs(next-repairProgress)<.003&&next!==0&&next!==1)return;if(next===repairProgress)return;repairProgress=next;for(const row of chunks.values())applyRepair(row);}
 function setStage(value){if(stage===value)return;const before=stage;stage=value;bridge.visible=!model.localSettlement&&stage>=2;broken.visible=!model.localSettlement&&stage<2;storm.visible=!regional&&stage<8;
  if((before<2)!==(stage<2)){for(const [k,o] of chunks){evict(o);chunks.delete(k);}updateKey='';}
 }
 function occlusion(hero,cam,enemy=null){
  const railNear=hero&&bridge.visible&&Math.hypot(hero.x-bridge.position.x,hero.z-bridge.position.z)<len/2+6;
  if(railClearance&&(railNear||railWasNear))railClearance(performance.now()/1000,cam,railNear?[hero,enemy].filter(Boolean):[],(x,z)=>floor({x,z},stage));
  railWasNear=railNear;
  const p=hero?new T.Vector3(hero.x,hero.y,hero.z):null,opponent=enemy?new T.Vector3(enemy.x,floor(enemy,stage)+.9,enemy.z):null;
  for(const o of chunks.values()){
   const near=Boolean(p&&o.group.visible&&Math.hypot(delta(o.x,p.x,WORLD_WIDTH),delta(o.z,p.z,WORLD_HEIGHT))<38);
   if(near||o.wasNear){o.group.traverse(n=>n.userData.updateOccludingCanopy?.(near?p:null,cam.position,near?opponent:null));o.clearance(performance.now()/1000,cam,near?[hero,enemy].filter(Boolean):[],(x,z)=>floor({x,z},stage));}
   o.wasNear=near;
  }
 }
 return {update,setStage,setRepairProgress,occlusion,chunkCount:()=>chunks.size,releaseChunks(){for(const o of chunks.values())evict(o);chunks.clear();updateKey='';}};
}
// Japanese wooden transport: reusable narrow double ended hull and cloth sail.
export function makeWorldBoat({furled=false}={}){
 const vessel=VESSELS.inner,{length:L,width:W,seats}=vessel,g=meshData(),rows=[[-.5,.06],[-.35,.68],[-.15,.96],[.15,1],[.35,.65],[.5,.03]];
 for(let i=0;i<rows.length-1;i++){const [a,r]=rows[i],[b,s]=rows[i+1];for(const sign of [-1,1]){
  const A=[r*W*.5*sign,.47,a*L],B=[s*W*.5*sign,.47,b*L],C0=[s*W*.32*sign,.03,b*L*.84],D=[r*W*.32*sign,.03,a*L*.84];
  const M=[r*W*.42*sign,.22,a*L*.95],N=[s*W*.42*sign,.22,b*L*.95];
  quad(g,A,B,N,M,C(0xa8754c+(i%2)*0x070402));quad(g,M,N,C0,D,C(0x875a3a+(i%2)*0x0a0502));
  quad(g,A,B,[B[0]*.85,B[1]-.035,B[2]],[A[0]*.85,A[1]-.035,A[2]],C(0xc2a274));}
  quad(g,[-r*W*.36,.16,a*L],[r*W*.36,.16,a*L],[s*W*.36,.16,b*L],[-s*W*.36,.16,b*L],C(0x997047));}
 // Two native, spaced benches on the larger deck: their surfaces and future
 // seat anchors are shared data. No third seat can be added by simply stacking a passenger.
 for(const q of seats){
  for(const side of [-1,1])cube(g,q.x+side*.36,.16,q.z,.11,.19,.27,0x8c6240);
  cube(g,q.x,q.y-.11,q.z,.94,.11,.37,0xbc925e);
 }
 if(furled){
  // Small-boat rig is taken down and lashed along the middle of the boat.
  // The sail, mast and yard remain visible, below the crew's sightline.
  cube(g,0,.44,0,.12,.12,3.10,0x7d583c);
  cube(g,.24,.47,0,.09,.11,2.40,0x8e6844);
  for(let i=0;i<10;i++){const a=i*Math.PI/5,b=(i+1)*Math.PI/5,at=(z,t)=>[.24+.125*Math.sin(t),.60+.125*Math.cos(t),z];quad(g,at(-1.14,a),at(1.14,a),at(1.14,b),at(-1.14,b),C(i%2?0xe9ddbf:0xf3e5c6));}
  for(const z of [-1.03,0,1.03])cube(g,.24,.47,z,.25,.25,.045,0x90714a);
 }else{
  cube(g,0,.16,0,.12,3.10,.12,0x7d583c);cube(g,0,3.08,0,2.40,.11,.09,0x8e6844);
  for(let i=0;i<8;i++){const a=-1.14+i*2.28/8,b=-1.14+(i+1)*2.28/8;quad(g,[a,2.98,.02],[b,2.98,.02],[b*.92,1.42,.25+Math.cos(b)*.22],[a*.92,1.42,.25+Math.cos(a)*.22],C(i%2?0xe9ddbf:0xf3e5c6));}
 }
 // Steering tiller on the stern instead of using an undersized lake oar.
 cube(g,0,.035,-L*.49,.12,.57,.26,0x805435);cube(g,0,.52,-L*.43,.12,.12,.60,0x9e7249);
 const o=mesh(g);o.userData.vessel=vessel.id;o.userData.seatAnchors=seats;return o;
}
// Provisional spirit-bird silhouette (not a final character design). Hinged
// wing geometry moves while the route and landing rules are tested.
export function makeSpiritBird(){
 const group=new T.Group(),g=meshData();const ivory=C(0xf1ebd4),gold=C(0xc8a875),darkFeather=C(0x6b6252);
 const body=new T.Mesh(new T.SphereGeometry(.55,12,8),new T.MeshLambertMaterial({color:0xf1ebd4}));body.scale.set(.73,.72,1.65);group.add(body);
 const neck=new T.Mesh(new T.CapsuleGeometry(.15,.70,4,8),new T.MeshLambertMaterial({color:0xf4eedc}));neck.rotation.x=.72;neck.position.set(0,.43,.74);group.add(neck);
 const head=new T.Mesh(new T.SphereGeometry(.21,8,6),new T.MeshLambertMaterial({color:0xf0e6d2}));head.position.set(0,.78,1.04);group.add(head);
 const beak=new T.Mesh(new T.ConeGeometry(.08,.45,8),new T.MeshLambertMaterial({color:0xbe975d}));beak.rotation.x=Math.PI/2;beak.position.set(0,.78,1.31);group.add(beak);
 const wings=[];
 for(const side of [-1,1]){const w=meshData();
  const A=[side*.1,.08,.45],B=[side*1.35,.14,.32],D=[side*3.1,.03,-.35],E=[side*2.68,-.06,-1.05],F=[side*.8,-.12,-.65];
  quad(w,A,B,E,F,ivory);face(w,B,D,E,darkFeather);
  for(let i=0;i<6;i++){const f=i/6,g=(i+1)/6,xx=mix(.85,3.0,f)*side,xx2=mix(.85,3.0,g)*side;face(w,[xx,.02,-.40],[xx2,.018,-.48],[xx+side*.38,-.035,-1.22+.16*f],i%2?ivory:gold);}
  const m=mesh(w);group.add(m);wings.push({m,side});
 }
 for(let i=0;i<3;i++){const x=(i-1)*.26;face(g,[x*.4,.03,-.50],[x+.2,-.05,-1.42],[x-.2,-.08,-1.65],i===1?gold:ivory);}
 group.add(mesh(g));
 return {root:group,update(t){for(const {m,side} of wings)m.rotation.z=side*(.10+.34*Math.sin(t*5.4));}};
}


