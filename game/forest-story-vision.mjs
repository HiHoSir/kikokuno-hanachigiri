// Short in-scene visions associated with story pages, not collision objects.
// The dark intent is separate from the forest curse: it escapes even after
// the flower contract clears the ambient miasma.
import * as T from './assets/three.mjs';
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
export const FOREST_VISION_SECONDS=Object.freeze({'forest-memory':2.4,'forest-black-thread':2.1,'flower-contract':4.2});
export function forestVisionDuration(kind,reduced=false){return (FOREST_VISION_SECONDS[kind]??0)*(reduced?.45:1);}
function ribbon(group,segments,color,width){
 const geom=new T.BufferGeometry(),coords=new Float32Array((segments+1)*6),indices=[];
 for(let i=0;i<segments;i++){const j=i*2;indices.push(j,j+1,j+2,j+1,j+3,j+2);}
 geom.setAttribute('position',new T.BufferAttribute(coords,3));geom.setIndex(indices);
 const material=new T.MeshBasicMaterial({color,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide});
 const mesh=new T.Mesh(geom,material);mesh.frustumCulled=false;group.add(mesh);
 return {update(path,opacity){for(let i=0;i<=segments;i++){
  const t=i/segments,p=path(t),w=width*Math.sin(Math.PI*t)**.43;
  coords.set([p.x-w,p.y-w*.28,p.z,p.x+w,p.y+w*.28,p.z],i*6);
 }geom.attributes.position.needsUpdate=true;material.opacity=opacity;}};
}
function petalShape(){
 const s=new T.Shape();s.moveTo(0,0);s.bezierCurveTo(-.4,.4,-.45,.7,0,1);s.bezierCurveTo(.45,.7,.4,.4,0,0);return new T.ShapeGeometry(s,8);
}
export function mountForestStoryVision(scene,kind,height,{tree={x:0,z:-2},forester={x:-3.1,z:3.7}}={}){
 const group=new T.Group();group.name=kind;group.visible=false;scene.add(group);
 const base=(x,z)=>height(x,z);
 const petals=[],ribbons=[];
 if(kind==='forest-black-thread'){
  // Three closely spaced ribbons form one narrow, crooked intention. Drift
  // away from the sacred root towards the outer forest rather than dissipate.
  ribbons.push(ribbon(group,28,0x211321,.115),ribbon(group,28,0x735078,.052),ribbon(group,28,0x100b1c,.028));
 }else if(kind==='flower-contract'){
  for(const c of [0xfbd999,0xf3a0a4,0xffefcf,0xffcfbf])ribbons.push(ribbon(group,32,c,.033));
  const geo=petalShape();
  for(let i=0;i<10;i++){const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({color:i<5?0xffcfb8:0xffe9bf,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide}));mesh.rotation.z=i*2*Math.PI/5;group.add(mesh);petals.push(mesh);}
 }else if(kind==='forest-memory'){
  const geo=new T.SphereGeometry(.045,6,4);
  for(let i=0;i<44;i++){const m=new T.Mesh(geo,new T.MeshBasicMaterial({color:i%3===0?0xffe5b0:0xe6ce84,transparent:true,opacity:0,depthWrite:false}));group.add(m);petals.push(m);}
 }
 // The transient magical effects are visible through the near mist layer,
 // but retain depth testing against real geometry and do not cast shadows.
 group.traverse(o=>{if(o.isMesh){o.material.fog=false;o.renderOrder=6;o.userData.staticShadowDisabled=true;}});
 return {kind,update(age,reduced=false){
  const dur=forestVisionDuration(kind,reduced),p=clamp(age/dur),f=Math.sin(Math.PI*p);
  group.visible=age>=0&&age<=dur;
  if(!group.visible)return;
  if(kind==='forest-black-thread'){
   ribbons.forEach((r,i)=>r.update(t=>{
    const u=clamp(t*.6+smooth(p)*.63),x=tree.x+u*5.4+.52*Math.sin(u*11+p*5+i*.22),z=tree.z+u*5.2;
    return {x,y:base(tree.x,tree.z)+1.45+u*2.2+.32*Math.sin(u*8+p*3),z};
   },f*(i===0?.86:.58)));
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
