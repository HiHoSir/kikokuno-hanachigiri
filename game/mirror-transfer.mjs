import * as T from './assets/three.mjs';
import {mirrorFace} from './opening.mjs?v=walkAssist1';

// Fixed world coordinates and occlusion put the light on the bronze, not on the screen.
export function mirrorTransfer(){
 const group=new T.Group();group.position.set(...mirrorFace);group.visible=false;
 const mat=(color,opacity=1)=>new T.MeshBasicMaterial({color,opacity,transparent:true,side:T.DoubleSide,depthWrite:false});
 function part(geometry,material,z){
  const mesh=new T.Mesh(geometry,material);mesh.position.z=z;mesh.userData.inkForm=2;group.add(mesh);return mesh;
 }
 const amber=part(new T.CircleGeometry(.214,44),mat(0xf2d997),.010);
 const heart=part(new T.CircleGeometry(.203,40),mat(0xe1fff0),.012);
 const bands=Array.from({length:4},(_,i)=>part(new T.RingGeometry(.24,.25,44),mat(i%2?0xe8ffed:0xffdfa0),.038));
 const lightGeo=new T.OctahedronGeometry(1,0);
 const sparks=Array.from({length:22},(_,i)=>part(lightGeo,mat(i%3?0xe2fff1:0xffe2aa),0));
 return {group,update(t,energy,reduced){
  group.visible=energy>.008;
  if(!group.visible)return;
  amber.material.opacity=energy*.91;
  heart.material.opacity=energy*(.42+.18*Math.sin(t*3));
  heart.scale.setScalar(.78+.19*energy);
  const span=Math.max(0,t-12.05);
  for(const [i,ring] of bands.entries()){
   if(reduced&&i>1){ring.visible=false;continue;}
   ring.visible=span>i*.20;
   const p=reduced?i*.25:((span-i*.20)*.57)%1;
   ring.scale.setScalar(.91+p*(1.44+.67*energy));
   ring.position.z=.028+p*.81;
   ring.material.opacity=energy*(1-p)*.84;
  }
  for(const [i,m] of sparks.entries()){
   m.visible=!reduced;
   if(!m.visible)continue;
   const p=(span*(.37+(i%3)*.038)+i*.099)%1,a=i*2.39996+.70*p;
   const r=(.13+(i%4)*.03)+p*(.25+(i%5)*.11);
   m.position.set(Math.cos(a)*r,Math.sin(a)*r*.72+p*p*.32,.07+p*(.54+(i%3)*.16));
   m.scale.setScalar(.011+(1-p)*(.014+(i%3)*.005));
   m.material.opacity=energy*Math.sin(Math.PI*p)*.9;
  }
 }};
}
