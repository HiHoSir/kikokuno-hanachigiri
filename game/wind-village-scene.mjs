import {frontageClearance,settlementShopFrontage,frontagePlantClearance} from './frontage-geometry.mjs?v=villageLife1';
import {EAST_PORT_PINWHEELS,WEST_PORT_PINWHEELS,mountWindPinwheels,roofPinwheelSite} from './wind-pinwheels.mjs?v=compactVillage2';
import {EAST_PORT,EAST_PORT_PEOPLE,eastPortPathDistance,eastPortBlocks} from './east-port-layout.mjs?v=villageLife1';
import {makeWindKite} from './wind-tengu-bond-scene.mjs?v=walkAssist1';
// Village structures reuse the detailed lakeside house kit, same scale,
// actual terrain height and common object-level foreground fade.
import * as T from './assets/three.mjs';
import {meshData,face,geometryFor} from './ink-props.mjs?v=rockPaint1';
import {celMaterial} from './toon.mjs';
import {lakeCarpentry,appendSettlementBasket} from './architecture.mjs?v=localFences1';
import {roomTemplateFor} from './room-entrances.mjs?v=forestFlowFire1';
import {createForegroundClearance} from './foreground-clearance.mjs?v=fieldAudit1';
import {placeShopSigns} from './shop-signs.mjs?v=forestFlowFire1';
import {BRIDGE_VILLAGE,BRIDGE_VILLAGE_PEOPLE,bridgeVillagePathDistance,bridgeVillageBlocks} from './wind-village-layout.mjs?v=villageLife1';
import {windFloor,windTerrain,eastPortFloor,eastPortLocalTerrain,bridgeVillageWalkable,eastPortWalkable} from './wind-field-model.mjs?v=villageLife1';
import {registerNpcFacing} from './npc-conversation.mjs?v=npcShared1';
import {makeContactShadow,placeContactShadow} from './contact-light.mjs';
import {loadResidentWalk,walkDeformer,createPatrolPacer} from './lake-resident-walk.mjs?v=lakeDoorSpace1';
import {createVillageRoutine,villageResidentBlocks} from './village-life.mjs?v=villageLife1';
import {loadLakeResidentModel} from './lake-residents.mjs?v=walkAssist1';
import {celActor} from './character-cel.mjs?v=contactGrade1';
import {fitWardrobe,outdoorWardrobeId} from './runtime/lake-interior-3d/wardrobes.mjs?v=villageLife1';
import {windPaintedPlants} from './wind-painted-plants.mjs?v=natureAir1';
const color=n=>new T.Color(n);
const quad=(g,a,b,c,d,k)=>{face(g,a,b,c,k);face(g,a,c,d,k)};
const wood=celMaterial({vertexColors:true,side:T.DoubleSide});
function box(g,x,y,z,w,h,d,c){
 const a=[x-w/2,y,z-d/2],b=[x+w/2,y,z-d/2],c0=[x+w/2,y,z+d/2],e=[x-w/2,y,z+d/2],A=[a[0],y+h,a[2]],B=[b[0],y+h,b[2]],D=[c0[0],y+h,c0[2]],E=[e[0],y+h,e[2]];
 for(const [n,m,k,l,f] of [[A,E,D,B,1.07],[a,b,B,A,.77],[b,c0,D,B,.90],[c0,e,E,D,.97],[e,a,A,E,.85]])quad(g,n,m,k,l,color(c).multiplyScalar(f));
}
const fieldFloor=(x,z)=>windFloor({x,z});
export function settlementCarpentryProfile(layout,b){
 const template=roomTemplateFor(layout.id,b.id)??b.kind;
 return template==='home'?'fisher':template;
}
function house(parent,b,index,layout,floor=fieldFloor){
 const g=meshData(),base=floor(b.x,b.z);
 let low=base,high=base;
 for(const sx of [-1,1])for(const sz of [-1,1]){const y=floor(b.x+sx*b.w/2,b.z+sz*b.d/2);low=Math.min(low,y);high=Math.max(high,y);}
 const y=Math.max(base,high-.14)+.055;
 box(g,b.x,low-.09,b.z,b.w+.1,y-low+.09,b.d+.1,0xa29985);
 const door=b.door;
 // Steps follow the actual ground-to-sill height and never float.
 const approach=floor(door.x,door.front+.42);
 for(let i=0;i<3;i++){const h=y-approach;box(g,door.x,Math.min(y,approach)-.02,door.front+.16+i*.16,.96,Math.max(.04,h*(1-i/3)+.045),.19,0x9a8c75);}
 lakeCarpentry(g,{...b,y,id:settlementCarpentryProfile(layout,b),detailed:true,exterior:true});
 const group=new T.Group();group.name=b.id;parent.add(group);
 const body=new T.Mesh(geometryFor(g),wood);body.name=b.id+'-carpentry';
 // Read the roof at native coordinates before adding it to an offset root.
 const roofWheel=roofPinwheelSite(b,body,y,index);group.add(body);
 const sign=['gear','inn','tea'].includes(b.kind)?placeShopSigns(group,[settlementShopFrontage(b,y,b.kind==='tea'?'goods':b.kind)]):()=>{};
 return {group,sign,roofWheel};
}
// Small reusable settlement dressing: rope bundles and baskets against
// buildings; living paper pinwheels stand beside the child in the plaza.
function dressVillage(parent,scene,wind,layout=BRIDGE_VILLAGE,pathDistance=bridgeVillagePathDistance,blocks=bridgeVillageBlocks,soft=false,roofWheels=[],floor=fieldFloor,terrain=windTerrain){
 const g=meshData(),patches=[],viewClear=frontagePlantClearance(layout.plots,floor);
 for(const [i,b] of layout.plots.entries()){
  const left=b.x-b.w/2+.36,front=b.z+b.d/2+.05,y=floor(left,front);
  // Low, walkable stone borders mark the residential plots, not walls.
  // Leave a generous opening on the exact doorway line.
  if(layout===EAST_PORT){
   const edge=front+.42,w=b.w/2+.16;
   for(let x=b.x-w;x<=b.x+w+.01;x+=.27){
    if(!frontageClearance(layout.plots,x,edge,.10))continue;
    box(g,x,floor(x,edge)-.035,edge,.24,.075,.20,i%2?0x908977:0xa09a88);
   }
   for(const side of [-1,1])for(let z=b.z-b.d/2-.14;z<edge-.10;z+=.27){
    const x=b.x+side*w;
    box(g,x,floor(x,z)-.035,z,.20,.075,.24,0x928c7b);
   }
  }
  for(let k=0;k<2;k++){
   const x=left+.32*k,z=front+.26;if(!frontageClearance(layout.plots,x,z,.13))continue;appendSettlementBasket(g,{x,y:floor(x,z)-.015,z,variant:(i+k)%2});
  }
  const beds=[[b.x-b.w/2-.35,b.z-.45],[b.x+b.w/2+.45,b.z-.35],[b.x-b.w/2-.5,b.z+b.d/2+.44]];
  for(const [j,[x,z]] of beds.entries())for(let k=0;k<6;k++){
   const a=k*2.399+i*1.61+j,r=.18+.48*Math.sqrt((k+.5)/6),X=x+r*Math.cos(a),Z=z+r*Math.sin(a);
   if(!viewClear(X,Z)||terrain(X,Z).shore<.75||pathDistance({x:X,z:Z})<.88||blocks({x:X,z:Z},.22))continue;
   patches.push({x:X,z:Z,y:floor(X,Z)-.018,h:.25+.28*Math.sin(a*.7)**2,kind:['fern','sorrel','susuki','shrub'][k%4],seed:a});
  }
 }
 const wheels=mountWindPinwheels(parent,[...(layout===EAST_PORT?EAST_PORT_PINWHEELS:WEST_PORT_PINWHEELS),...roofWheels],{height:floor,wind,soft});
 const o=new T.Mesh(geometryFor(g),wood);o.name='bridge-village-domestic-props';parent.add(o);
 const plants=windPaintedPlants(patches,scene.userData.regionalHerbAtlas,wind,'bridge-village-ground-plants',80);if(plants)parent.add(plants);
 return wheels.update;
}
export function mountBridgeVillage(scene,soft,{ox=0,oz=0,wind=null,layout=BRIDGE_VILLAGE,residents=BRIDGE_VILLAGE_PEOPLE}={}){
 const east=layout===EAST_PORT,floor=east?(x,z)=>eastPortFloor({x,z}):fieldFloor,terrain=east?eastPortLocalTerrain:windTerrain;
 const root=new T.Group();root.name=layout.id;root.position.set(ox,0,oz);scene.add(root);
 const rows=layout.plots.map((p,i)=>house(root,p,i,layout,floor)),dress=dressVillage(root,scene,wind,layout,east?eastPortPathDistance:bridgeVillagePathDistance,east?eastPortBlocks:bridgeVillageBlocks,soft,rows.map(r=>r.roofWheel).filter(Boolean),floor,terrain);root.updateMatrixWorld(true);
 const people=residents.map(n=>({n,requested:false,actor:null,patrol:createVillageRoutine(n),weight:0,elapsed:0})),pacer=createPatrolPacer();
 const walkable=east?eastPortWalkable:bridgeVillageWalkable;let prev=null;
 const positions=new Map(residents.map(n=>[n.id,{...n,x:n.x+ox,z:n.z+oz}]));
 const load=member=>{
  member.requested=true;
  const {n}=member;
  void loadLakeResidentModel(n,true).then(({geometry,texture,idleOffsets})=>{
   const o=fitWardrobe(celActor(geometry,3,soft,null,texture),geometry,outdoorWardrobeId(n));
   const y=floor(n.x,n.z);o.name=n.id;o.position.set(n.x,y,n.z);o.rotation.y=n.yaw;
   const shadow=makeContactShadow(.21,.13,soft);placeContactShadow(shadow,n.x,n.z,y,floor);
   root.add(o,shadow);member.actor=o;member.shadow=shadow;
   registerNpcFacing(scene,n.id,o,()=>member.patrol?.yaw??n.yaw,{position:()=>positions.get(n.id),enabled:()=>root.visible&&o.visible});
   if(member.patrol)void loadResidentWalk(n.geometryAsset??n.asset).then(clip=>{
    if(!root.parent)return;
    member.deform=walkDeformer(geometry,clip,idleOffsets);member.geometry=geometry;
    if(n.child){const a=geometry.attributes.position;let best=Infinity;
     // Track a hand-side vertex consistently, including during the walk.
     for(let i=0;i<a.count;i++){const d=Math.hypot(a.getX(i)-.20,a.getY(i)-.48,a.getZ(i)-.02);if(d<best){best=d;member.handIndex=i;}}
    }
   }).catch(e=>console.warn('Village walk clip',n.id,e));
  }).catch(e=>console.warn('Bridge village resident',n.id,e));
 };
 const fade=createForegroundClearance(rows.map(r=>r.group),{soft});
 const kites=east?residents.filter(n=>n.child).map((n,i)=>{
  const kite=makeWindKite(),geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(new Array(9).fill(0),3));const line=new T.Line(geo,new T.LineBasicMaterial({color:0x997c53}));line.frustumCulled=false;root.add(kite.root,line);kite.root.children[0].material.color.setHex(i?0x789eb2:0xd18c6b);return {n,kite,line,i};
 }):[];
 const handVector=new T.Vector3();
 const updateKites=t=>{for(const {n,kite,line,i} of kites){
  const member=people.find(m=>m.n.id===n.id),at=member.actor?.position??n,y=floor(at.x,at.z),
   p={x:at.x+1.4+.45*Math.sin(t*1.4+i),z:at.z-1.55+.4*Math.cos(t*.8+i),y:2.9+.55*Math.sin(t*1.5+i),yaw:.3};
  kite.update(p,y,t);const a=line.geometry.attributes.position;
  let start={x:at.x+.12,y:y+.54,z:at.z};
  if(member.geometry&&member.handIndex!==undefined){
   const v=member.geometry.attributes.position,j=member.handIndex;
   handVector.set(v.getX(j),v.getY(j),v.getZ(j));member.actor.localToWorld(handVector);
   start={x:handVector.x-ox,y:handVector.y,z:handVector.z-oz};
  }
  a.setXYZ(0,start.x,start.y,start.z);a.setXYZ(1,(start.x+p.x)/2,y+p.y*.48,(start.z+p.z)/2);a.setXYZ(2,p.x,y+p.y-.38,p.z);a.needsUpdate=true;
 }};

 return {positions,readyCount:()=>people.filter(p=>p.actor).length,
 blocks(ax,az,x,z,r,policy){return villageResidentBlocks(residents,positions,ax,az,x,z,r,policy);},
 update(t,hero,cam,height,paused=false){
  if(!hero)return;const dt=Math.max(0,Math.min(prev===null?0:t-prev,.085));prev=t;
  root.visible=Math.hypot(hero.x-layout.x-ox,hero.z-layout.z-oz)<48;
  if(!root.visible)return;
  const localHero={x:hero.x-ox,z:hero.z-oz};
  fade(t,cam,[hero],height);for(const row of rows)row.sign();dress(t);
  pacer.tick(dt);
  for(const member of people){
   const {n,patrol}=member,at=positions.get(n.id),d=Math.hypot(hero.x-at.x,hero.z-at.z);
   if(typeof document!=='undefined'&&d<23&&!member.requested)load(member);
   if(!member.actor)continue;
   const {actor,shadow}=member;actor.visible=d<20;shadow.visible=actor.visible;
   if(!patrol)continue;
   if(member.deform&&d<12){
    const canStep=(state,next)=>walkable(next.x,next.z,.24,null)&&!villageResidentBlocks(residents,positions,state.x+ox,state.z+oz,next.x+ox,next.z+oz,.34,null,n.id);
    pacer.step(patrol,dt,localHero,canStep,paused);
   }else patrol.travel=0;
   const {x,z}=patrol;
   if(at.x!==x+ox||at.z!==z+oz){actor.position.set(x,floor(x,z),z);placeContactShadow(shadow,x,z,actor.position.y,floor);at.x=x+ox;at.z=z+oz;}
   if(!scene.userData.npcFacingManaged)actor.rotation.y=patrol.yaw;
   if(member.deform){
    const old=member.weight,goal=patrol.travel>0?1:0;
    member.weight=goal?Math.min(1,old+dt*6):Math.max(0,old-dt*7);
    member.elapsed+=dt;
    if((member.elapsed>=.051&&member.weight>0)||(old>0&&member.weight===0)){member.deform(patrol.phase,member.weight);member.elapsed=0;}
   }
  }
  updateKites(t);
 }};
}

export function mountEastPort(scene,soft,options={}){return mountBridgeVillage(scene,soft,{...options,layout:EAST_PORT,residents:EAST_PORT_PEOPLE});}
