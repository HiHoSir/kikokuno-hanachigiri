const unit=(x,y,z)=>{const m=Math.hypot(x,y,z);return [x/m,y/m,z/m];};
export const SUN=Object.freeze(unit(-.59,.77,.25));
const [lx,ly,lz]=SUN;
const [rx,ry,rz]=unit(lz,0,-lx);
const [ux,uy,uz]=[ly*rz,lz*rx-lx*rz,-ly*rx];
const N=512, scale=28, mid=N*.5;
const taps=[[-1.65,-.3],[1.65,.3],[-.4,-1.45],[.4,1.45],[0,0]];
function lightSpace(x,y,z){
 return [mid+(x*rx+y*ry+z*rz)*scale,mid+(x*ux+y*uy+z*uz)*scale,x*lx+y*ly+z*lz];
}
export function surfaceLight(m,i,view){
 const ax=m[i+6]-m[i],ay=m[i+7]-m[i+1],az=m[i+8]-m[i+2];
 const bx=m[i+12]-m[i],by=m[i+13]-m[i+1],bz=m[i+14]-m[i+2];
 const x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx;
 const l=Math.hypot(x,y,z);
 if(l<1e-7)return [0,0,0];
 // Mesh faces are double sided. The visible side points towards the view.
 const k=(x*view[0]+y*view[1]+z*view[2]<0?-1:1)/l;
 const sun=Math.max(0,(x*lx+y*ly+z*lz)*k);
 if(sun<.08)return [sun,0,0];
 // Each filter sample compares against its own point on the receiving plane,
 // not the central pixel depth (which would shadow a flat lit floor).
 return [sun,-(x*rx+y*ry+z*rz)*k/(sun*scale),-(x*ux+y*uy+z*uz)*k/(sun*scale)];
}
export function sunMap(mesh){
 const depth=new Float32Array(N*N);depth.fill(-Infinity);
 for(let i=0;i<mesh.length;i+=18){
  const [a,b,c]=[0,6,12].map(k=>lightSpace(mesh[i+k],mesh[i+k+1],mesh[i+k+2]));
  const det=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);
  if(Math.abs(det)<1e-5)continue;
  const x0=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0]))),x1=Math.min(N-1,Math.ceil(Math.max(a[0],b[0],c[0])));
  const y0=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1]))),y1=Math.min(N-1,Math.ceil(Math.max(a[1],b[1],c[1])));
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
   const du=x+.5-c[0],dv=y+.5-c[1];
   const s=((b[1]-c[1])*du+(c[0]-b[0])*dv)/det;
   const t=((c[1]-a[1])*du+(a[0]-c[0])*dv)/det;
   const v=1-s-t;
   if(Math.min(s,t,v)<-.000001)continue;
   const idx=x+y*N, d=a[2]*s+b[2]*t+c[2]*v;
   if(d>depth[idx])depth[idx]=d;
  }
 }
 return (x,y,z,n,du=0,dv=0)=>{
  const [u,v,d]=lightSpace(x,y,z);
  const bias=.026+(1-n)*.020;
  let lit=0;
  for(const [a,b] of taps){
   const s=Math.floor(u+a),t=Math.floor(v+b);
   if(s<0||t<0||s>=N||t>=N||depth[s+t*N]<=d+bias+(s+.5-u)*du+(t+.5-v)*dv)lit++;
  }
  return lit/taps.length;
 };
}
