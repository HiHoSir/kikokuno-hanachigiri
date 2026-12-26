import * as T from './assets/three.mjs';
// A ritual, not a damage effect: two visible arcs meet at the water and the
// single flower mark opens. All coordinates are world-space.
const clamp=x=>Math.min(1,Math.max(0,x));
export const BOND_SECONDS=2.65;
function petalGeometry(){
 const s=new T.Shape();
 s.moveTo(0,0);s.bezierCurveTo(-.34,.22,-.42,.76,-.12,1);
 s.quadraticCurveTo(0,.86,.12,1);s.bezierCurveTo(.42,.76,.34,.22,0,0);
 return new T.ShapeGeometry(s,12);
}
export function mountFlowerBond(scene,water,at){
 const group=new T.Group();group.name='flower-bond-ritual';group.visible=false;scene.add(group);
 const geo=petalGeometry(),petals=[];
 const mat=color=>new T.MeshBasicMaterial({color,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide});
 for(let i=0;i<30;i++){
  const p=new T.Mesh(geo,mat(i%3===0?0xffe5b5:0xffbbaa));p.userData.inkForm=2;group.add(p);petals.push(p);
 }
 const core=new T.Group();group.add(core);
 const blossoms=[];
 for(let i=0;i<5;i++){
  const p=new T.Mesh(geo,mat(0xffd1b3));p.rotation.z=i*Math.PI*2/5;p.scale.setScalar(.44);core.add(p);blossoms.push(p);
 }
 const glow=new T.Mesh(new T.CircleGeometry(.12,32),mat(0xffffe6));core.add(glow);
 const rings=Array.from({length:3},(_,i)=>{const r=new T.Mesh(new T.RingGeometry(.965,1,64),mat(i===1?0xffdbac:0xfff0cf));r.rotation.x=-Math.PI/2;group.add(r);return r;});
 return {dispose(){scene.remove(group);const geometries=new Set();group.traverse(o=>{if(o.isMesh){geometries.add(o.geometry);o.material.dispose();}});for(const g of geometries)g.dispose();},update(age,hero,reduce=false){
  group.visible=Number.isFinite(age)&&age>=0&&age<=BOND_SECONDS;
  if(!group.visible||!hero)return;
  const p=clamp(age/BOND_SECONDS),fade=Math.sin(Math.PI*p)**.65;
  const mid={x:(at.x+hero.x)*.5,z:(at.z+hero.z)*.5};
  const a=reduce?.8:clamp((p-.14)/.52);
  core.position.set(mid.x,water+1.24+.36*a,mid.z);
  core.rotation.set(-.28,0,Math.PI*.7*p);
  core.scale.setScalar(.25+.94*a);
  for(const m of blossoms)m.material.opacity=fade*a*.94;
  glow.material.opacity=fade*a*.93;
  for(let i=0;i<petals.length;i++){
   const m=petals[i],u=clamp((p-i%15*.009)/.68),side=i<15?0:1;
   const x0=side?at.x:hero.x,z0=side?at.z:hero.z,ang=(i%15)*2.4+p*3.3+(side?Math.PI:0);
   const w=(1-u)*(.34+.49*Math.sin(u*Math.PI)),x=x0+(mid.x-x0)*u+Math.cos(ang)*w,z=z0+(mid.z-z0)*u+Math.sin(ang)*w;
   m.position.set(x,water+.60+Math.sin(Math.PI*u)*.94+u*.46,z);
   m.rotation.set(-.45+Math.cos(ang)*.63,Math.sin(ang)*1.2,ang);
   m.scale.setScalar((.085+(i%5)*.014)*(1-.25*u));m.material.opacity=reduce?0:fade*(1-u*.48);
  }
  rings.forEach((r,i)=>{const q=clamp((p-(.38+i*.13))/.36),s=.24+q*2.65;r.position.set(mid.x,water+.06+i*.008,mid.z);r.scale.set(s,s,1);r.material.opacity=fade*Math.sin(q*Math.PI)*.65;});
 }};
}
