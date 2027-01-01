import {roomServiceIdentity} from '../../npc-narrative.mjs?v=firstAwakening1';
import {roomStaffProfile,tintStaffAtlas,roomStaffEntries,roomMerchandiseProps} from './staff-identity.mjs?v=firstAwakening1';
import {merchantPose} from '../gear-study/staff.mjs';
import * as T from '../../assets/three.mjs';
import {toWorld} from './plans.mjs?v=fieldAudit1';
import {staffMotion} from './staff-motion.mjs?v=interiorGreeting1';
import {interiorMaterial,interiorFloorSurface,tatamiRepeat,finishInteriorBatch} from '../../interior-materials.mjs?v=sawaneQuality1';
import {updateRegionalWater} from '../../sawane-water-surface.mjs?v=fieldAudit1';
import {mountExcavatedInteriorPond,mountInteriorPine} from '../../interior-garden.mjs?v=fieldAudit1';
import {renderInteriorProp} from '../../interior-props.mjs?v=villageLife1';
import {teaHouseRoom} from '../../tea-house-props.mjs?v=npcContext1';
import {placeShopSigns} from '../../shop-signs.mjs?v=firstAwakening1';
import {interiorWallMetrics,interiorWindowPosts,INTERIOR_OCCLUSION_HEIGHTS,isInteriorFrontCutaway} from '../../interior-structure.mjs?v=roomFrontCut1';
import {createForegroundClearance} from '../../foreground-clearance.mjs?v=fieldAudit1';

