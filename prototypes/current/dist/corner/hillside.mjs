// Environment geometry lives in the same x/y/z space as the village. It is a
// backing layer, not part of the playable terrain or sprite depth buffer.
import {ranges} from './model.mjs';
const g=ranges.ground;
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
const mix=(a,b,f)=>a.map((n,i)=>n+(b[i]-n)*f);
const h=(n)=>{const p=Math.sin(n*15.749+1.125)*43758.52;return p-Math.floor(p);};
export function hillsideHeight(x,z){
 const gap=Math.max(0,g.x0-x,x-g.x1,g.z0-z,z-g.z1);
 const near=smooth(gap/6.2);
 const base=-.315-.072*Math.min(gap,2.5);
 const cuts=-1.0*Math.exp(-(((x+6)/4.8)**2))*Math.exp(-(((z+7.5)/6.4)**2));
 const rises=1.38*Math.sin(x*.27+z*.14)+.94*Math.cos(z*.41-x*.17);
 const shoulder=2.6*Math.exp(-(((x-7.2)/5.3)**2)-((z+9)/4.2)**2);
 return base+near*(cuts+rises+shoulder-.73);
}
const ground=(x,z)=>[x,hillsideHeight(x,z),z];
export const treeBases=Object.freeze([
 [-6.86,-3.9,2.18],[6.90,-3.38,2.36],[6.94,-5.43,2.23],
 [-7.03,2.61,1.36],[7.05,1.71,1.32],[-7.05,5.58,1.67],
 [-8.62,-1.82,2.1],[8.12,-6.85,2.95],[-7.73,-7.56,2.40],
 [-5.4,-7.11,2.89],[-2.9,-7.38,2.34],[.58,-7.89,2.5],
 [3.78,-7.9,2.74],[5.72,-8.6,2.9],[8.55,-1.25,1.53],
 [-9.26,1.11,2.1],[-10.57,-4.13,2.4],
]);
export function hillsideGeometry(){
 const v=[];
 const tri=(a,b,c,col)=>{for(const p of [a,b,c])v.push(...p,...col);};
 const layer=(x,z)=>{
  const d=Math.hypot(x*.72,(z-1)*1.06);
  const f=smooth((d-6)/18);
  // Distant faces fade into the same valley haze rather than touching a horizon.
  const moor=mix([79,91,67],[106,128,119],f*.83);
  return mix(moor,[133,149,139],smooth((-z-10)/21)*.6);
 };
 const face=(a,b,c)=>{
  const x=(a[0]+b[0]+c[0])/3,z=(a[2]+b[2]+c[2])/3;
  const n=(a[1]-c[1])*.11+(b[1]-a[1])*.065;
  const dose=(h(Math.floor(x*12)+Math.floor(z*23)*35)-.5)*.06;
  tri(a,b,c,layer(x,z).map(y=>y*(1+n+dose)));
 };
 const size=1.25;
 for(let z=-30;z<13;z+=size)for(let x=-25;x<25;x+=size){
  const a=ground(x,z),b=ground(x+size,z),c=ground(x+size,z+size),d=ground(x,z+size);
  face(a,b,d);face(b,c,d);
 }
 function fir(x,z,height,k){
  const y=hillsideHeight(x,z), steps=8;
  const haze=.11+Math.min(.40,Math.max(0,-z-3)*.038);
  const warm=k===3||k===5||k===14;
  const colors=warm?[[89,77,54],[122,97,61],[145,112,68]]:[[38,64,57],[54,82,66],[70,96,72]];
  const mist=[112,136,125];
  const ring=(cx,yy,cz,radius,phase=0)=>Array.from({length:steps},(_,i)=>{
   const a=i*Math.PI*2/steps+phase,r=radius*(.86+h(k*17+i*3+phase)*.25);
   return [cx+Math.cos(a)*r,yy,cz+Math.sin(a)*r];
  });
  const trunk=ring(x,y-.035,z,height*.028),top=ring(x+.023,y+height*.54,z,height*.017);
  for(let i=0;i<steps;i++){
   const j=(i+1)%steps,c=mix([66,61,44],mist,haze);
   tri(trunk[i],trunk[j],top[j],c);tri(trunk[i],top[j],top[i],c);
  }
  for(let j=0;j<5;j++){
   const yy=y+height*(.21+.124*j);
   const a=ring(x,yy,z,height*(.318-.048*j),j*.26), b=ring(x,yy+height*.055,z,height*(.243-.032*j),j*.26+.06);
   const tip=[x+.028*j,yy+height*(j===4?.295:.33),z-.016*j];
   for(let i=0;i<steps;i++){
    const l=(i+1)%steps, c=mix(colors[i<=2?0:i<=5?1:2],mist,haze);
    tri(a[i],a[l],b[l],c.map(q=>q*.86));tri(a[i],b[l],b[i],c.map(q=>q*.86));
    tri(b[i],b[l],tip,c);
   }
  }
 }
 treeBases.forEach((t,k)=>fir(...t,k));
 for(let i=0;i<110;i++){
  const x=26*(h(i*7)-.5),z=21*h(i*13+5)-13, gap=Math.max(g.x0-x,x-g.x1,g.z0-z,z-g.z1);
  if(gap<.20)continue;
  const a=ground(x,z), dx=.06+h(i*45+6)*.13,dz=.12+h(i*75)*.19;
  const b=ground(x+dx,z+dz),c=[x+dx*.35,a[1]+.08+h(i*52)*.24,z];
  a[1]+=.016;b[1]+=.016;
  const col=mix([56,73,57],[113,123,80],h(i*61));
  tri(a,b,c,col);tri(a,ground(x-dx*.8,z+dz*.84),c,col);
 }
 return new Float32Array(v);
}
