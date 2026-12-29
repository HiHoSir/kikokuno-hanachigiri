import * as T from './assets/three.mjs';
import {base,streamX,streamWidth} from './world.mjs?v=walkAssist1';
import {seatedTerrain} from './foundation.mjs?v=walkAssist1';
import {BROOK_ROCKS,surfacePoint} from './brook-ink.mjs?v=walkAssist1';

const fract=x=>x-Math.floor(x);
const noise=i=>fract(Math.sin(i*117.51+3.62)*25567.15);
export const SUN=Object.freeze([-12,18,13]);
// Light gaps at the trail edge and beside the fields, not a screen overlay.
export const INSECT_SPOTS=Object.freeze([[-8.22,13.6],[-4.7,10.4],[-.75,7.2],[2.8,1],[6.08,-4.28],[10.55,-5.4],[11.93,4.2]]);
export function insectPoint(x,z,id,t){
 const speed=.58+noise(id+3)*.58, a=t*speed+id*7.9;
 const px=x+.43*Math.sin(a)+.24*Math.sin(a*2.32+id),pz=z+.46*Math.cos(a*.79+id)+.18*Math.sin(a*2.75);
 return {x:px,z:pz,y:base(px,pz)+.79+.12*noise(id+7)+.22*Math.sin(a*1.61)};
}
export function splashPoint(z,q,r,id,u){
 const side=id%2===0?1:-1, salt=id+z*4.3;
 const zz=z+r*(-.89+u*(.88+noise(salt)*1.31));
 const xx=q+side*r*(.49+u*.88)/(streamWidth(zz)-.065), lift=4*u*(1-u)*(.26+.38*noise(salt+3));
 const [x,y]=surfacePoint(zz,xx,.025);
 return {x,y:y+lift,z:zz,lift};
}

export function buildValleyLife(scene,soft){
 const group=new T.Group();group.name='valley-life';scene.add(group);
 const right=new T.Vector3(),up=new T.Vector3(),projected=new T.Vector3();
 const batch=(count,color,opacity,order)=>{
  const geometry=new T.BufferGeometry(), p=new Float32Array(count*9);
  const attr=new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage);
  geometry.setAttribute('position',attr);geometry.setDrawRange(0,0);
  const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({color,opacity,transparent:true,depthWrite:false,side:T.DoubleSide}));
  mesh.frustumCulled=false;mesh.renderOrder=order;mesh.userData.transient=true;group.add(mesh);
  let k=0;
  const vertex=(x,y,z,u,v)=>{p[k++]=x+right.x*u+up.x*v;p[k++]=y+right.y*u+up.y*v;p[k++]=z+right.z*u+up.z*v;};
  return {reset(){k=0;},dot(b,w,h,slant=0){
   const {x,y,z}=b;
   vertex(x,y,z,-w,-h*.5);vertex(x,y,z,w,-h*.5);vertex(x,y,z,slant,h);
  },flush(){geometry.setDrawRange(0,k/3);attr.needsUpdate=true;}};
 };
 const N=soft?11:15, M=soft?3:5;
 const water=batch(BROOK_ROCKS.length*N,0xe5fbeb,.81,5);
 const gnat=batch(INSECT_SPOTS.length*M,0x564b27,.70,5),wing=batch(INSECT_SPOTS.length*M,0xfaf0be,.71,6);
 function visible(p,cam,dist){
  if(Math.abs(p.x-cam.position.x)>dist||Math.abs(p.z-cam.position.z)>dist)return false;
  projected.set(p.x,p.y,p.z).project(cam);
  return projected.z<1&&projected.z>0&&Math.abs(projected.x)<1.09&&Math.abs(projected.y)<1.14;
 }
 return (t,cam)=>{
  cam.updateMatrixWorld();
  right.setFromMatrixColumn(cam.matrixWorld,0);up.setFromMatrixColumn(cam.matrixWorld,1);
  water.reset();gnat.reset();wing.reset();
  for(const [z,q,r] of BROOK_ROCKS){
   if(Math.hypot(streamX(z)-cam.position.x,z-cam.position.z)>18)continue;
   for(let i=0;i<N;i++){
    const u=fract(t*(1.11+.31*noise(z+i))+noise(z*4.3+i)*.99),p=splashPoint(z,q,r,i,u);
    if(u<.05||u>.94||seatedTerrain(p.x,p.z).y>p.y||!visible(p,cam,14))continue;
    const close=Math.hypot(p.x-cam.position.x,p.z-cam.position.z)<6;
    const radius=(.014+.017*noise(i+z))*(.53+.59*Math.sin(Math.PI*u));
    const upward=u<.47;
    water.dot(p,radius,radius*(1+(close?3.0:1.8)*Math.abs(2*u-1)),(i%2?1.24:-.96)*radius*(upward?1:-.57));
   }
  }
  for(const [k,[x,z]] of INSECT_SPOTS.entries()){
   if(Math.hypot(x-cam.position.x,z-cam.position.z)>11)continue;
   for(let i=0;i<M;i++){
    const id=k*9+i,p=insectPoint(x,z,id,t),flutter=Math.sin(t*(13+i*.9)+id);
    if(!visible(p,cam,9)||seatedTerrain(p.x,p.z).y>p.y)continue;
    const size=.011+.004*noise(id);
    gnat.dot(p,size,size*.78);
    if(flutter>.06)wing.dot(p,size*(1+flutter*1.8),size*1.64,flutter*size);
   }
  }
  water.flush();gnat.flush();wing.flush();
 };
}
