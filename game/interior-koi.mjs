import * as T from './assets/three.mjs';

// A small submerged koi school. No sprite billboarding, water-surface
// overlay, reflection pass or per-frame geometry allocation.
const palettes=[
 [0xf5ead7,0xde4927,0x603d35],
 [0xffefd9,0xce3521,0x6d5141],
 [0xf6b342,0xb15824,0x785032],
];
const rings=[[-.126,.010,.010],[-.101,.021,.020],[-.065,.038,.028],[-.015,.048,.037],[.042,.044,.035],[.094,.029,.027],[.129,.015,.014],[.134,.004,.004]];
const color=(hex)=>new T.Color(hex);
function bodyGeometry(palette,variant){
 const n=12,v=[],c=[],idx=[];
 const base=color(palette[0]),patch=color(palette[1]),dark=color(palette[2]);
 for(let i=0;i<rings.length;i++){
  const [z,rx,ry]=rings[i];
  for(let j=0;j<n;j++){
   const a=j*Math.PI*2/n,top=Math.sin(a),x=Math.cos(a);
   v.push(x*rx,top*ry,z);
   // Broad red/amber fields, not random speckles; cream belly is preserved.
   const field=Math.sin(i*1.52+variant*2.4)+.8*Math.cos(a+variant*.95+i*.25);
   const tone=top>-.35&&field>.54?patch.clone():base.clone();
   if(top>.45&&field>1.21&&variant===1)tone.lerp(dark,.20);
   if(top<-.45)tone.lerp(new T.Color(0xf3e7c5),.30);
   c.push(tone.r,tone.g,tone.b);
  }
 }
 for(let i=0;i<rings.length-1;i++)for(let j=0;j<n;j++){
  const a=i*n+j,b=i*n+(j+1)%n,q=a+n,e=b+n;idx.push(a,b,q,b,e,q);
 }
 // Small nose and tail-base caps.
 for(let j=1;j<n-1;j++){idx.push(0,j+1,j);const a=(rings.length-1)*n;idx.push(a,a+j,a+j+1);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
function finGeometry(points,faces){
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));geo.setIndex(faces);geo.computeVertexNormals();return geo;
}
const bodyMaterial=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
const finGeo=finGeometry([
 [0,0,0],[-.034,.004,-.049],[-.046,.008,-.092],[-.016,0,-.072],
 [0,0,-.055],[.016,0,-.072],[.046,.008,-.092],[.034,.004,-.049],
 ],[0,1,3,1,2,3,0,3,4,0,4,5,0,5,7,5,6,7]);
 const pectoralGeo=finGeometry([[0,0,0],[.036,-.006,-.023],[.058,-.015,-.049],[.028,-.018,-.041],[0,-.005,-.035]],[0,1,4,1,2,3,1,3,4]);
 const eyeGeo=new T.SphereGeometry(.0044,6,4);
 const eyeMat=new T.MeshBasicMaterial({color:0x3b2e23});
function makeKoi(index){
 const fish=new T.Group();fish.name='room-pond-koi-'+index;
 const palette=palettes[index];
 const finMat=new T.MeshLambertMaterial({color:palette[1],side:T.DoubleSide});
 const body=new T.Mesh(bodyGeometry(palette,index),bodyMaterial);fish.add(body);
 const tail=new T.Group();tail.name='koi-tail';tail.position.z=-.121;
 tail.add(new T.Mesh(finGeo,finMat));fish.add(tail);
 for(const side of [-1,1]){
  const fin=new T.Mesh(pectoralGeo,finMat);fin.position.set(.030*side,-.009,.048);fin.scale.x=side;fish.add(fin);
  const eye=new T.Mesh(eyeGeo,eyeMat);eye.position.set(.024*side,.014,.105);fish.add(eye);
 }
 fish.scale.setScalar([1.08,.96,.88][index]);return {fish,tail};
}
export function mountInteriorKoi(parent,{cx,cz,grade,waterRing}){
 const xs=waterRing.map(p=>p[0]),zs=waterRing.map(p=>p[1]);
 const rx=(Math.max(...xs)-Math.min(...xs))/2,rz=(Math.max(...zs)-Math.min(...zs))/2;
 const school=[0,1,2].map(i=>{const f=makeKoi(i);parent.add(f.fish);return f;});
 function update(t){
  for(const [i,{fish,tail}] of school.entries()){
   const a=t*.39+i*Math.PI*2/3,rr=.48+.035*Math.sin(t*.3+i*1.7);
   const x=rx*rr,z=rz*(rr-.025);
   const dx=-x*Math.sin(a),dz=z*Math.cos(a);
   fish.position.set(cx+x*Math.cos(a),grade-.166+.007*Math.sin(t*.83+i),cz+z*Math.sin(a));
   fish.rotation.y=Math.atan2(dx,dz);
   fish.rotation.z=.055*Math.sin(t*5+i);
   tail.rotation.y=.30*Math.sin(t*6.1+i*2.3);
  }
 }
 update(0);return {school,update};
}
