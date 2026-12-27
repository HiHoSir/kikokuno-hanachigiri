import {createForegroundClearance} from './foreground-clearance.mjs?v=foregroundUnity1';
// Shared main field, native Three.js geography and the existing Sawane water / plant family.
import * as T from './assets/three.mjs';
import {meshData,face,geometryFor,inkRockLibrary,placeLibrary} from './ink-props.mjs?v=rockPaint1';
import {celMaterial} from './toon.mjs';
import {regionalWoodland} from './sawane-regional-tree.mjs?v=windWeather1';
import {createRegionalWater,paintRegionalDepth,updateRegionalWater} from './sawane-water-surface.mjs?v=waterPresence2';
import {bindDaylightWater} from './daylight-sky.mjs?v=waterSky1';
import {waterFinish} from './nature-polish.mjs?v=waterSky1';
import {FOREST_STREAM,FOREST_BRIDGE,FOREST_SITES,FOREST_SACRED,forestBridgeHeight,forestRoadAt,forestStreamAt} from './forest-region.mjs?v=forestTerrain1';
const C=x=>new T.Color(x),quad=(g,a,b,c,d,col)=>{face(g,a,b,c,col);face(g,a,c,d,col);};
const wood=celMaterial({vertexColors:true,side:T.DoubleSide});
const mesh=(g,name)=>{const m=new T.Mesh(geometryFor(g),wood);m.name=name;return m;};
function box(g,x,y,z,w,h,d,col){
 const a=[x-w/2,y,z-d/2],b=[x+w/2,y,z-d/2],c=[x+w/2,y,z+d/2],e=[x-w/2,y,z+d/2],A=[a[0],y+h,a[2]],B=[b[0],y+h,b[2]],D=[c[0],y+h,c[2]],E=[e[0],y+h,e[2]];
 for(const [i,j,k,l,f] of [[A,E,D,B,1.06],[a,b,B,A,.83],[b,c,D,B,.91],[c,e,E,D,1],[e,a,A,E,.87]])quad(g,i,j,k,l,C(col).multiplyScalar(f));
}
function ribbon(points,start,end,width,fall,ground){
 const pos=[],rgb=[],uv=[],idx=[],ps=points.slice(start,end+1),color=C(fall?0x80b9bd:0x6caeac);
 for(let i=0;i<ps.length-1;i++){
  const a=ps[i],b=ps[i+1],dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz)||1,count=Math.max(1,Math.ceil(Math.hypot(dx,dz,b.y-a.y)/.28));
  const n=[dz/L,-dx/L];
  for(let j=0;j<=count;j++){
   const t=j/count;if(i>0&&j===0)continue;
   const x=a.x+dx*t,z=a.z+dz*t,y=a.y+(b.y-a.y)*t+.025;
   const row=pos.length/3;
   for(let k=0;k<=6;k++){const u=k/6,w=(u*2-1)*width;
    pos.push(x+n[0]*w,y,z+n[1]*w);rgb.push(color.r,color.g,color.b);uv.push(u,(i+t)*1.7);
    if(row>=7&&k>0)idx.push(row-7+k-1,row+k-1,row-7+k,row+k-1,row+k,row-7+k);
   }
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeBoundingSphere();
 return g;
}
function rootBranch(data,points,radii,color){
 const rings=[],steps=12;
 for(let i=0;i<points.length;i++){
  const p=new T.Vector3(...points[i]),a=new T.Vector3(...points[Math.max(0,i-1)]),b=new T.Vector3(...points[Math.min(points.length-1,i+1)]),d=b.sub(a).normalize(),u=new T.Vector3(0,1,0).cross(d).normalize();
  if(u.lengthSq()<.01)u.set(1,0,0);const v=d.clone().cross(u).normalize();
  rings.push(Array.from({length:steps},(_,j)=>{const ang=j*2*Math.PI/steps,r=radii[i]*(1+.08*Math.sin(j*2.3+i));return p.clone().addScaledVector(u,r*Math.cos(ang)).addScaledVector(v,r*Math.sin(ang)).toArray();}));
 }
 for(let i=1;i<rings.length;i++)for(let j=0;j<steps;j++)quad(data,rings[i-1][j],rings[i-1][(j+1)%steps],rings[i][(j+1)%steps],rings[i][j],C(color).multiplyScalar(.9+.10*Math.sin(j*2.1+i*.3)));
}
export function mountForestLandscape(scene,root,{atlas,ground,convert=p=>p,unconvert=p=>p,soft=false}){
 const group=new T.Group();group.name='shizukumori-landmarks';root.add(group);
 const stream=FOREST_STREAM.points,fall=FOREST_STREAM.fallIndex;
 const brookMat=createRegionalWater('brook',new T.Vector3(-22,28,14),{clearShallows:true,springClarity:true});
 const fallMat=createRegionalWater('spring',new T.Vector3(-22,28,14));
 for(const [a,b,name] of [[0,fall,'forest-upper-stream'],[fall+1,stream.length-1,'forest-lower-stream']]){
  const m=waterFinish(new T.Mesh(ribbon(stream,a,b,FOREST_STREAM.width*.87,false,ground),brookMat),'brook',(x,z,y)=>Math.max(0,y-ground({x,z})));
  m.name=name;m.renderOrder=2;paintRegionalDepth(m);group.add(m);
 }
 const falling=new T.Mesh(ribbon(stream,fall,fall+1,FOREST_STREAM.width*.84,true,ground),fallMat);falling.name='forest-waterfall';falling.renderOrder=3;group.add(falling);
 // Real footbridge on the approved northern spur. Its deck and walking
 // function share the same height, slope, width and along-axis.
 const b=FOREST_BRIDGE,g=meshData(),n=Math.ceil(b.halfLength*2/.25);
 for(let i=0;i<n;i++){const x=-b.halfLength+(i+.5)*2*b.halfLength/n,y=b.slope*x;box(g,x,y-.13,0,b.halfLength*2/n-.008,.13,b.halfWidth*2,0x9f7d54+(i%3)*0x040302);}
 for(const side of [-1,1])for(let i=0;i<5;i++){
  const x=-b.halfLength+.14+i*(b.halfLength*2-.28)/4,y=b.slope*x;
  box(g,x,y-.14,side*(b.halfWidth-.09),.13,.77,.13,0x725335);
  if(i<4)for(let k=0;k<7;k++){const a=x+k*(b.halfLength*2-.28)/28,dy=b.slope*a;box(g,a+.10,dy+.47,side*(b.halfWidth-.09),.22,.11,.11,0x8e6c47);}
 }
 const bridge=mesh(g,'forest-stream-footbridge');bridge.position.set(b.at.x,b.at.y,b.at.z);bridge.rotation.y=-Math.atan2(b.uz,b.ux);group.add(bridge);
 // Sacred tree is a real regional canopy plus a thick weathered root
 // system. The dedicated small shrine is not a reused private house.
 const S=FOREST_SACRED.tree,sy=ground(S),actual=convert(S);
 const tree=atlas&&regionalWoodland([{x:actual.x,y:sy,z:actual.z,kind:'maple',sx:10.4,sy:10.2,sz:10.4,angle:.7}],atlas,'forest-sacred-canopy',{height:(x,z)=>ground(unconvert({x,z}))});
 if(tree){tree.traverse(n=>{if(n.userData.canopyCameraFacing)n.userData.canopyCameraFacing.value=1;});scene.add(tree);}
 const roots=meshData();for(let i=0;i<8;i++){
  const a=i*Math.PI/4+.11+.19*Math.sin(i*2.7),r=i%2?1.76:2.04,dx=Math.cos(a),dz=Math.sin(a);
  const x=S.x+dx*r,z=S.z+dz*r,Y=ground({x,z});
  rootBranch(roots,[[S.x+dx*.22,sy+.47,S.z+dz*.22],[S.x+dx*.65,ground({x:S.x+dx*.65,z:S.z+dz*.65})+.30,S.z+dz*.65],[S.x+dx*1.28,ground({x:S.x+dx*1.28,z:S.z+dz*1.28})+.16,S.z+dz*1.28],[x,Y+.015,z]],[.28,.25,.16,.018],i%3===0?0x6f6b41:0x71563a);
 }
 if(!tree){
  rootBranch(roots,[[S.x,sy-.1,S.z],[S.x+.12,sy+1.5,S.z-.06],[S.x-.16,sy+3.8,S.z+.08],[S.x+.22,sy+6.1,S.z]],[.75,.63,.48,.28],0x73543b);
  for(const [dx,dz,h] of [[0,0,7.9],[-1.7,0,7.0],[1.7,.5,7.2],[0,-1.75,7.1]]){
   const canopy=new T.Mesh(new T.IcosahedronGeometry(2.2,1),new T.MeshLambertMaterial({color:0x617a43,flatShading:false}));canopy.position.set(S.x+dx,sy+h,S.z+dz);canopy.scale.y=.68;group.add(canopy);
  }
 }
 const rootMesh=mesh(roots,'forest-sacred-tree-roots');group.add(rootMesh);
 const q=FOREST_SACRED.shrine,y=ground(q),h=meshData();
 box(h,q.x,y-.15,q.z,1.88,.45,1.38,0x7e8070);box(h,q.x,y+.29,q.z,1.32,.72,.96,0x7d5438);
 for(const side of [-1,1]){box(h,q.x+side*.54,y+.31,q.z+.54,.12,.89,.13,0x9b714d);box(h,q.x+side*.28,y+.38,q.z+.55,.51,.55,.055,0x46382e);}
 const roofY=y+1.15;for(const side of [-1,1]){
  quad(h,[q.x-1.07,roofY,q.z+side*.78],[q.x+1.07,roofY,q.z+side*.78],[q.x+.96,roofY+.52,q.z],[q.x-.96,roofY+.52,q.z],C(0x626b51));
 }
 box(h,q.x,roofY+.51,q.z,2.04,.13,.18,0x6d6753);
 box(h,q.x,y+.03,q.z+1.02,1.40,.14,.42,0x97998a);box(h,q.x,y+.14,q.z+.77,1.40,.15,.42,0x97998a);
 // Shimenawa and shide distinguish the small sacred hokora from houses.
 rootBranch(h,[[q.x-.60,y+1.02,q.z+.58],[q.x,y+.92,q.z+.61],[q.x+.60,y+1.02,q.z+.58]],[.045,.052,.045],0xc5b27a);
 for(const dx of [-.34,0,.34]){const x=q.x+dx,z=q.z+.63;
  quad(h,[x-.055,y+.94,z],[x+.055,y+.94,z],[x+.02,y+.77,z+.03],[x-.072,y+.77,z+.03],C(0xede7ca));
 }
 const lx=q.x+1.42,lz=q.z+.69,ly=ground({x:lx,z:lz});
 box(h,lx,ly-.05,lz,.49,.18,.47,0x878e76);box(h,lx,ly+.12,lz,.19,.52,.19,0x7a816e);box(h,lx,ly+.63,lz,.32,.28,.30,0x656b5f);box(h,lx,ly+.90,lz,.47,.10,.44,0x8f927b);
 const shrine=mesh(h,'forest-sacred-hokora');group.add(shrine);
 const rocks=[];for(let i=0;i<14;i++){
  const a=stream[Math.min(stream.length-2,1+Math.floor(i/2))],b=stream[Math.min(stream.length-1,2+Math.floor(i/2))],dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz)||1,side=i%2?1:-1,x=a.x+(b.x-a.x)*.48+side*dz/L*1.25,z=a.z+(b.z-a.z)*.48-side*dx/L*1.25;
  if(forestRoadAt(x,z).d<1.85)continue;const r=.45+.30*Math.sin(i*1.8)**2;rocks.push({x,z,y:ground({x,z})-.07,r,sx:r,sy:r*.68,sz:r*.82,kind:'moss',angle:i*.8,tone:.89});
 }
 // Enclose the headwater at the crest with grounded rock so the flow
 // visibly emerges from a spring rather than beginning in bare grass.
 const src=stream[0];
 for(const [dx,dz,r] of [[-1.05,-.25,.95],[1.06,-.10,.82],[.15,-1.15,.82]]){
  const x=src.x+dx,z=src.z+dz;rocks.push({x,z,y:ground({x,z})-.08,r,sx:r,sy:r*.80,sz:r*.86,kind:'moss',angle:r*4,tone:.91});
 }
 if(rocks.length)group.add(placeLibrary(inkRockLibrary(),rocks,soft,'forest-water-rocks'));
 const sprayPool=new T.Group();sprayPool.name='forest-fall-foam';group.add(sprayPool);
 const impact=stream[fall+1],rings=[];
 for(let i=0;i<3;i++){
  const m=new T.Mesh(new T.RingGeometry(.17,.22,24),new T.MeshBasicMaterial({color:0xdceee7,transparent:true,opacity:.43,depthWrite:false,side:T.DoubleSide}));
  m.rotation.x=-Math.PI/2;m.position.set(impact.x+(i-1)*.29,impact.y+.035,impact.z+.20);m.renderOrder=4;sprayPool.add(m);rings.push(m);
 }

 const clearance=createForegroundClearance([rootMesh,shrine,bridge],{soft});
 bindDaylightWater(scene);
 return {group,update(t,hero,cam,height){updateRegionalWater(brookMat,t,true);updateRegionalWater(fallMat,t,true);
  for(let i=0;i<rings.length;i++){const p=(t*.84+i/3)%1;rings[i].scale.setScalar(.65+p*2.35);rings[i].material.opacity=(1-p)*.43;}
  if(hero&&cam){const focus=new T.Vector3(hero.x,height(hero.x,hero.z)+.72,hero.z);tree?.traverse(n=>n.userData.updateOccludingCanopy?.(focus,cam.position,null));clearance(t,cam,[hero],height);}
 }};
}
