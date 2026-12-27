// Paper windwheels share two thin bamboo/rotor batches and one tiny socket
// batch. More decorations never add per-prop draw calls or camera-dependent
// orientation; the paper rotates around its own axle in the coastal breeze.
import * as T from './assets/three.mjs';
import {meshData,face,geometryFor} from './ink-props.mjs?v=rockPaint1';
import {celMaterial} from './toon.mjs';
export const PINWHEEL_SHAFT=.019;
const paints=[0xd85a55,0xe7bb50,0x5c90b0,0xe0a3ba,0x8ab9a5,0xeee0b0,0x9f86b8];
const site=(x,z,i,h=.74,r=.17)=>Object.freeze({x,z,h:h+((i%3)-1)*.095,r:r+(i%2)*.019,color:paints[i%paints.length],yaw:.22+.08*Math.sin(i*2.13),phase:i*1.67});
const east=[];
let n=0;
// Offerings on both sides of the open shrine forecourt. Thin shafts sit in
// individual bamboo/stone sockets rather than protruding from the paved tiles.
for(const side of [-1,1]){
 for(const z of [42.92,43.32,43.72,44.02])east.push(site(223.5+side*1.56,z,n++,.68,.14));
 for(const z of [44.66,45.04,46.76])east.push(site(223.5+side*1.50,z,n++,.78,.16));
}
// Two staggered groups at the edge of the plaza, away from doors or centreline.
for(const z of [53.65,54.05])for(const x of [219.05,219.52,219.99,220.46])east.push(site(x,z,n++,.82,.18));
for(const z of [55.88,56.29])for(const x of [225.10,225.56,226.02])east.push(site(x,z,n++,.77,.17));
export const EAST_PORT_PINWHEELS=Object.freeze(east);
const west=[];
for(const z of [115.94,116.36])for(const x of [183.7,184.13,184.56,184.99])west.push(site(x,z,west.length,.81,.17));
export const WEST_PORT_PINWHEELS=Object.freeze(west);
// Pick the exposed ridge on the actual constructed roof, then raycast the
// carpentry once at scene creation. No guessed house elevation, no floating
// prop when the roof pitch or footprint is revised.
export function roofPinwheelSite(plot,body,base,i){
 const transverse=['tea','inn','gear'].includes(plot.kind);
 const x=transverse?plot.x-plot.w*.28:plot.x-.36;
 const z=transverse?plot.z:plot.z+plot.d*.32;
 const ray=new T.Raycaster(new T.Vector3(x,base+plot.h+3,z),new T.Vector3(0,-1,0));
 const hit=ray.intersectObject(body,false)[0];if(!hit)return null;
 return Object.freeze({...site(x,z,i+11,.63,.228),baseY:hit.point.y-.012,roofId:plot.id});
}
const color=n=>new T.Color(n);
const shaftMat=celMaterial({color:0x9e8051});
const socketMat=celMaterial({color:0x74654d});
const paperMat=celMaterial({vertexColors:true,side:T.DoubleSide});
function rotorGeometry(){
 const b=meshData();
 for(let i=0;i<4;i++){
  const a=i*Math.PI/2,v=(r,theta,k=0)=>[Math.cos(a+theta)*r,Math.sin(a+theta)*r,k];
  // A squared-off folded paper blade; the crease catches a different shade.
  const center=v(.035,0,.008),tip=v(1,0,0),corner=v(.88,.78,0),fold=v(.42,1.14,.24);
  face(b,center,tip,corner,color(0xcbd1cb));
  face(b,center,corner,fold,color(0xffffff));
  face(b,center,fold,v(.09,.98,.17),color(0xe1e1d8));
 }
 // Tiny paper fastener at its actual axle, not a heavy hub.
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4,c=(i+1)*Math.PI/4;
  const r=.048,tail=-.155,hub=.25;
  const at=(u,z)=>[r*Math.cos(u),r*Math.sin(u),z];
  face(b,at(a,tail),at(c,tail),at(c,hub),color(0xbcb8a6));
  face(b,at(a,tail),at(c,hub),at(a,hub),color(0xbcb8a6));
  face(b,[0,0,.25],[.075*Math.cos(a),.075*Math.sin(a),.25],[.075*Math.cos(c),.075*Math.sin(c),.25],color(0xfdf7dc));
 }
 return geometryFor(b);
}
export function mountWindPinwheels(parent,sites,{height,wind=null,soft=false}={}){
 const poles=new T.InstancedMesh(new T.CylinderGeometry(PINWHEEL_SHAFT/2,PINWHEEL_SHAFT/2,1,6),shaftMat,sites.length);
 poles.name='pinwheel-pole';
 const sockets=new T.InstancedMesh(new T.CylinderGeometry(.045,.05,.055,6),socketMat,sites.length);
 sockets.name='pinwheel-ground-sockets';
 const rotors=new T.InstancedMesh(rotorGeometry(),paperMat,sites.length);rotors.name='pinwheel-folded-paper';rotors.instanceMatrix.setUsage(T.DynamicDrawUsage);
 const stub=new T.Object3D(),tint=new T.Color(),bases=sites.map(s=>s.baseY??height(s.x,s.z));
 const set=(o,i,x,y,z,sx,sy,sz,yaw=0,roll=0)=>{
  stub.position.set(x,y,z);stub.rotation.set(0,yaw,roll,'YXZ');stub.scale.set(sx,sy,sz);stub.updateMatrix();o.setMatrixAt(i,stub.matrix);
 };
 sites.forEach((s,i)=>{
  const y=bases[i];
  set(poles,i,s.x,y+s.h/2-.012,s.z,1,s.h,1);poles.setColorAt(i,tint.setScalar(.89+.11*Math.sin(i*1.82)**2));
  set(sockets,i,s.x,y+.014,s.z,1,1,1);if(s.roofId)sockets.setColorAt(i,tint.setHex(0xc6b6a1));else sockets.setColorAt(i,tint.setScalar(1));
  rotors.setColorAt(i,tint.setHex(s.color));
 });
 const update=t=>{
  // Shared coastal time, independent phases and speed, gentle reduced motion.
  const time=wind?.time?.value??t,rate=soft?.63:1;
  sites.forEach((s,i)=>{
   const speed=(4.2+2.1*(.5+.5*Math.sin(i*2.7)))*rate;
   const roll=s.phase+time*speed+.34*Math.sin(time*1.8+s.phase);
   set(rotors,i,s.x,bases[i]+s.h-.025,s.z+.031,s.r,s.r,s.r,s.yaw,roll);
  });
  rotors.instanceMatrix.needsUpdate=true;
 };
 update(0);
 for(const o of [poles,sockets,rotors]){o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true;o.computeBoundingSphere();}
 rotors.boundingSphere.radius+=.24;
 parent.add(poles,sockets,rotors);return {poles,sockets,rotors,update};
}
