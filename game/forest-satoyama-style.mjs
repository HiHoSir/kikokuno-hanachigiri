// Local Shizukumori art only: no paths, story flags or colliders changed.
import * as T from './assets/three.mjs';
import {meshData,face,geometryFor} from './ink-props.mjs?v=rockPaint1';
import {celMaterial} from './toon.mjs';
import {floorNoise} from './forest-floor-style.mjs?v=forestFloor1';
const smooth=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t);};
const rand=(a,b)=>{const n=Math.sin(a*91.17+b*43.76)*43758.5453;return n-Math.floor(n);};
const color=n=>new T.Color(n);
// Irregular, broad patches of light and shade, painted into the actual
// terrain vertices (no floating overlay, z-fighting, or dynamic shadow pass).
export function woodlandDapple(x,z,{managed=0,trail=0,gap=0}={}){
 const coarse=floorNoise(x*.41+11,z*.41-7),fine=floorNoise(x*1.11,z*1.19+13);
 const patch=smooth(.34,.73,.67*coarse+.33*fine);
 const base=.63+.20*managed+.14*gap;
 return 1+(base+(1-base)*patch-base-.07)*(.72+.28*trail);
}
export const villageRimRetention=d=>.34+.58*smooth(1.4,7.0,d);
const quad=(g,a,b,c,d,col)=>{face(g,a,b,c,col);face(g,a,c,d,col);};
function supports(g,x,y,z,w,d){
 const a=[x-w/2,y,z-d/2],b=[x+w/2,y,z-d/2],c=[x+w/2,y,z+d/2],d0=[x-w/2,y,z+d/2];
 const h=.055,A=[a[0],y+h,a[2]],B=[b[0],y+h,b[2]],C=[c[0],y+h,c[2]],D=[d0[0],y+h,d0[2]];
 quad(g,A,D,C,B,color(0x8b7050));quad(g,a,b,B,A,color(0x72553e));quad(g,b,c,C,B,color(0x72553e));quad(g,c,d0,D,C,color(0x634932));quad(g,d0,a,A,D,color(0x634932));
}
// A single static batch of uneven, real cut timber. Longitudinal bark and
// growth rings are mesh color detail; ends follow the slope instead of floating.
export function mountSatoyamaTimber(scene,p,height,{weathered=false,kind='woodwork'}={}){
 const data=meshData(),n=weathered?4:5;
 const r=Math.min(.17,p.w/(2*n+.8)),step=r*1.84;
 const len=p.d-.13,base=(x,z)=>height(x,z);
 for(const sign of [-1,1]){
  const z=p.z+sign*p.d*.28;
  supports(data,p.x,base(p.x,z)-.01,z,p.w*.89,.11);
 }
 for(let row=0;row<2;row++)for(let i=0;i<n-row;i++){
  const j=i+row*n,x=p.x+(i-(n-row-1)/2)*step,rad=r*(.87+.12*rand(j,7));
  const z0=p.z-len/2+.04*rand(j,3),z1=p.z+len/2-.06*rand(j,4);
  const center=z=>base(x,z)+r+.055+row*r*1.72,steps=12;
  const ring=(k,z,radius=rad)=>{
   const a=k/steps*Math.PI*2,rr=radius*(.91+.09*rand(j,k)+.035*Math.sin(k*2.3+j));
   return [x+Math.cos(a)*rr,center(z)+Math.sin(a)*rr,z];
  };
  for(let k=0;k<steps;k++){
   const moss=weathered&&Math.sin((k+.5)/steps*Math.PI*2)>.48&&rand(j,k)>.47;
   const c=color(moss?0x82905b:weathered?0x776046:0x796046).multiplyScalar(.83+.26*rand(j,k));
   quad(data,ring(k,z0),ring(k+1,z0),ring(k+1,z1),ring(k,z1),c);
  }
  for(const z of [z0,z1]){
   const rings=[0,.24,.32,.56,.64,.83,1],colors=[0xaf915f,0xbea473,0xb09768,0xc3a876,0xb19768,0xbba06c];
   for(let band=0;band<rings.length-1;band++)for(let k=0;k<steps;k++){
    const c=color(colors[band]).multiplyScalar((weathered?.91:1)*(.92+.12*rand(j,k)));
    const a=ring(k,z,rad*rings[band]),b=ring(k+1,z,rad*rings[band]),c0=ring(k+1,z,rad*rings[band+1]),d=ring(k,z,rad*rings[band+1]);quad(data,a,b,c0,d,c);
   }
  }
 }
 const mesh=new T.Mesh(geometryFor(data),celMaterial({vertexColors:true,side:T.DoubleSide}));mesh.name='satoyama-timber-'+kind;scene.add(mesh);return mesh;
}
