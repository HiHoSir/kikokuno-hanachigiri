import * as T from './assets/three.mjs';
import {worldCrackCenter} from './overland.mjs?v=boatCameraClear1';
const clamp=t=>Math.min(1,Math.max(0,t));
const smooth=t=>{t=clamp(t);return t*t*(3-2*t);};
export const REPAIR_SECONDS=6.4;
// Dedicated cinematic only. The ordinary exploration camera is untouched.
export function repairShot(seconds,aspect=1.6){
 const t=clamp(seconds/REPAIR_SECONDS),progress=smooth((seconds-1.15)/3.65),wide=aspect<.85?1.34:1;
 const cx=worldCrackCenter(-10),focus=[cx+.45+1.1*t,1.25,-10-.35*t];
 return {progress,fade:Math.max(1-clamp(seconds/.58),clamp((seconds-(REPAIR_SECONDS-.62))/.62)),
  eye:[focus[0]-9.5*wide,focus[1]+10.4*wide,focus[2]+11.9*wide],focus,fov:43,
  finished:seconds>=REPAIR_SECONDS};
}
const seeded=(i,j)=>{const n=Math.sin(i*23.16+j*53.41)*43758.545;return n-Math.floor(n);};
// The original and repaired triangle arrays share X/Z; interpolate real
// vertex heights and colors. Traversability unlocks only at the final frame.
export function createFissureRepair(scene,broken,healed,scar,heightAt,setResolved){
 let source=null,last=-1;
 const geom=broken.geometry,target=healed.geometry;
 const attrs=['position','color','soilPaint'];
 const dust=new T.Group();dust.name='earth-repair-dust';dust.visible=false;scene.add(dust);
 const dustGeo=new T.SphereGeometry(.27,7,5);
 const motes=Array.from({length:28},(_,i)=>{
  const p=new T.Mesh(dustGeo,new T.MeshBasicMaterial({color:i%5===0?0xebc783:0xb49a76,transparent:true,opacity:0,depthWrite:false}));
  p.name='repair-earth-mote';dust.add(p);return p;
 });
 const seamGeo=new T.BufferGeometry(),seg=34;
 seamGeo.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(seg*18),3));
 const seamMat=new T.MeshBasicMaterial({color:0xe8bd69,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide});
 const seam=new T.Mesh(seamGeo,seamMat);seam.name='earth-repair-seam';dust.add(seam);seam.frustumCulled=false;
 let scarOriginal=null;
 const scarMat=scar.material.clone();scar.material=scarMat;
 function init(){
  scarOriginal=scar.geometry.attributes.position.array.slice();
  source={};for(const key of attrs){const a=geom.getAttribute(key),b=target.getAttribute(key);if(a&&b&&a.array.length===b.array.length)source[key]=a.array.slice();}
 }
 function restoreOriginal(){
  if(!source||last===0)return;
  for(const [key,a] of Object.entries(source)){const attr=geom.getAttribute(key);attr.array.set(a);attr.needsUpdate=true;}
  geom.computeVertexNormals();geom.computeBoundingSphere();last=0;dust.visible=false;
  if(scarOriginal){const a=scar.geometry.attributes.position;a.array.set(scarOriginal);a.needsUpdate=true;}
  scarMat.opacity=1;scarMat.transparent=false;scarMat.depthWrite=true;
 }
 function progress(value){
  const u=clamp(value);
  if(u===0){restoreOriginal();setResolved(false);dust.visible=false;return;}
  if(!source)init();
  if(u===1){restoreOriginal();setResolved(true);dust.visible=false;return;}
  setResolved(false);
  if(Math.abs(u-last)>.002){
   for(const [key,a] of Object.entries(source)){const attr=geom.getAttribute(key),b=target.getAttribute(key).array;
    for(let i=0;i<a.length;i++)attr.array[i]=a[i]+(b[i]-a[i])*u;attr.needsUpdate=true;}
   geom.computeVertexNormals();geom.computeBoundingSphere();last=u;
  }
  scar.visible=u<.86;scarMat.transparent=true;scarMat.depthWrite=false;scarMat.opacity=1-u;
  if(scarOriginal){const a=scar.geometry.attributes.position;for(let i=1;i<a.array.length;i+=3)a.array[i]=scarOriginal[i]*(1-u)+(heightAt(a.array[i-1],a.array[i+1],true)+.026)*u;a.needsUpdate=true;}
  dust.visible=true;seamMat.opacity=.78*Math.sin(Math.PI*u);
  const a=seamGeo.attributes.position.array;
  const pt=(z,sign)=>{const x=worldCrackCenter(z)+sign*(.024+.06*Math.sin(Math.PI*u));return [x,heightAt(x,z,false)*(1-u)+heightAt(x,z,true)*u+.065,z];};
  for(let i=0;i<seg;i++){const z=-19+i*.44,z2=z+.44;const p=pt(z,-1),q=pt(z,1),r=pt(z2,1),s=pt(z2,-1);a.set([...p,...q,...r,...p,...r,...s],i*18);}
  seamGeo.attributes.position.needsUpdate=true;
  for(let i=0;i<motes.length;i++){
   const p=motes[i],v=clamp((u-seeded(i,3)*.24)/.76),z=-19+seeded(i,2)*14,x=worldCrackCenter(z)+(seeded(i,1)-.5)*3;
   const y=heightAt(x,z,false)*(1-u)+heightAt(x,z,true)*u;
   p.position.set(x+(seeded(i,4)-.3)*v*.95,y+.08+1.5*Math.sin(Math.PI*v),z+(seeded(i,5)-.5)*v);
   p.scale.setScalar(.5+v*1.45);p.material.opacity=.28*Math.sin(Math.PI*v);p.visible=v>0&&v<1;
  }
 }
 return {progress,reset:restoreOriginal};
}
