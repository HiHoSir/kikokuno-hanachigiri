import * as T from './assets/three.mjs';
import {base,streamX,streamWidth} from './world.mjs?v=sawaneQuality1';
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const fract=x=>x-Math.floor(x);
const hash=n=>fract(Math.sin(n*79.13+18.47)*35129.049);
export const BROOK_ROCKS=[[-6.05,-.31,.72],[-3.94,.24,.64],[-2.24,-.38,.57],[.34,.29,.69],[3.05,-.24,.77],[5.7,.40,.56],[9.65,-.14,.62],[-10.3,.32,.54]];
export const flowSpeed=q=>.38+1.48*(1-Math.min(1,Math.abs(q))**1.65);
export function flowZ(z,t,q){return z+t*flowSpeed(q);}
export function surfacePoint(z,q,h=.018){
 const x=streamX(z)+clamp(q,-.945,.945)*(streamWidth(z)-.065);
 return [x,base(x,z)-.255+h,z];
}
export function wakePoint(z,q,r,side,u){
 const xx=q+side*r*(.53+.39*Math.sin(Math.PI*Math.min(1,u)*.86))/(streamWidth(z)-.065);
 return [...surfacePoint(z+r*(-.63+u*3.8),xx,.024),.139*Math.sin(Math.PI*u)**.68*(1-.52*u)];
}
function bend(q,z){
 for(const [rz,rq,r] of BROOK_ROCKS){
  const f=(z-rz)/r,d=(q-rq)*streamWidth(rz);
  if(f< -1.5||f>3.4||Math.abs(d)>r*1.44)continue;
  const spread=Math.sqrt(Math.max(0,1-((f-.14)/(f<=.14?1.64:3.26))**2))*r;
  q+=(q<rq?-1:1)*Math.max(0,spread*1.18-Math.abs(d)*.76)/streamWidth(z);
 }
 return q;
}
export function buildInkBrook(scene,soft){
 const current=new T.Group();current.name='ink-brook';scene.add(current);
 const add=(count,color,opacity)=>{
  const geometry=new T.BufferGeometry();
  const p=new Float32Array(count*18);
  const attr=new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage);
  geometry.setAttribute('position',attr);
  const m=new T.Mesh(geometry,new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,side:T.DoubleSide}));
  m.frustumCulled=false;m.renderOrder=2;current.add(m);
  let k=0;
  return {reset(){k=0;},strip(a,b,wa,wb){
   const aa=[a[0]-wa,a[1],a[2]],ab=[a[0]+wa,a[1],a[2]],ba=[b[0]-wb,b[1],b[2]],bb=[b[0]+wb,b[1],b[2]];
   p.set([...aa,...ab,...ba,...ab,...bb,...ba],k); k+=18;
  },flush(){attr.needsUpdate=true;}};
 };
 const lanes=soft?9:12,len=soft?29:34,
  bright=add(lanes*len*3,0xe4eee1,.78),shadow=add(lanes*len*3,0x316663,.61),
  wakes=add(BROOK_ROCKS.length*2*3*4,0xf0f1dd,.87),chips=add(BROOK_ROCKS.length*6,0xd4eeeb,.72);
 function ripple(data,i,j,t){
  const salt=i*52+j*13,q=-.90+1.8*i/(lanes-1)+(hash(salt)-.5)*.09;
  const z=-21.8+fract((flowZ(j*44/len+hash(salt*2.9)*1.28+i*2.53,t,q))/44.8)*44.8;
  const length=.24+hash(salt*1.81)**1.4*(Math.abs(q)>.68?.53:1.28);
  let a,w=0;
  for(let k=0;k<4;k++){
   const p=k/3, zz=Math.min(23.49,z+p*length), bank=bend(q+.036*Math.sin(zz*1.46+salt)+.023*Math.sin(p*2.9+salt),zz);
   const b=surfacePoint(zz,bank,.022);
   const wide=(.017+.042*hash(salt*3.24))*Math.sin(Math.PI*p);
   if(k)data.strip(a,b,w,wide);a=b;w=wide;
  }
 }
 return t=>{
  for(const d of [bright,shadow,wakes,chips])d.reset();
  for(let i=0;i<lanes;i++)for(let j=0;j<len;j++)ripple((i+j)%4===1?shadow:bright,i,j,t);
  let id=0;
  for(const [z,q,r] of BROOK_ROCKS){
   for(const side of [-1,1])for(let row=0;row<3;row++){
    const off=fract(t*(.44+.07*row)+row/3+id*.097), u=.045+.83*off;
    let a;
    for(let k=0;k<=4;k++){
     const b=wakePoint(z,q+side*.031*row,r,side,Math.min(.999,u+k*.035));
     b[3]*=.57+.43*Math.sin(k/4*Math.PI);
     if(k)wakes.strip(a,b,a[3],b[3]); a=b;
    }
   }
   for(let j=0;j<6;j++){
    const u=fract(t*(.59+j*.033)+j*.167+id*.68),side=j%2===0?1:-1;
    const a=wakePoint(z,q,r,side,.03+u*.55),b=wakePoint(z,q,r,side,.08+u*.59);
    a[1]+=.17*Math.sin(Math.PI*u)*(1-u);b[1]+=.13*Math.sin(Math.PI*u)*(1-u);
    chips.strip(a,b,.025*(1-u),.003);
   }
   id++;
  }
  for(const d of [bright,shadow,wakes,chips])d.flush();
 };
}
