import {forestFieldUnderstory,forestFieldFallenWood} from './forest-field-ecology.mjs?v=faunaArt1';
import {mountUnderstorySprites} from './forest-understory.mjs?v=fieldAudit1';
import {OVERLAND_YAW} from './overland.mjs?v=fieldAudit1';
import {makeGroundedFallenTrunk} from './grounded-long-prop.mjs?v=faunaArt1';
import {sacredFieldScale} from './forest-local-field-site.mjs?v=forestDungeon1';
import {createForegroundClearance} from './foreground-clearance.mjs?v=fieldAudit1';
// Shared main field, native Three.js geography and the existing Sawane water / plant family.
import * as T from './assets/three.mjs';
import {meshData,face,geometryFor,inkRockLibrary,placeLibrary} from './ink-props.mjs?v=rockPaint1';
import {celMaterial} from './toon.mjs';
import {buildSacredYakusugi} from './sacred-yakusugi.mjs?v=compactVillage2';
import {createRegionalWater,paintRegionalDepth,updateRegionalWater} from './sawane-water-surface.mjs?v=fieldAudit1';
import {bindDaylightWater} from './daylight-sky.mjs?v=waterSky1';
import {waterFinish} from './nature-polish.mjs?v=waterSky1';
import {FOREST_STREAM,FOREST_BRIDGE,FOREST_SITES,FOREST_SACRED,FOREST_WATER_ROCKS,FOREST_SHRINE_LANTERN,FOREST_WARAJI,forestBridgeHeight,forestStreamAt} from './forest-region.mjs?v=fieldAudit1';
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
export function mountSacredHokora(group,spec,lantern,ground){
 const q=spec.shrine,y=ground(q),h=meshData();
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
 const {x:lx,z:lz,width,depth}=lantern,ly=ground({x:lx,z:lz});
 box(h,lx,ly-.05,lz,width,.18,depth,0x878e76);box(h,lx,ly+.12,lz,.19,.52,.19,0x7a816e);box(h,lx,ly+.63,lz,.32,.28,.30,0x656b5f);box(h,lx,ly+.90,lz,.47,.10,.44,0x8f927b);
 const shrine=mesh(h,'forest-sacred-hokora');group.add(shrine);return shrine;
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
 // Dedicated aged cedar sculpture, grounded root system and true three-dimensional rope.
 const st=FOREST_SACRED.tree,base=ground(st);const tree=buildSacredYakusugi(FOREST_SACRED,p=>base+(ground({x:st.x+(p.x-st.x)*sacredFieldScale,z:st.z+(p.z-st.z)*sacredFieldScale})-base)/sacredFieldScale);tree.scale.setScalar(sacredFieldScale);group.add(tree);
 const shrine=mountSacredHokora(group,FOREST_SACRED,FOREST_SHRINE_LANTERN,ground);
 // Foot-washing shrine: a roadside open wooden alcove, independent of the sacred tree.
 const w=FOREST_WARAJI,at=w.shrine,wy=ground(at),hg=meshData();
 const woodTone=0x795c3b,aged=0x9a7950;
 box(hg,at.x,wy-.13,at.z,1.69,.25,1.26,0x777e67);
 box(hg,at.x,wy+.10,at.z,1.48,.15,1.06,aged);
 for(const dx of [-.64,.64])for(const dz of [-.44,.44])box(hg,at.x+dx,wy+.17,at.z+dz,.12,.96,.12,aged);
 box(hg,at.x,wy+.23,at.z-.44,1.23,.72,.10,woodTone);
 for(const dx of [-.61,.61])box(hg,at.x+dx,wy+.24,at.z-.19,.09,.66,.52,woodTone);
 box(hg,at.x,wy+1.05,at.z,1.58,.13,1.14,aged);
 for(const side of [-1,1])for(let j=0;j<9;j++){
   const x=at.x-.89+j*.20,x2=x+.205,z=at.z+side*.73,ridge=wy+1.65,eave=wy+1.12;
   const col=C(0x646650).multiplyScalar(.88+.14*Math.sin(j*2.7+side));
   quad(hg,[x,eave,z],[x2,eave,z],[x2,ridge,at.z],[x,ridge,at.z],col);
   if((j+side+10)%3!==0){
    const t=.34+.18*Math.sin(j*1.6),z1=at.z+side*.73*t,z2=at.z+side*.73*(t+.18);
    const y1=ridge-(ridge-eave)*t+.012,y2=ridge-(ridge-eave)*(t+.18)+.012;
    quad(hg,[x+.035,y1,z1],[x2-.015,y1,z1],[x2-.022,y2,z2],[x+.018,y2,z2],C(0x71834a).multiplyScalar(.94+.09*Math.sin(j)));
   }
 }
 box(hg,at.x,wy+1.64,at.z,1.86,.12,.16,0x776a4b);
 rootBranch(hg,[[at.x-.62,wy+.99,at.z+.50],[at.x,wy+.90,at.z+.55],[at.x+.62,wy+.99,at.z+.50]],[.036,.045,.036],0xc0a572);
 for(const dx of [-.30,0,.30]){const x=at.x+dx,z=at.z+.54;
  quad(hg,[x-.045,wy+.91,z],[x+.045,wy+.91,z],[x+.023,wy+.73,z+.03],[x-.066,wy+.73,z+.03],C(0xe7dfc6));}
 const effigy=new T.Mesh(new T.SphereGeometry(.17,12,8),celMaterial({color:0x888c78}));effigy.scale.set(.72,1.25,.78);effigy.position.set(at.x,wy+.47,at.z-.14);group.add(effigy);
 const head=new T.Mesh(new T.SphereGeometry(.105,12,8),celMaterial({color:0xa0a18d}));head.position.set(at.x,wy+.69,at.z-.13);group.add(head);
 box(hg,at.x,wy+.48,at.z+.015,.23,.10,.035,0xa94d3e);
 for(const [i,p] of w.torii.entries()){
  const y=ground(p);box(hg,p.x,y-.06,p.z,.34,.21,.34,0x81836c);
  box(hg,p.x,y+.11,p.z,.18,1.81,.18,woodTone);
 }
 const [p1,p2]=w.torii,tx=(p1.x+p2.x)/2,tz=(p1.z+p2.z)/2,ty=Math.max(ground(p1),ground(p2));
 for(const [height,width,col] of [[1.36,.13,0x8c6847],[1.89,.19,0x665b43]]){
  const beam=new T.Mesh(new T.BoxGeometry(.22,width,2.86),celMaterial({color:col}));beam.position.set(tx,ty+height,tz);beam.rotation.y=Math.atan2(p2.x-p1.x,p2.z-p1.z);group.add(beam);}
 const footShrine=mesh(hg,'foot-washing-hokora');group.add(footShrine);
 const bowl=w.basin,by=ground(bowl);
 const basin=new T.Mesh(new T.LatheGeometry([new T.Vector2(.13,0),new T.Vector2(.46,.02),new T.Vector2(.55,.18),new T.Vector2(.51,.35),new T.Vector2(.43,.39),new T.Vector2(.31,.35),new T.Vector2(.28,.16),new T.Vector2(0,.16)],24),celMaterial({color:0x747e69}));basin.position.set(bowl.x,by-.01,bowl.z);group.add(basin);
 const basinWater=new T.Mesh(new T.CircleGeometry(.365,32),new T.MeshPhongMaterial({color:0x699d9c,shininess:65,transparent:true,opacity:.94}));basinWater.rotation.x=-Math.PI/2;basinWater.position.set(bowl.x,by+.29,bowl.z);group.add(basinWater);
 const dipper=new T.Mesh(new T.CylinderGeometry(.085,.074,.075,12),celMaterial({color:0xa98254}));dipper.position.set(bowl.x-.12,by+.40,bowl.z+.20);group.add(dipper);
 const handle=new T.Mesh(new T.BoxGeometry(.38,.025,.035),dipper.material);handle.position.set(bowl.x+.075,by+.40,bowl.z+.20);group.add(handle);
 // Restore characteristic low sasa and fallen limbs in the wide forest;
 // the dungeon and its dedicated artwork remain untouched.
 const fallen=forestFieldFallenWood(ground);
 const sasa=forestFieldUnderstory(ground,soft).filter(q=>!fallen.some(p=>Math.hypot(p.x-q.x,p.z-q.z)<.85));
 mountUnderstorySprites(scene,sasa.map(p=>({...p,...convert(p)})),'shizukumori-field-sasa');
 for(const p of fallen){const log=makeGroundedFallenTrunk(p,(x,z)=>ground({x,z}),{view:[Math.sin(OVERLAND_YAW),-Math.tan(24.5*Math.PI/180),-Math.cos(OVERLAND_YAW)],thickness:1.24});log.name='shizukumori-field-fallen-wood';group.add(log);}
 const rocks=FOREST_WATER_ROCKS.map(p=>({...p,y:ground(p)-p.sink}));
 if(rocks.length)group.add(placeLibrary(inkRockLibrary(),rocks,soft,'forest-water-rocks'));
 const sprayPool=new T.Group();sprayPool.name='forest-fall-foam';group.add(sprayPool);
 const impact=stream[fall+1],rings=[];
 for(let i=0;i<3;i++){
  const m=new T.Mesh(new T.RingGeometry(.17,.22,24),new T.MeshBasicMaterial({color:0xdceee7,transparent:true,opacity:.43,depthWrite:false,side:T.DoubleSide}));
  m.rotation.x=-Math.PI/2;m.position.set(impact.x+(i-1)*.29,impact.y+.035,impact.z+.20);m.renderOrder=4;sprayPool.add(m);rings.push(m);
 }

 const clearance=createForegroundClearance([tree,shrine,bridge,footShrine],{soft});
 bindDaylightWater(scene);
 return {group,update(t,hero,cam,height){updateRegionalWater(brookMat,t,true);updateRegionalWater(fallMat,t,true);
  for(let i=0;i<rings.length;i++){const p=(t*.84+i/3)%1;rings[i].scale.setScalar(.65+p*2.35);rings[i].material.opacity=(1-p)*.43;}
  if(hero&&cam){clearance(t,cam,[hero],height);}
 }};
}