// 湖畔集落の色・木組みは全施設で共通。一室だけの色設定は使わず、用途は造作で変える。
const colors={base:0x937657,wood:0x746049,rough:0x827059,slats:0x9e8a6e,wharf:0x777b70,earth:0x91806a,stone:0x9c9988,garden:0x939588,tatami:0x9ea17a,mat:0xa39d74};
const beam=0x514739,wall=0xb8ab88,paper=0xd8cbb0;
const ink=0x39362c,water=0x68857b,stone=0x7c7c70,rim=0x97836a,join=0x76604b,lacquer=0x624c40;
const cube=new T.BoxGeometry(), cylinder=new T.CylinderGeometry(1,1,1,20), ball=new T.SphereGeometry(1,16,10), smallBall=new T.SphereGeometry(1,10,7);
const latheCache=new Map();
const sidePaperWall=kind=>kind==='sawane-side-window'||kind==='shoji-side-window';
let gardenViewMat,hermitScrollMat;
function hermitScrollMaterial(){
 if(typeof document==='undefined')return surface('paper',0xdbc9a3);
 if(!hermitScrollMat){
  const map=new T.TextureLoader().load(new URL('../../assets/hermit-sumi-scroll.webp',import.meta.url).href);
  map.colorSpace=T.SRGBColorSpace;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;
  hermitScrollMat=new T.MeshLambertMaterial({map,color:0xffffff});hermitScrollMat.name='hermit-sumi-paper';
 }
 return hermitScrollMat;
}
function gardenWindowMaterial(){
 // A cropped distant foliage view from the already adopted tree painting.
 // No outside scene, reflection pass, or new artwork is loaded; one shared
 // texture is sampled only inside the actual window rectangle.
 if(typeof document==='undefined')return null;
 if(!gardenViewMat){
  const map=new T.TextureLoader().load(new URL('../../assets/sawane-middle-trees.webp',import.meta.url).href);
  map.colorSpace=T.SRGBColorSpace;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;
  map.repeat.set(.46,.60);map.offset.set(.52,.28);
  gardenViewMat=new T.MeshBasicMaterial({map,color:0xc7d3b8,alphaTest:.28,side:T.DoubleSide});
  gardenViewMat.name='interior-window-shared-tree-view';
 }
 return gardenViewMat;
}
const rnd=n=>{const x=Math.sin(n*37.21+31.23)*48363.85;return x-Math.floor(x);};
const surface=(kind,color)=>interiorMaterial(kind,color);
const wallFinish=surface('plaster',wall),paperFinish=surface('paper',paper);
const stoneColors=new Set([stone,0x777a6c,0x6e6555,0x756958,0x6c6558,0x665043,0x9c9988]);
const metalColors=new Set([ink,0x383332,0xa49073,0x56636b,0x5c676b,0xa18b64,0xa48956,0xa88a68,0xc2ad83]);
const textileColors=new Set([0xc4b9a0,0x827c70,0x99917e,0xd6c8aa,0x686256,0x526776,0x6d7770,0x515f51,0x455e72,0x80583c]);
function tint(color,geo){
 const kind=color===wall?'plaster':color===paper||color===0xe4d2a4||color===0xe6c594?'paper':stoneColors.has(color)?'stone':metalColors.has(color)?'metal':textileColors.has(color)?'fabric':geo===ball||geo===cylinder?'clay':'wood';
 return surface(kind,color);
}
// Bevel only substantial trim and furniture pieces, not wall apertures,
// tiny fittings or collision shapes. The bounding box stays exactly w/h/d.
function beveledBox(w,h,d){
 const b=Math.min(.013,Math.min(w,h,d)*.095),shape=new T.Shape();
 shape.moveTo(-w/2+b,-d/2+b);shape.lineTo(w/2-b,-d/2+b);shape.lineTo(w/2-b,d/2-b);shape.lineTo(-w/2+b,d/2-b);shape.closePath();
 const geo=new T.ExtrudeGeometry(shape,{depth:h-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:1,steps:1,curveSegments:1});
 geo.rotateX(-Math.PI/2);geo.center();geo.scale(1/w,1/h,1/d);return geo;
}
function mesh(group,geo,mat,x,y,z,w,h,d,angle=0){
 if(w<=0||h<=0||d<=0)return;
 const material=typeof mat==='number'?tint(mat,geo):mat,kind=material.userData.interiorSurface;
 const bevel=geo===cube&&(kind==='wood'||kind==='fabric')&&w>=.18&&d>=.18&&h>=.06&&h<=1.6;
 const shape=bevel?beveledBox(w,h,d):geo;
 const m=new T.Mesh(shape,material);m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.y=angle;m.castShadow=h>=.24&&w>=.13&&d>=.08;m.receiveShadow=true;
 m.userData.roomStatic=true;m.userData.roomOwnedGeometry=bevel;group.add(m);return m;
}
export function interiorWindowSources(plan){
 const sources=[];
 for(const [x,z,X,Z,kind] of plan.walls){
  if(kind==='window-wall')for(const w of plan.windows??[]){const [a,b]=toWorld(plan,w.x+w.w/2,z);sources.push({x:a,z:b,width:w.w*plan.scale,cols:w.cols,rows:w.rows,bright:w.kind==='paper'?1:.85});}
  // Inn screens also receive diffuse daylight, without adding light objects.
  if(sidePaperWall(kind)&&Math.abs(x-X)<1){
   const [a,b]=toWorld(plan,x,(z+Z)/2),aperture=plan.sideWindows?.find(w=>w.startCM===z&&w.endCM===Z);
   sources.push({x:a,z:b,width:Math.abs(Z-z)*plan.scale,cols:aperture?.columns??5,rows:aperture?.rows??3,bright:.90,nx:x>plan.origin[0]?-1:1,nz:0});
  }
  if(kind==='sawane-shoji'){const [a,b]=toWorld(plan,(x+X)/2,z);sources.push({x:a,z:b,width:Math.abs(X-x)*plan.scale,cols:5,rows:3,bright:1,sign:-1});}
  if(kind==='shoji'&&Math.abs(z-Z)<1&&z<plan.origin[1]){const [a,b]=toWorld(plan,(x+X)/2,z);sources.push({x:a,z:b,width:Math.abs(X-x)*plan.scale,cols:5,rows:3,bright:.66});}
 }
 return sources;
}
export function interiorDaylightFactor(X,Z,sources){
 let light=0;
 for(const source of sources){
  const nx=source.nx??0,nz=source.nz??source.sign??1;
  const dx=X-source.x,dz=Z-source.z,inward=dx*nx+dz*nz;
  if(inward<=.05||inward>4.0)continue;
  const lateral=nx===0?dx:dz,span=source.width*.5+.32*inward;
  const radial=Math.max(0,1-Math.abs(lateral-inward*.18)/(span+.32))*Math.max(0,1-inward/4);
  const u=(lateral-inward*.18)/(span*2+.01)+.5;
  const lattice=.80+.20*Math.sin(Math.PI*u*(source.cols??3))**2;
  light=Math.max(light,radial*source.bright*lattice);
 }
 return light;
}
function litFloor(geometry,x,z,sources,finish){
 const p=geometry.attributes.position,rgb=[];
 for(let i=0;i<p.count;i++){
  const X=x+p.getX(i),Z=z-p.getY(i),light=interiorDaylightFactor(X,Z,sources);
  // Small color variation at metre scale; all material texture and daylight
  // remain on the existing single opaque floor batch.
  const wear=finish==='earth'?.96+.055*Math.sin(X*2.4+Z*.9)+.025*Math.cos(Z*3.1-X):1;
  rgb.push(wear*(1+light*.64),wear*(1+light*.46),wear*(1+light*.20));
 }
 geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));return geometry;
}
export function lightRoom(s){
 s.userData.actorEnvironment='interior';
 const fill=new T.HemisphereLight(0xe7e7dc,0x847663,1.55);s.add(fill);
 const sun=new T.DirectionalLight(0xffeace,1.75);sun.position.set(-5,8,6);
 sun.castShadow=true;sun.shadow.mapSize.set(768,768);
 Object.assign(sun.shadow.camera,{left:-7.3,right:7.3,top:6.4,bottom:-6.4,near:.9,far:21});
 sun.shadow.bias=-.00024;sun.shadow.normalBias=.037;sun.shadow.radius=2;
 sun.shadow.autoUpdate=false;sun.shadow.needsUpdate=true;s.add(sun);
 const lake=new T.DirectionalLight(0xb6d4c4,.37);lake.position.set(4,2,-5);s.add(lake);
}
let shadowMat;
export function contactShadow(){
 if(!shadowMat){
  const pixels=new Uint8Array(32*32*4);
  for(let y=0;y<32;y++)for(let x=0;x<32;x++){const i=(y*32+x)*4,t=Math.min(1,Math.hypot(x-15.5,y-15.5)/15.5);pixels[i]=50;pixels[i+1]=38;pixels[i+2]=29;pixels[i+3]=Math.round(116*(1-t)**1.4);}
  const map=new T.DataTexture(pixels,32,32,T.RGBAFormat);map.needsUpdate=true;map.magFilter=T.LinearFilter;map.minFilter=T.LinearFilter;
  shadowMat=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
 }
 const m=new T.Mesh(new T.PlaneGeometry(1,1),shadowMat);m.rotation.x=-Math.PI/2;return m;
}
export function buildInterior(s,plan,treeAtlas=null,{zone='lake',instanceId=null}={}){
 const goods=roomServiceIdentity(zone,instanceId,plan.id)?.kind==='goods';
 const g=new T.Group();g.name='interior-room-finishes';s.add(g);const f=plan.scale,waters=[],fishUpdates=[],windows=interiorWindowSources(plan),canopies=[],wallGroups=[],wallStats=[];
 let mount=g, updateTeaSign=null;
 const box=(x,y,z,w,h,d,c,a)=>mesh(mount,cube,c,x,y,z,w,h,d,a);
 const round=(x,y,z,rx,h,rz,c)=>mesh(mount,cylinder,c,x,y,z,rx,h,rz);
 const oval=(x,y,z,rx,ry,rz,c)=>mesh(mount,ball,c,x,y,z,rx,ry,rz);
 const smallOval=(x,y,z,rx,ry,rz,c)=>mesh(mount,smallBall,c,x,y,z,rx,ry,rz);
 const lathe=(x,y,z,rx,h,rz,profile,c)=>{
  const key=JSON.stringify(profile);
  if(!latheCache.has(key))latheCache.set(key,new T.LatheGeometry(profile.map(([r,v])=>new T.Vector2(r,v)),14));
  return mesh(mount,latheCache.get(key),c,x,y,z,rx,h,rz);
 };
 const curve=(x,y,z,points,radii,c)=>{
  const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),segments=Math.max(6,points.length*3),sides=8;
  const frames=path.computeFrenetFrames(segments,false),v=[],faces=[];
  for(let i=0;i<=segments;i++){
   const t=i/segments,p=path.getPointAt(t),j=Math.min(radii.length-2,Math.floor(t*(radii.length-1))),u=t*(radii.length-1)-j,r=radii[j]*(1-u)+radii[j+1]*u;
   for(let k=0;k<sides;k++){const a=k*Math.PI*2/sides,q=p.clone().addScaledVector(frames.normals[i],r*Math.cos(a)).addScaledVector(frames.binormals[i],r*Math.sin(a));v.push(q.x,q.y,q.z);}
  }
  for(let i=0;i<segments;i++)for(let k=0;k<sides;k++){const a=i*sides+k,b=i*sides+(k+1)%sides,cc=a+sides,d=b+sides;faces.push(a,b,cc,b,d,cc);}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setIndex(faces);geo.computeVertexNormals();geo.computeBoundingSphere();
  const q=mesh(mount,geo,c,x,y,z,1,1,1);q.castShadow=false;q.userData.roomOwnedGeometry=true;return q;
 };
 const ground=(kind,x,y,z,w,d,individualTatami=false)=>{
  const finish=interiorFloorSurface(kind),geometry=litFloor(new T.PlaneGeometry(w,d,Math.max(1,Math.ceil(w/.23)),Math.max(1,Math.ceil(d/.23))),x,z,windows,finish);
  const m=new T.Mesh(geometry,surface(finish,colors[kind]??colors.wood));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.receiveShadow=true;
  m.userData.roomStatic=true;m.userData.roomOwnedGeometry=true;
  // A full, rotated one-tatami rectangle still uses exactly one
  // texture; otherwise portrait-oriented mats repeat half-mat seams.
  if(individualTatami&&w<d){
   const uv=geometry.attributes.uv;
   for(let i=0;i<uv.count;i++){const u=uv.getX(i),v=uv.getY(i);uv.setXY(i,v,1-u);}
   uv.needsUpdate=true;
  }
  m.userData.roomRepeat=individualTatami?[1,1]:finish==='tatami'?tatamiRepeat(w,d):finish==='plank'?[w/2.65,d/.96]:[w/1.1,d/1.1];g.add(m);
 };

 plan.floors.forEach(([kind,x,z,w,d,y],i)=>{
  const excavated=mountExcavatedInteriorPond(g,plan,[kind,x,z,w,d,y],plan.pondOutline);if(excavated){waters.push(excavated.water.material);fishUpdates.push(excavated.updateKoi);return;}
  const [X,Z]=toWorld(plan,x+w/2,z+d/2),h=y*f;
  // A later finish with the same floor footprint owns the actual surface.
  // In the three homes the earth slab already replaces the full base slab.
  const replaced=plan.floors.slice(i+1).some(([k,a,b,c,e,level])=>k==='earth'&&a===x&&b===z&&c===w&&e===d&&level===y);
  if(replaced)return;
  if(['base','garden','stone','wharf','wood','boards','earth'].includes(kind)){
   const solidTread=kind==='stone'&&Number.isFinite(plan.stairFloorStart)&&z>=plan.stairFloorStart;
   if(solidTread){
    const bottom=-.26,top=h-.013;
    box(X,(bottom+top)/2,Z,w*f,top-bottom,d*f,surface('stone',0x898274));
   }else{
    // Overlay boards within a single slab need only their own thickness,
    // not another full support with coincident exposed sides.
    const under=kind==='wood'&&plan.floors.slice(0,i).filter(([k,a,b,c,e,l])=>k==='base'&&a<=x&&b<=z&&a+c>=x+w&&b+e>=z+d&&l<y).sort((a,b)=>b[5]-a[5])[0];
    const top=h-.013,bottom=under?Math.min(top-.004,under[5]*f+.001):h-.273;
    box(X,(top+bottom)/2,Z,w*f,top-bottom,d*f,kind==='garden'||kind==='earth'?stone:beam);
   }
   if((kind==='base'||kind==='wharf')&&w*f>1&&d*f>1){
    box(X,h-.055,Z+d*f*.5-.029,w*f+.012,.105,.075,join);
    box(X+w*f*.5-.026,h-.055,Z-.0375,.071,.105,d*f-.075,join);
   }
  }
  if(plan.id==='tea'&&kind==='tatami'&&h>0){
   // The adopted raised tatami platform is a real frame resting on the base floor.
   // Floor height, stair footprint and collision are unchanged; no floating plane.
   box(X,h*.50,Z,w*f-.014,h-.008,d*f-.014,surface('wood',0x806147));
   box(X,h-.032,Z,w*f,.060,d*f,surface('wood',0x534437));
   box(X,.033,Z,w*f,.058,d*f,surface('wood',0x6d503b));
  }
  const individualTatami=plan.id==='hermit'&&kind==='tatami';
  ground(kind,X,h+.003+(individualTatami?0:.001*i),Z,w*f,d*f,individualTatami);
 });
 for(const [index,wall] of plan.walls.entries()){
  const [x,z,X,Z,kind]=wall;
  const [a,b]=toWorld(plan,x,z),[c,d]=toWorld(plan,X,Z),len=Math.hypot(c-a,d-b);
  if(len<.09)continue;
  const A=(a+c)/2,B=(b+d)/2,angle=-Math.atan2(d-b,c-a);
  const axis=Math.abs(d-b)<.03;
  const {height:h,base,openBoundary:low,foreground}=interiorWallMetrics(plan,kind);
  const wallGroup=new T.Group();wallGroup.name=plan.id+'-interior-wall-'+index;
  const cutaway=isInteriorFrontCutaway(plan,wall);
  wallGroup.userData.interiorWall={kind,base,height:h,posts:[],cutaway};g.add(wallGroup);mount=wallGroup;
  if(cutaway){
   // A fine floor-level sill marks the impassable boundary without creating
   // a waist-high foreground wall or casting an artificial wall shadow.
   const level=plan.level((x+X)/2,z-4)*f;
   box(A,level+.034,B,len,.060,.115,beam,angle);
   wallStats.push(finishInteriorBatch(wallGroup));mount=g;continue;
  }
  const done=()=>{wallStats.push(finishInteriorBatch(wallGroup));if(foreground){
   // The foreground cutaway is a full physical wall. Keep the existing
   // diffuse, camera-side illumination (it is not a literal outdoor wall).
   if(kind==='low'||kind==='cutside'||kind==='side'||kind==='shoji-side-window')wallGroup.traverse(o=>{if(o.isMesh)o.castShadow=false;});
   wallGroups.push(wallGroup);
  }mount=g;};
  // Collinear wall sections form one timber run. Butt the horizontal
  // rails at shared endpoints and let a single full post own that joint.
  const adjacent=(px,pz)=>plan.walls.map((w,j)=>({w,j})).filter(({w,j})=>j!==index&&!isInteriorFrontCutaway(plan,w)&&
   ((w[0]===px&&w[1]===pz)||(w[2]===px&&w[3]===pz))&&
   Math.abs((X-x)*(w[3]-w[1])-(Z-z)*(w[2]-w[0]))<.001);
  const left=adjacent(x,z),right=adjacent(X,Z);
  const extendL=left.length?0:.013,extendR=right.length?0:.013;
  const perpendicularJoint=(px,pz,d)=>{
   if(kind==='window-wall'||sidePaperWall(kind))return null;
   for(const [j,w] of plan.walls.entries()){
    if(j===index||isInteriorFrontCutaway(plan,w)||(w[4]==='window-wall'||sidePaperWall(w[4])))continue;
    const [ax,az,bx,bz]=w,dx=bx-ax,dz=bz-az;
    if(Math.abs((X-x)*dx+(Z-z)*dz)>.001)continue;
    if(Math.abs((px-ax)*dz-(pz-az)*dx)>.001||((px-ax)*dx+(pz-az)*dz)<0||((px-bx)*dx+(pz-bz)*dz)>0)continue;
    const other=interiorWallMetrics(plan,w[4]);
    if(Math.abs(other.base-base)>1e-6||Math.abs(other.height-h)>1e-6)continue;
    // At a T joint the passing beam is uninterrupted. At a corner the
    // longitudinal beam owns the corner and its crosspiece butts into it.
    const endpoint=px===ax&&pz===az||px===bx&&pz===bz;
    return !endpoint||axis?-d*.5:d*.5;
   }
   return null;
  };
  const line=(y,t,depth,mat=beam)=>{
   const l=perpendicularJoint(x,z,depth)??extendL,r=perpendicularJoint(X,Z,depth)??extendR,v=(r-l)*.5;
   box(A+(c-a)/len*v,base+y,B+(d-b)/len*v,len+l+r,t,depth,mat,angle);
  };
  const postRanges=t=>{
   if(t===0||t===1){
    if(kind==='rail'&&axis&&perpendicularJoint(t===0?x:X,t===0?z:Z,.19)!==null)return [];
    let ranges=[[base,base+h]];
    for(const {w,j} of t===0?left:right){
     const other=interiorWallMetrics(plan,w[4]);
     if(sidePaperWall(w[4])||other.height<h-1e-6||other.height<=h+1e-6&&j>index)continue;
     const lo=other.base,hi=lo+other.height;
     ranges=ranges.flatMap(([a,b])=>hi<=a||lo>=b?[[a,b]]:[...(lo>a?[[a,lo]]:[]),...(hi<b?[[hi,b]]:[])]);
    }
    return ranges;
   }
   return [[base,base+h]];
  };
  // Different timber sections have a real stepped profile: the collar
  // envelops the upright, the rails terminate behind the upright face.
  const member=(t,y,H,width=.105,mat=beam,depth=.184)=>box(a+(c-a)*t,base+y,b+(d-b)*t,width,H,depth,mat,angle);
  const wallFoot=contactShadow();wallFoot.rotation.z=angle;wallFoot.position.set(A,base+.019,B);wallFoot.scale.set(len,.43,1);g.add(wallFoot);
  if(kind==='window-wall'){
   let cursor=x;
   const fill=(L,R,U,H)=>{const [X]=toWorld(plan,(L+R)/2,z);box(X,U+H/2,B,(R-L)*f,H,.12,wallFinish);};
   for(const [wi,aperture] of plan.windows.entries()){
    const {x:L,w,y:lo,h:height,cols,rows,kind}=aperture,R=L+w,lowY=lo*f,highY=(lo+height)*f;
    fill(cursor,L,0,h);fill(L,R,0,lowY);fill(L,R,highY,h-highY);
    const [X]=toWorld(plan,(L+R)/2,z),W=w*f,H=highY-lowY,Y=(highY+lowY)/2;
    const sharedL=plan.windows[wi-1]?.x+plan.windows[wi-1]?.w===L;
    const sharedR=plan.windows[wi+1]?.x===R;
    const trimL=sharedL?0:.09,trimR=sharedR?0:.09,trimW=W+trimL+trimR,trimX=X+(trimR-trimL)/2;
    box(X,Y,B-.115,W,H,.021,surface(kind==='paper'?'paper':'plaster',{paper:0xeadcb9,water:0x728e81,garden:0xb9c8b6}[kind]));
    if(kind==='garden'){
     const mat=gardenWindowMaterial();
     if(mat){const foliage=new T.Mesh(new T.PlaneGeometry(W,H),mat);foliage.name='room-window-foliage';foliage.position.set(X,Y,B-.087);wallGroup.add(foliage);}
    }
    if(kind==='water')for(let n=0;n<5;n++)box(X+(rnd(n)-.5)*W*.51,lowY+H*(n+1)/7,B-.071,W*.27,.012,.013,0xadba9e);
    for(let i=1;i<cols;i++)box(X+W*(i/cols-.5),Y,B+.015,.044,H,.09,beam);
    for(let i=1;i<rows;i++)box(X,lowY+H*i/rows,B+.015,W,.046,.076,beam);
    box(trimX,lowY-.021,B+.083,trimW,.066,.32,join);
    box(trimX,highY+.035,B+.04,trimW,.086,.24,beam);
    if(!sharedL)box(X-W*.5-.032,Y,B+.025,.091,H+.16,.20,join);
    box(X+W*.5+(sharedR?0:.032),Y,B+.025,sharedR?.128:.091,H+.16,.20,join);
    cursor=R;
   }
   fill(cursor,X,0,h);
   line(.065,.15,.18);line(.39,.05,.15,join);line(h,.155,.27);
   box(A,.205,B+.062,len,.387,.045,0x756958);
   const q=Math.max(2,Math.round(len/.29));
   for(let j=1;j<q;j++)box(a+(c-a)*j/q,.203,B+.091,.016,.344,.016,ink);
   const posts=interiorWindowPosts(plan,wall);wallGroup.userData.interiorWall.posts=posts;posts.forEach(j=>postRanges(j).forEach(([a,b])=>member(j,(a+b)*.5-base,b-a,.14)));
   if(teaHouseRoom(plan,instanceId)){
    // Same tea-shop sign style as the outside, hung in the clear back-wall bay above the cupboard.
    const [signX]=toWorld(plan,124,z);updateTeaSign=placeShopSigns(wallGroup,[{kind:'tea',x:signX,eaves:1.40,wallFront:B+.063,mount:.092,underEave:true}]);
    // A simple cloth hanging with a dango crest, using the branch's exterior
    // reddish-brown noren color. It replaces the anonymous abstract marks.
    const [u]=toWorld(plan,238,z);box(u,1.55,B+.10,.62,.83,.032,surface('fabric',0x7b433b));
    box(u,1.94,B+.13,.66,.044,.058,join);box(u,1.16,B+.13,.64,.035,.053,join);
    box(u,1.52,B+.139,.026,.52,.024,surface('wood',0xd6bb8e));
    for(let i=0;i<3;i++)smallOval(u,1.43+i*.14,B+.156,.065,.063,.013,surface('fabric',[0xd7bd94,0xe5d2a5,0xaeb582][i]));
   }else if(plan.id==='tea'){
    const [u]=toWorld(plan,238,z);box(u,1.55,B+.10,.62,.83,.032,0xaa895d);box(u,1.58,B+.123,.47,.65,.014,0xe1caa1);
    for(let i=0;i<3;i++)box(u+(i-1)*.105,1.56+.1*(i%2),B+.139,.032,.21-.03*i,.012,0x677454,-.2*i);
   }
   done();continue;
  }
  if(sidePaperWall(kind)){
   const aperture=plan.sideWindows?.find(w=>w.startCM===z&&w.endCM===Z),sill=(aperture?.sillCM??101)*f-base,top=(aperture?.topCM??178)*f-base;
   line(sill/2,sill,.13,wallFinish);
   // The infill ends inside the adjoining structural post, so its upper
   // cap cannot duplicate the post's exposed end grain.
   const cutL=left.length?.0585:0,cutR=right.length?.0585:0,v=(cutL-cutR)*.5;
   box(A+(c-a)/len*v,base+(top+h)/2,B+(d-b)/len*v,len-cutL-cutR,h-top,.13,wallFinish,angle);
   line((sill+top)/2,top-sill,.033,paperFinish);line(sill,.09,.21,join);line(top,.09,.21,join);
   const cols=aperture?.columns??5,rows=aperture?.rows??3;
   for(let j=0;j<=cols;j++)member(j/cols,(sill+top)/2,top-sill,.045,beam,.104);
   for(let j=1;j<rows;j++)line(sill+(top-sill)*j/rows,.032,.085,join);
   done();continue;
  }
  box(A,base+(h-.012)/2,B,len,h-.012,.095,kind==='shoji'||kind==='sawane-shoji'||kind==='fusuma'?paperFinish:wallFinish,angle);
  line(.025,.116,.20);line(h,.108,low?.19:.26);
  if(!low)line(h-.18,.037,.162,join);
  if(low)line(h*.55,.043,.125,join);
  const div=kind==='tokonoma-back'?1:Math.max(1,Math.ceil(len/((kind==='shoji'||kind==='sawane-shoji')?.55:1.45)));
  for(let i=0;i<=div;i++){
   const q=i/div;
   const ranges=postRanges(q);
   for(const [a,b] of ranges)member(q,(a+b)*.5-base,b-a,i===0||i===div?.117:.055,i===0||i===div?beam:join);
   if(!low&&i%2===0&&kind!=='shoji'&&ranges.some(([a,b])=>a<=base+h-.255&&b>=base+h-1e-6))member(q,h-.12,.27,.16,beam,.214);
  }
  // The actual dirt-floor side walls keep their full height; the low timber
  // boards protect the plaster from water and tools in a working farmhouse.
  if(plan.id==='sawane-home'&&kind==='side'&&((x===12&&X===12)||(z===12&&Z===12&&X<=265))){
   line(.18,.34,.135,surface('plank',0x82684b));line(.365,.045,.17,join);
   const n=Math.max(1,Math.round(len/.24));for(let j=1;j<n;j++)member(j/n,.18,.31,.016,surface('wood',0x65533e),.149);
  }
  if(plan.id==='tea'&&kind==='side'){
   // Working-room timber wainscot, aligned with the existing window-wall panels.
   line(.20,.365,.135,surface('plank',0x82664c));line(.39,.045,.153,join);
   const q=Math.max(1,Math.round(len/.30));for(let i=1;i<q;i++)member(i/q,.20,.34,.018,beam,.149);
  }
  if(kind==='shoji'||kind==='sawane-shoji'||kind==='fusuma'){
   const n=(kind==='shoji'||kind==='sawane-shoji')?5:2;
   for(let i=1;i<=n;i++)line(i*h/(n+1),.027,.116,join);
   if(kind==='fusuma'){line(h*.30,.34,.114,0xb3a785);member(.72,h*.48,.075,.052,ink);}
   if((kind==='shoji'||kind==='sawane-shoji')&&axis)line(.10,.203,.115,0x83765e);
  }
  done();
 }
 const dish=(x,y,z,s=1)=>{round(x,y+.032*s,z,.19*s,.048*s,.145*s,surface('clay',0x534a3e));round(x,y+.068*s,z,.145*s,.021*s,.127*s,surface('clay',0xe1d1ae));};
 const apron=(x,y,z,w,d,h)=>{box(x,y+h-.09,z+d*.39,w*.88,.115,.048,join);box(x+w*.405,y+h-.09,z,.047,.115,d*.86,join);};
 const cup=(x,y,z,s=1)=>{round(x,y+.067*s,z,.077*s,.13*s,.077*s,0x9b9873);round(x,y+.133*s,z,.059*s,.011*s,.059*s,0x4b4a2b);};
 for(const [type,x,z,w,d,y] of roomMerchandiseProps(plan,zone,instanceId)){
  const [X,Z]=toWorld(plan,x+w/2,z+d/2),Y=y*f+.02,W=w*f,D=d*f;
  const shadow=contactShadow();shadow.position.set(X,Y+.005,Z);shadow.scale.set(W*1.25,D*1.35,1);g.add(shadow);
  if(renderInteriorProp({type,X,Y,Z,W,D,plan,box,round,oval,smallOval,lathe,curve,surface,zone,instanceId}))continue;
  if(type==='hermit-tokonoma'){
   const back=Z-D*.5,platform=.145;
   // Raised alcove of real wood, not a texture painted on the tatami.
   box(X,Y+platform*.5,Z,W,platform,D,surface('plank',0x896849));
   box(X,Y+platform+.027,Z,W,.054,D,surface('wood',0x8f6d4d));
   box(X,Y+.07,Z+D*.5+.012,W+.024,.13,.075,beam);
   // Quiet plain cloth mounting and individual woven paper art plane.
   // Forward offsets and distinct thicknesses prevent overlapping faces.
   box(X,Y+1.24,back+.104,.64,1.24,.022,surface('fabric',0x897f64));
   box(X,Y+1.73,back+.107,.65,.23,.025,surface('fabric',0x686b60));
   box(X,Y+.77,back+.107,.65,.13,.025,surface('fabric',0x686b60));
   box(X,Y+1.873,back+.12,.71,.035,.048,join);
   box(X,Y+.60,back+.127,.72,.04,.055,beam);
   curve(X,Y,back+.10,[[-.31,1.89,0],[0,2.015,0],[.31,1.89,0]],[.008,.008,.008],surface('fabric',0x6f5840));
   const scroll=new T.Mesh(new T.PlaneGeometry(.515,.82),hermitScrollMaterial());
   scroll.name='hermit-ink-scroll';scroll.position.set(X,Y+1.235,back+.132);scroll.receiveShadow=true;mount.add(scroll);
   // A restrained ceramic single-branch flower arrangement at the side.
   const vx=X-W*.32,vz=Z+.085,vy=Y+platform+.054;
   lathe(vx,vy,vz,.16,.34,.16,[[0,0],[.50,0],[.59,.08],[.92,.36],[.85,.68],[.50,.83],[.42,.92],[.49,1],[.36,1],[.31,.88]],surface('clay',0x7c7968));
   curve(vx,vy+.31,vz,[[0,0,0],[-.018,.13,-.03],[.06,.29,-.047],[.16,.49,-.075]],[.012,.010,.007,.002],surface('wood',0x68533c));
   curve(vx,vy+.31,vz,[[.02,.17,-.015],[-.13,.28,.014],[-.20,.39,.024]],[.008,.005,.002],surface('wood',0x756248));
   curve(vx,vy+.31,vz,[[.075,.31,-.05],[.21,.39,-.03],[.26,.40,-.03]],[.006,.004,.002],surface('wood',0x756248));
   for(const [a,b,c] of [[.162,.49,-.075],[-.20,.39,.024],[-.128,.28,.014],[.21,.39,-.03],[.075,.31,-.05]]){
    smallOval(vx+a,vy+.31+b,vz+c,.022,.017,.020,surface('clay',0xe3d8b7));
    smallOval(vx+a+.014,vy+.31+b+.011,vz+c+.004,.012,.014,.011,surface('clay',0xcfb89b));
   }
  }else if(type==='hermit-cushion'){
   const cloth=surface('fabric',0x987565);
   box(X,Y+.044,Z,W*.96,.08,D*.91,cloth);
   oval(X,Y+.081,Z,W*.455,.054,D*.438,cloth);
   // Seam at the cushion's edge and small corner ties.
   for(const a of [-1,1])for(const b of [-1,1]){
    const u=X+a*W*.46,v=Z+b*D*.43;
    curve(u,Y+.038,v,[[0,0,0],[a*.025,-.002,b*.025],[a*.041,-.005,b*.040]],[.012,.009,.004],surface('fabric',0x7d5b4c));
   }
  }else if(type==='hermit-tea-tray'){
   const rr=Math.min(W,D)*.47;
   round(X,Y+.026,Z,rr,.052,rr,surface('wood',0x73513b));
   round(X,Y+.055,Z,rr*.90,.018,rr*.90,surface('wood',0x9a7452));
   const tx=X+rr*.22,tz=Z-rr*.24;
   lathe(tx,Y+.07,tz,.10,.145,.10,[[0,0],[.52,0],[.74,.09],[.93,.40],[.84,.70],[.55,.93],[.50,1],[.37,1]],surface('clay',0x8f856f));
   oval(tx,Y+.214,tz,.086,.031,.086,surface('clay',0x948974));
   smallOval(tx,Y+.245,tz,.025,.018,.025,surface('clay',0x746753));
   curve(tx,Y+.12,tz,[[-.07,0,0],[-.12,.02,0],[-.16,.07,0]],[.037,.027,.017],surface('clay',0x8f856f));
   curve(tx,Y+.13,tz,[[.065,.01,0],[.14,.05,0],[.15,-.026,0],[.07,-.042,0]],[.020,.016,.016,.019],surface('clay',0x746753));
   cup(X-rr*.38,Y+.07,Z+rr*.29,.65);
  }else if(type==='lantern'){
   box(X,Y+.076,Z,.27,.14,.27,stone);box(X,Y+.175,Z,.18,.075,.18,ink);
   box(X,Y+.277,Z,.155,.14,.155,0xe6c594);box(X,Y+.376,Z,.24,.068,.24,beam);
   box(X,Y+.424,Z,.155,.055,.153,join);
   for(const a of [-1,1])for(const b of [-1,1])box(X+a*.083,Y+.28,Z+b*.083,.022,.19,.022,beam);
  }else if(type==='counter'||type==='shelf'||type==='display'){
   const h=type==='counter'?.88:type==='shelf'?1.45:.65;
   const cut=type==='shelf'?3:1;
   box(X,Y+h*.47,Z-.018,W*.94,h*.86,D*.82,lacquer);
   box(X,Y+.073,Z,W*.98,.14,D*.92,beam);
   for(let i=0;i<cut;i++)box(X,Y+h*(i+1)/cut,Z,W,.062,D,join);
   box(X,Y+h+.043,Z,W*1.04,.072,D*1.09,0xb3946e);
   const n=Math.max(2,Math.round(W/.42));
   for(let k=0;k<n;k++){
    const a=X+W*(k+.5-n/2)/n;
    box(a,Y+h*.45,Z+D*.43,W/n-.028,h*.65,.033,k%3===0?0x856849:0x745941);
    if(type==='counter'||type==='display')box(a,Y+h*.68,Z+D*.451,W/n*.62,.027,.022,join);
    if(type==='shelf'&&k%2)round(a,Y+h*.49,Z+D*.47,.027,.033,.027,0xa18b64);
   }
   for(const u of [-1,1])box(X+u*W*.46,Y+h*.48,Z+D*.445,.074,h*.93,.10,beam);
   if(type==='counter'&&plan.id==='tea'&&!goods){for(let i=0;i<4;i++){const x=X+W*(.12*i-.28);dish(x,Y+h+.04,Z);for(let j=0;j<3;j++)oval(x+(j-1)*.067,Y+h+.11,Z,.041,.041,.041,[0xcab275,0xdebfa4,0xa8a67c][i%3]);}}
   if(type==='counter'&&goods){for(let i=0;i<4;i++){const u=X+W*(i-1.5)*.19;box(u,Y+h+.09,Z,.21,.11,.17,surface('fabric',[0xc3aa7b,0xa49b84,0xad8a6a,0x8d9e91][i]));box(u,Y+h+.15,Z,.026,.018,.18,join);}}
   if(type==='counter'&&plan.id==='inn'){box(X+W*.23,Y+h+.065,Z,.32,.08,.23,0xbdac8e);round(X-W*.27,Y+h+.13,Z,.105,.16,.105,0x907459);}
   if(type==='shelf')for(let i=0;i<5;i++)round(X+W*(i-2)*.17,Y+h*.68,Z+D*.26,.105,.14,.10,i%2?0xc7b291:0x847d63);
  }else if(type==='armory-armor'||type==='armory-swords'){
   // Same display arrangement as the accepted gear-study: the left bay has
   // lacquered lamellar armor, the right bay holds sheathed swords.
   const hi=type==='armory-armor'?1.58:1.47;
   box(X,Y+hi*.46,Z-D*.42,W,hi*.90,.08,lacquer);
   for(const a of [-1,1])box(X+a*W*.47,Y+hi*.50,Z,.095,hi,D,beam);
   box(X,Y+.10,Z,W,.20,D,beam);box(X,Y+.23,Z,W*.98,.07,D,rim);
   box(X,Y+hi,Z-D*.28,W*1.04,.088,D*.45,rim);
   if(type==='armory-armor'){
    box(X,Y+.28,Z,W*.96,.052,D*.86,0x56636b);
    for(let i=0;i<3;i++){
     const u=X+(i-1)*W*.30,k=[0x80583c,0x455e72,0x515f51][i],trim=[0xb39159,0x9eafb0,0x929879][i];
     box(u,Y+.34,Z,.43,.10,.42,0x71523b);
     box(u,Y+.66,Z,.29,.56,.22,k);
     for(let j=0;j<5;j++){
      const yy=Y+.44+j*.089;
      box(u,yy,Z+.127,.30,.074,.025,k);
      for(const side of [-1,1])box(u+side*.091,yy,Z+.143,.014,.067,.015,trim);
     }
     for(const side of [-1,1])for(let j=0;j<3;j++)box(u+side*(.19+j*.014),Y+.86-j*.08,Z+.004,.16,.079,.25,k,side*.045);
     for(const side of [-1,1])box(u+side*.10,Y+.37,Z+.105,.15,.20,.13,k);
     oval(u,Y+1.11,Z,.153,.14,.146,k);
     box(u,Y+1.015,Z+.113,.24,.048,.11,trim);
     for(const side of [-1,1])box(u+side*.139,Y+.999,Z,.035,.105,.19,k);
    }
   }else{
    for(let j=0;j<3;j++){
     const h=Y+.40+j*.37;
     box(X,h-.084,Z,W*.92,.06,D*.83,0x5c676b);
     for(const side of [-1,1])box(X+side*W*.25,h+.018,Z,.064,.14,D*.31,beam);
     box(X-W*.09,h+.122,Z+.03,W*.70,.072,.08,[0x443e3a,0x926446,0x514d56][j],-.015);
     box(X+W*.27,h+.122,Z+.03,.043,.103,.11,0xa48956);
     box(X+W*.36,h+.122,Z+.03,W*.16,.06,.067,0x534234);
     for(let k=0;k<4;k++)box(X+W*.29+k*W*.035,h+.122,Z+.064,.020,.057,.012,0xc2ad83);
    }
   }
  }else if(type==='armory-fitting'){
   for(const a of [-1,1])for(const b of [-1,1])box(X+a*W*.38,Y+.18,Z+b*D*.34,.073,.36,.071,beam);
   box(X,Y+.40,Z,W,.073,D,rim);
   for(let j=0;j<3;j++)for(let k=0;k<2;k++){
    const a=X+(j-1)*W*.29+(k-.5)*.10,tint=[0x6a4e36,0x526776,0x6d7770][j];
    box(a,Y+.47,Z+.02,.11,.078,.25,surface('fabric',tint));
    for(let n=0;n<3;n++)box(a,Y+.53,Z-.065+n*.068,.10,.041,.054,surface('metal',0x9c967f));
    box(a,Y+.55,Z+.104,.108,.033,.028,surface('wood',0x594831));
   }
  }else if(type==='futon'){
   box(X,Y+.052,Z,W,.104,D,surface('fabric',0xc4b9a0));
   box(X,Y+.113,Z+D*.055,W*.98,.069,D*.78,surface('fabric',0x827c70));
   box(X,Y+.151,Z-D*.27,W*.95,.053,D*.12,surface('fabric',0x99917e));
   oval(X,Y+.175,Z-D*.37,W*.32,.063,D*.087,surface('fabric',0xe4d4b5));
   for(let i=1;i<=3;i++)box(X,Y+.15,Z+D*(i*.15-.20),W*.83,.013,.016,surface('fabric',0x9e9584));
   for(const side of [-1,1])box(X+side*W*.43,Y+.154,Z+D*.076,.026,.015,D*.66,0x686256);
  }else if(type==='goods-crate'){
   const high=.48;box(X,Y+high*.5,Z,W*.97,high,D*.97,surface('wood',0x816343));box(X,Y+high,Z,W*.99,.048,D*.99,rim);for(const k of [-1,1])box(X+k*W*.32,Y+high*.5,Z+D*.49,.053,high*.94,.022,join);
  }else if(type==='storageJar'){
   oval(X,Y+.25,Z,W*.46,.25,D*.46,0x92704e);round(X,Y+.47,Z,W*.24,.16,D*.24,0x826148);round(X,Y+.558,Z,W*.28,.04,D*.28,0xb18a61);round(X,Y+.58,Z,W*.20,.018,D*.20,0x4c3a2a);
  }else if(type==='grill'||type==='stove'||type==='pot'||type==='washTub'){
   if(type==='grill'){
    box(X,Y+.29,Z,W,.58,D,0x665043);box(X,Y+.584,Z,W*.94,.04,D*.95,0x383332);
    for(let n=1;n<6;n++)box(X+W*(n/6-.5),Y+.62,Z,.025,.025,D*.92,0xa49073);
    for(let n=0;n<3;n++)oval(X+(n-1)*.16,Y+.66,Z,.038,.04,.055,0xe2ae68);
   }else{
    round(X,Y+.24,Z,W*.46,.48,D*.46,type==='washTub'?0x82674c:0x6c6558);round(X,Y+.486,Z,W*.41,.032,D*.41,type==='washTub'?0x798e80:0x454543);
    if(type==='washTub')for(const j of [.12,.33])round(X,Y+j,Z,W*.465,.031,D*.465,0xa88a68);
   }
  }else if(['table','tea-table','goods-table','roundMeal','bench','net'].includes(type)){
   const h=type==='bench'?.38:type==='net'?.74:.39;
   for(const i of [-1,1])for(const j of [-1,1])box(X+i*W*.39,Y+h*.45,Z+j*D*.36,.065,h*.9,.068,beam);
   if(type==='roundMeal'){round(X,Y+h-.037,Z,W*.46,.082,D*.46,join);round(X,Y+h,Z,W*.5,.061,D*.5,rim);}
   else{apron(X,Y,Z,W,D,h);box(X,Y+h,Z,W,.069,D,rim);box(X,Y+h-.034,Z,W*.98,.025,D*.97,join);}
   if(type==='net'){for(let i=0;i<9;i++){box(X+W*(i/9-.45),Y+h+.046,Z,.012,.014,D*.86,0xc6aa80);if(i<6)box(X,Y+h+.05,Z+D*(i/6-.42),W*.86,.014,.012,0xb49d78);}}
   else if(type==='goods-table'){for(let i=0;i<3;i++){const u=X+W*(i-1)*.23;box(u,Y+h+.095,Z,.18,.11,.14,surface('fabric',[0xc2ab83,0x8ea082,0xb68f65][i]));box(u,Y+h+.15,Z,.022,.014,.15,join);}}
   else if(type!=='bench'){dish(X,Y+h+.06,Z);cup(X+W*.24,Y+h+.06,Z,.85);}
  }else if(type==='kitchen'||type==='hearth'){
   const high=type==='kitchen'?.44:.16;
   box(X,Y+high*.5,Z,W,high,D,0x6e6555);
   box(X,Y+high+.018,Z,W*.71,.044,D*.73,0x4c473c);
   for(let i=0;i<7;i++)oval(X+W*(rnd(i)-.5)*.45,Y+high+.037,Z+D*(rnd(i+29)-.5)*.45,.045,.027,.055,[0x544238,0x725643,0xa06542][i%3]);
   const rx=Math.min(W,D)*.18;
   round(X-W*.07,Y+high+.12,Z,rx,.16,rx,ink);oval(X-W*.07,Y+high+.204,Z,rx*.81,.045,rx*.81,0x716f60);
   box(X-W*.07,Y+high+.245,Z,.042,.041,.045,ink);
  }else if(type==='loom'){
   const timber=0x634b36,cloth=0xa79d80;
   for(const a of [-1,1]){
    for(const b of [-1,1])box(X+a*W*.43,Y+.65,Z+b*D*.37,.088,1.30,.081,timber);
    box(X+a*W*.43,Y+.82,Z,.079,.082,D*.84,join);
   }
   for(const b of [-1,1])box(X,Y+1.23,Z+b*D*.37,W*.92,.092,.067,timber);
   box(X,Y+.72,Z,W*.77,.045,D*.66,cloth);
   for(let i=0;i<19;i++)box(X+W*(i/24-.375),Y+.749,Z,.009,.009,D*.73,i%4?0xc2af88:0x5b6872);
   round(X,Y+.715,Z+D*.32,W*.39,.065,.071,join);
  }else if(type==='cloth'||type==='thread'||type==='spools'){
   box(X,Y+.21,Z,W,.42,D,lacquer);
   for(let i=0;i<3;i++)box(X+W*(i-1)*.27,Y+.47,Z,D*.10+W*.19,.095,D*.67,[0x69747d,0xa1907e,0xbeb393][i]);
  }else if(type==='screen'){
   for(let i=0;i<3;i++){const a=i%2?.26:-.23;box(X+W*(i/3-.33),Y+.58,Z,W/3,1.16,.044,0xbda785,a);box(X+W*(i/3-.33),Y+1.16,Z,W/3,.045,.065,beam,a);}
  }else if(type==='oars'||type==='gearRack'){
   box(X,Y+.53,Z,W*.84,1.06,D*.43,0x79583e);
   for(let i=0;i<3;i++)box(X+W*(i/3-.33),Y+.45,Z+D*.24,.055,.85,.055,0xb39570);
  }else{
   box(X,Y+.2,Z,W,.4,D,lacquer);box(X,Y+.41,Z,W*1.04,.06,D*1.04,rim);
   for(const a of [-1,1])box(X+a*W*.385,Y+.21,Z+D*.51,.043,.37,.025,join);
   box(X,Y+.267,Z+D*.53,.10,.057,.042,ink);
   for(const side of [-1,1])box(X+side*W*.31,Y+.325,Z+D*.525,.036,.027,.024,surface('metal',0xb59961));
   if(type==='floatbox')for(let i=0;i<4;i++)oval(X+W*(i*.23-.34),Y+.47,Z,.09,.085,.08,0xc8a87d);
  }
 }
 if(plan.stones)for(const [x,z] of plan.stones){const [X,Z]=toWorld(plan,x,z);oval(X,.025,Z,.28,.066,.16,stone);}
 const pine=mountInteriorPine(g,plan,treeAtlas);if(pine)pine.traverse(o=>{if(o.userData.updateOccludingCanopy)canopies.push(o);});else if(plan.tree){const [X,Z]=toWorld(plan,...plan.tree.slice(0,2));round(X,.51,Z,.18,1.02,.16,beam);}
 // A frame is an architectural object in its own right: retain its
 // posts and lintel, but register that whole object in the same room-wide
 // line-of-sight occlusion path as walls. The sill stays solid and opaque.
 const doorFrame=(id,draw)=>{
  const group=new T.Group();group.name=plan.id+'-interior-doorframe-'+id;g.add(group);mount=group;
  draw();wallStats.push(finishInteriorBatch(group));wallGroups.push(group);mount=g;
 };
 const thresholds={inn:plan.id==='inn'?[plan.entry[0],plan.entry[0]+plan.entry[2],plan.entry[1]+1]:null,tea:[72,172,268],gear:[157,260,264],home:[plan.door?.[0],plan.door?.[1],244]};
 if(plan.id==='sawane-home'){
  // Actual door frames, full height and open widths from the approved plan.
  for(const [a,b,z,y] of [[70,188,468,0],[292,462,468,.35],[326,442,225,.35]]){
   const [X,Z]=toWorld(plan,(a+b)/2,z),w=(b-a)*f;
   // The real passage remains open. At the cutaway facade only its sill is
   // drawn; the internal bedroom frame still has full physical height.
   if(!isInteriorFrontCutaway(plan,[a,z,b,z,'front']))doorFrame('bedroom',()=>{
    box(X,y+1.88,Z,w+.12,.13,.16,beam);
    for(const x of [a,b]){const [u]=toWorld(plan,x,z);box(u,y+.91,Z,.09,1.82,.12,beam);}
   });
   box(X,y+.015,Z,w,.035,.15,join);
  }
  doorFrame('raised-living',()=>{
   const [X,Z]=toWorld(plan,265,337);box(X,2.25,Z,.13,.13,1.18,beam);
   for(const z of [278,396]){const [u,v]=toWorld(plan,265,z);box(u,1.13,v,.10,2.25,.10,beam);}
  });
  // The left-slid entrance leaf belongs to the cutaway facade and is not drawn.
 }else{
  const [x0,x1,z0]=thresholds[plan.id]??[...plan.door,plan.entry[1]];
  for(const x of [x0,x1]){
   const [X,Z]=toWorld(plan,x,z0);
   const y=plan.level(x,z0-4)*f;
   // Retain original entry endpoints as ground-level stones.
   box(X,y+.032,Z,.195,.062,.207,stone);
  }
 }
 const wallFade=createForegroundClearance(wallGroups,{soft:true,samples:INTERIOR_OCCLUSION_HEIGHTS});
 const stats=finishInteriorBatch(g);for(const q of wallStats){stats.source+=q.source;stats.batches+=q.batches;stats.triangles+=q.triangles;}
 const height=(x,z)=>plan.level(x/plan.scale+plan.origin[0],z/plan.scale+plan.origin[1])*plan.scale;
 return {stats,update(t,hero=null,cam=null,companions=[]){updateTeaSign?.();for(const water of waters)updateRegionalWater(water,t,true);for(const fish of fishUpdates)fish(t);if(cam&&hero){
  cam.updateMatrixWorld();wallFade(t,cam,[hero,...companions],height);
  for(const canopy of canopies)canopy.userData.updateOccludingCanopy(hero,cam,companions[0]??null);
 }}};
}
async function staffArt(ref,approachBow,profile){
 const png=ref.counterAtlas??ref.single??ref.atlas+'.png';
 let image=await new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=new URL(png,import.meta.url).href;});
 if(profile){const atlas=document.createElement('canvas');atlas.width=image.width;atlas.height=image.height;const ctx=atlas.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,0,0);const pixels=ctx.getImageData(0,0,atlas.width,atlas.height);tintStaffAtlas(pixels.data,atlas.width,atlas.height,profile);ctx.putImageData(pixels,0,0);image=atlas;}
 let map,motion,paint;
 if(ref.counterAtlas){
  const c=document.createElement('canvas');c.width=96;c.height=144;const ctx=c.getContext('2d');map=new T.CanvasTexture(c);
  let row=-1;
  paint=pose=>{if(row===pose.row)return;row=pose.row;ctx.clearRect(0,0,96,144);ctx.drawImage(image,0,row*144,96,144,0,0,96,144);map.needsUpdate=true;};
  motion={reset(){row=-1;},greet(){},update(guest){return {row:merchantPose({x:guest.x,y:guest.z}),col:0};}};
  paint({row:0});
 }else if(ref.atlas){
  const a=await fetch(new URL(ref.atlas+'.json',import.meta.url)).then(r=>{if(!r.ok)throw Error('店員のモーションを読み込めませんでした');return r.json();});
  const c=document.createElement('canvas'),[w,h]=a.size;
  c.width=w;c.height=h;const g=c.getContext('2d');map=new T.CanvasTexture(c);
  let col=-1,row=-1;
  paint=(pose)=>{
   if(col===pose.col&&row===pose.row)return;
   ({col,row}=pose);g.clearRect(0,0,w,h);g.drawImage(image,col*w,row*h,w,h,0,0,w,h);map.needsUpdate=true;
  };
  motion=staffMotion(a,ref,approachBow);
  paint(motion.update(ref,0,0,false));
 }else map=image instanceof HTMLCanvasElement?new T.CanvasTexture(image):new T.Texture(image);
 map.colorSpace=T.SRGBColorSpace;map.needsUpdate=true;
 return {map,motion,paint};
}
// The camera pitches down but staff stand vertically. A fully camera-facing sprite
// leans into furniture behind it, letting the depth buffer cut through the hair.
const staffPlane=new T.PlaneGeometry(1,1).translate(0,.5-.083,0);
export function staffBillboard(map,yaw,elevation){
 const staff=new T.Mesh(staffPlane,new T.MeshBasicMaterial({map,alphaTest:.28,depthWrite:true}));
 staff.rotation.y=yaw;
 staff.scale.set(1.38,2.07/Math.cos(elevation),1);
 return staff;
}
export async function addStaff(scene,plan,yaw,elevation,{zone='lake',instanceId=null}={}){
 const members=await Promise.all(roomStaffEntries(plan,zone,instanceId).map(async (ref,index)=>{
  const profile=roomStaffProfile(zone,instanceId,plan.id,index);
  const {map,motion,paint}=await staffArt(ref,plan.id==='tea',profile);
  const m=staffBillboard(map,yaw,elevation);
  m.name='room-staff-'+(profile?.id??plan.id+':'+index);
  const [x,z]=toWorld(plan,ref.x,ref.z);m.position.set(x,plan.level(ref.x,ref.z)*plan.scale,z);scene.add(m);
  return {motion,paint};
 }));
 const animated=members.filter(m=>m.motion);
 return {
  reset(){for(const {motion} of animated)motion.reset();},
  greet(guest,now){for(const {motion} of animated)motion.greet(guest,now);},
  update(guest,now,dt,serviceReady){
   let state;
   for(const {motion,paint} of animated){state=motion.update(guest,now,dt,serviceReady);paint(state);}
   return state??null;
  },
 };
}
