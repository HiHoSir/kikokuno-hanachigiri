// Short in-scene visions associated with story pages, not collision objects.
// The dark intent is separate from the forest curse: it escapes even after
// the flower contract clears the ambient miasma.
import * as T from './assets/three.mjs';
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
export const FOREST_VISION_SECONDS=Object.freeze({'forest-memory':2.4,'forest-black-thread':2.1,'flower-contract':4.2,'forest-awakening':3.4});
export function forestVisionDuration(kind,reduced=false){return (FOREST_VISION_SECONDS[kind]??0)*(reduced?.45:1);}
// A brief authored story cut only, never a replacement for the exploration rig.
// Offset from the usual camera so the two ritual threads do not collapse into
// the same line of sight. The wider portrait distance retains both participants.
export function forestContractShot(height,aspect){
 const x=-1.55,z=.8,y=height(x,z),narrow=aspect<.85;
 const d=narrow?8.6:7.4,side=narrow?0:.85,back=narrow?1:.53;
 const eyeX=x+d*side,eyeZ=z+d*back;
 return {eye:[eyeX,Math.max(y+4.7,height(eyeX,eyeZ)+1.2),eyeZ],focus:[x,y+1.35,z],fov:narrow?64:54};
}
function ribbon(group,segments,color,width){
 const sides=6,geom=new T.BufferGeometry(),coords=new Float32Array((segments+1)*sides*3),indices=[];
 for(let i=0;i<segments;i++)for(let j=0;j<sides;j++){
  const a=i*sides+j,b=i*sides+(j+1)%sides,c=a+sides,d=b+sides;indices.push(a,b,c,b,d,c);
 }
 geom.setAttribute('position',new T.BufferAttribute(coords,3));geom.setIndex(indices);
 const material=new T.MeshBasicMaterial({color,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide});
 const mesh=new T.Mesh(geom,material);mesh.frustumCulled=false;group.add(mesh);
 // The thin thread has a six-sided cross-section rather than a flat card:
 // its silhouette remains continuous from side-on and portrait viewpoints.
 const points=new Array(segments+1);
 return {update(path,opacity){for(let i=0;i<=segments;i++)points[i]=path(i/segments);
  for(let i=0;i<=segments;i++){
   const t=i/segments,p=points[i],a=points[Math.max(0,i-1)],b=points[Math.min(segments,i+1)];
   const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,H=Math.hypot(dx,dz),L=Math.hypot(dx,dy,dz)||1,nx=H>.0001?dz/H:1,nz=H>.0001?-dx/H:0;
   const ux=dy*nz/L,uy=(dz*nx-dx*nz)/L,uz=-dy*nx/L,rad=width*Math.pow(Math.sin(Math.PI*t),.43);
   for(let k=0;k<sides;k++){const th=k*Math.PI*2/sides,c=Math.cos(th)*rad,s=Math.sin(th)*rad,at=(i*sides+k)*3;coords[at]=p.x+nx*c+ux*s;coords[at+1]=p.y+uy*s;coords[at+2]=p.z+nz*c+uz*s;}
  }
  geom.attributes.position.needsUpdate=true;material.opacity=opacity;
 }};
}
function petalShape(){
 const s=new T.Shape();s.moveTo(0,0);s.bezierCurveTo(-.4,.4,-.45,.7,0,1);s.bezierCurveTo(.45,.7,.4,.4,0,0);return new T.ShapeGeometry(s,8);
}
export function mountForestStoryVision(scene,kind,height,{tree={x:0,z:-2},forester={x:-3.1,z:3.7},actor=()=>({x:0,z:3.5,y:height(0,3.5),yaw:Math.PI})}={}){
 const group=new T.Group();group.name=kind;group.visible=false;scene.add(group);
 const base=(x,z)=>height(x,z);
 const petals=[],ribbons=[];
 if(kind==='forest-black-thread'){
  // Three closely spaced ribbons form one narrow, crooked intention. Drift
  // away from the sacred root towards the outer forest rather than dissipate.
  ribbons.push(ribbon(group,28,0x211321,.115),ribbon(group,28,0x735078,.052),ribbon(group,28,0x100b1c,.028));
 }else if(kind==='flower-contract'){
  for(const c of [0xfbd999,0xf3a0a4,0xffefcf,0xffcfbf])ribbons.push(ribbon(group,32,c,.045));
  const geo=petalShape();
  for(let i=0;i<10;i++){const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({color:i<5?0xffcfb8:0xffe9bf,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide}));mesh.rotation.z=i*2*Math.PI/5;group.add(mesh);petals.push(mesh);}
 }else if(kind==='forest-awakening'){
  // Four established bonds, distinguished from the pink/gold ritual and dark
  // omen, draw inward towards Hizuki's left hip. No new asset or light rig.
  for(const c of [0x78d9ff,0xeec083,0xe3efff,0x92e5a8])ribbons.push(ribbon(group,28,c,.034));
 }else if(kind==='forest-memory'){
  const geo=new T.SphereGeometry(.045,6,4);
  for(let i=0;i<44;i++){const m=new T.Mesh(geo,new T.MeshBasicMaterial({color:i%3===0?0xffe5b0:0xe6ce84,transparent:true,opacity:0,depthWrite:false}));group.add(m);petals.push(m);}
 }
 // The transient magical effects are visible through the near mist layer,
 // but retain depth testing against real geometry and do not cast shadows.
 group.traverse(o=>{if(o.isMesh){o.material.fog=false;o.renderOrder=6;o.userData.staticShadowDisabled=true;}});
 return {kind,update(age,reduced=false){
  const dur=forestVisionDuration(kind,reduced),hold=kind==='flower-contract',p=Math.min(hold?.76:1,clamp(age/dur)),f=Math.sin(Math.PI*p);
  // Keep the completed seal present while the player reads the invocation.
  // Its own dialogue page disposes the group; it can never leak into play.
  group.visible=age>=0&&(hold||age<=dur);
  if(!group.visible)return;
  if(kind==='forest-black-thread'){
   ribbons.forEach((r,i)=>r.update(t=>{
    const u=clamp(t*.6+smooth(p)*.63),x=tree.x+u*5.4+.52*Math.sin(u*11+p*5+i*.22),z=tree.z+u*5.2;
    return {x,y:base(tree.x,tree.z)+1.45+u*2.2+.32*Math.sin(u*8+p*3),z};
   },f*(i===0?.86:.58)));
  }else if(kind==='forest-awakening'){
   const a=actor(),yaw=a.yaw??0,c=Math.cos(yaw),s=Math.sin(yaw);
   // Local left hip and waist (actor mesh faces +Z), transformed with the
   // same Y rotation as the current field model. Endpoints remain fixed
   // on the actor as the pose/camera settle.
   const x=a.x+.28*c+.09*s,y=a.y+.87,z=a.z-.28*s+.09*c;
   const radius=.25+1.35*(1-smooth(p)),turn=(.6+p)*Math.PI;
   ribbons.forEach((r,i)=>r.update(t=>{
    const angle=i*pi2/4+turn+t*1.2,remaining=1-t,rad=radius*remaining;
    return{x:x+Math.cos(angle)*rad,y:y+(.45+1.05*(1-smooth(p)))*remaining+.2*Math.sin(Math.PI*t),z:z+Math.sin(angle)*rad};
   },f*.9));
  }else if(kind==='forest-memory'){
   petals.forEach((m,i)=>{const a=i*2.39996+p*.4,dist=1.3+(i%11)*.23,x=tree.x+Math.cos(a)*dist,z=tree.z+Math.sin(a)*dist;
    m.position.set(x,base(x,z)+.25+(i%7)*.33+smooth(p)*.38,z);m.material.opacity=f*(.30+.6*Math.sin(i*2+p*5)**2);m.scale.setScalar(.55+.9*f);});
  }else if(kind==='flower-contract'){
   const mid={x:(tree.x+forester.x)/2,z:(tree.z+forester.z)/2},rise=.92+.75*smooth(p);
   ribbons.forEach((r,i)=>r.update(t=>{
    const a=i%2===0?tree:forester,b=i%2===0?forester:tree;
    const x=a.x+(b.x-a.x)*t+.28*Math.sin(t*pi2+p*8+i*pi2/4)*Math.sin(Math.PI*t),z=a.z+(b.z-a.z)*t;
    return{x,y:base(x,z)+rise+.55*Math.sin(Math.PI*t)*Math.sin(p*pi2+i),z};
   },f*(.65+.20*Math.sin(p*6+i))));
   for(let i=0;i<petals.length;i++){
    const m=petals[i],a=i*2*Math.PI/5+p*.65;
    m.position.set(mid.x,base(mid.x,mid.z)+1.5+.45*smooth(p),mid.z);m.rotation.set(-.3,0,a);
    m.scale.setScalar((i<5?.55:.31)*smooth((p-.12)/.52));m.material.opacity=f;
   }
  }
 },dispose(){scene.remove(group);const gs=new Set();group.traverse(o=>{if(o.isMesh){gs.add(o.geometry);o.material.dispose();}});for(const g of gs)g.dispose();}};
}
const pi2=Math.PI*2;
