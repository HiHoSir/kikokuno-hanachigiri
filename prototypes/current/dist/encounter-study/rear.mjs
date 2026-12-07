import {battleSegments} from '../world-study/battle-geometry.mjs';
import {shoulder} from './continuity.mjs';
const W=660,H=420,clamp=(t)=>Math.max(0,Math.min(1,t));
const lerp=(a,b,t)=>a+(b-a)*t;
const NEAR=.48;
function clipNear(xs,near){
 let out=[];
 for(let i=0;i<xs.length;i++){
  const a=xs[i],b=xs[(i+1)%xs.length],yes=a[2]>=near, next=b[2]>=near;
  if(yes)out.push(a);
  if(yes!==next){const t=(near-a[2])/(b[2]-a[2]);out.push([lerp(a[0],b[0],t),lerp(a[1],b[1],t),near]);}
 }
 return out;
}
export function rasterRear(mesh,event,ctx,opts={}){
 const cam=opts.camera??shoulder(event),near=cam.near??NEAR,world=Boolean(opts.scene);
 const [[skyR,skyG,skyB],[lowR,lowG,lowB]]=opts.scene?.sky??[[93,148,175],[184,196,182]];
 const [mistR,mistG,mistB]=opts.scene?.mist??[147,176,168];
 const img=ctx.createImageData(W,H),buf=img.data,depth=new Float32Array(W*H),materials=opts.materials?new Uint8Array(W*H):null;
 for(let y=0;y<H;y++){
  const t=clamp(y/220),r=lerp(skyR,lowR,t),g=lerp(skyG,lowG,t),b=lerp(skyB,lowB,t);
  for(let x=0;x<W;x++){
   const i=4*(y*W+x);buf[i]=r;buf[i+1]=g;buf[i+2]=b;buf[i+3]=255;
  }
 }
 function fill(a,b,c,r,g,b0,w,light,material){
  const den=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);
  if(Math.abs(den)<1e-5)return;
  const minX=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0]))),maxX=Math.min(W-1,Math.ceil(Math.max(a[0],b[0],c[0]))),
    minY=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1]))),maxY=Math.min(H-1,Math.ceil(Math.max(a[1],b[1],c[1])));
  for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++){
   const dx=x+.5-c[0],dy=y+.5-c[1],u=((b[1]-c[1])*dx+(c[0]-b[0])*dy)/den,v=((c[1]-a[1])*dx+(a[0]-c[0])*dy)/den,e=1-u-v;
   if(Math.min(u,v,e)<-1e-6)continue;
   const q=a[2]*u+b[2]*v+c[2]*e,n=y*W+x;
   if(q<depth[n]-1e-7)continue;
   depth[n]=q;
   if(materials)materials[n]=material;
   const k=4*n,f=clamp((1/q-(world?1.35:7))/(world?6:17))*.64,rand=((x*311+y*119+(x*y)%71)%13-6)*.22;
   const ripple=w?Math.pow(Math.max(0,Math.sin(y*.11+x*.03)*Math.sin(x*.71+y*.23)),6)*20:0;
   buf[k]=lerp(r*light, mistR,f)+rand+ripple*.7;buf[k+1]=lerp(g*light,mistG,f)+rand+ripple;buf[k+2]=lerp(b0*light,mistB,f)+rand+ripple;
  }
 }
 function raster(mesh,tag=0){
 if(opts.sun)opts.sun.cast(mesh);
 for(let i=0;i<mesh.length;i+=18){
  if(world){
   const x=mesh[i]-cam.eye[0],z=mesh[i+2]-cam.eye[2],y=mesh[i+1]-cam.eye[1];
   const depth=x*cam.forward[0]+y*cam.forward[1]+z*cam.forward[2],side=x*cam.side[0]+z*cam.side[2];
   if(depth<-.46||Math.abs(side)>Math.max(.60,depth*.85+.53))continue;
  }
  const q0=cam.local(mesh[i],mesh[i+1],mesh[i+2]), q1=cam.local(mesh[i+6],mesh[i+7],mesh[i+8]),q2=cam.local(mesh[i+12],mesh[i+13],mesh[i+14]);
  if(Math.max(q0[2],q1[2],q2[2])<near)continue;
  const verts=(Math.min(q0[2],q1[2],q2[2])>=near?[q0,q1,q2]:clipNear([q0,q1,q2],near)).map(cam.lens);
  const r=mesh[i+3],g=mesh[i+4],b=mesh[i+5],water=r<20&&g>40&&g<65&&b>83;
  let light=1,material=0;
  if(world){
   const ax=mesh[i+6]-mesh[i],ay=mesh[i+7]-mesh[i+1],az=mesh[i+8]-mesh[i+2],bx=mesh[i+12]-mesh[i],by=mesh[i+13]-mesh[i+1],bz=mesh[i+14]-mesh[i+2];
   const nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx,d=Math.hypot(nx,ny,nz)||1;
   light=.80+.21*Math.abs(ny)/d-.09*nx/d+.12*nz/d;
   if(materials&&!water){
    // Replacement buildings have explicit tags; other tones separate
    // grey stone faces, green vegetation and near-horizontal earth.
    const up=Math.abs(ny)/d;
    material=tag||(g>r*1.12&&g>b*1.10&&up<.77?3:up<.63?2:4);
   }
  }
  for(let j=1;j<verts.length-1;j++)fill(verts[0],verts[j],verts[j+1],world?r:water?24:r*.93+12,world?g:water?103:g*.96+9,world?b:water?123:b*.88+12,water,light,material);
 }}
 for(const [part,tag] of battleSegments(mesh,opts.buildings,event,opts))raster(part,tag);
 return {cam,img,depth,materials};
}
export function makeRearLayer(ctx,view,art,point,height,region=null){
 const [dx,dy,footDepth]=view.cam.project(point.x,point.foot+(view.cam.groundLift??.018),point.z);
 const [tx,ty,topDepth]=view.cam.project(point.x,point.foot+height,point.z);
 const h=dy-ty,w=h*(region?region[2]/region[3]:art.naturalWidth/art.naturalHeight);
 const left=Math.round(dx-w*.5),top=Math.round(ty),iw=Math.min(450,Math.max(1,Math.ceil(w))),ih=Math.min(420,Math.max(1,Math.ceil(h)));
 const s=document.createElement('canvas');s.width=iw;s.height=ih;
 const c=s.getContext('2d',{willReadFrequently:true});
 if(region)c.drawImage(art,...region,0,0,iw,ih);
 else c.drawImage(art,0,0,iw,ih);
 const im=c.getImageData(0,0,iw,ih);
 let visible=0,solid=0;
 for(let j=0;j<ih;j++){
  const q=lerp(topDepth,footDepth,(j+.5)/ih);
  for(let i=0;i<iw;i++){
   const x=left+i,y=top+j,k=4*(j*iw+i);
   if(im.data[k+3]>64)solid++;
   if(x<0||y<0||x>=W||y>=H||view.depth[y*W+x]>q+.005)im.data[k+3]=0;
   else if(im.data[k+3]>64)visible++;
  }
 }
 c.putImageData(im,0,0);
 return {s,left,top,visible,solid,foot:[dx,dy,footDepth],height:h};
}
export function footShadow(ctx,view,point,s=.33){
 const [x,y,q]=view.cam.project(point.x,point.foot+(view.cam.groundLift??.024),point.z);
 const a=view.cam.f*q*s,b=a*.30,L=Math.max(0,Math.floor(x-a)),T=Math.max(0,Math.floor(y-b)),R=Math.min(W,Math.ceil(x+a)),B=Math.min(H,Math.ceil(y+b));
 if(q<=0||R<=L||B<=T)return;
 const shade=ctx.createImageData(R-L,B-T);
 for(let v=T;v<B;v++)for(let u=L;u<R;u++){
  const d=((u+.5-x)/a)**2+((v+.5-y)/b)**2;
  if(d>1||view.depth[v*W+u]>q+.009)continue;
  shade.data[(u-L+(v-T)*(R-L))*4+3]=Math.round((1-d)**1.4*103);
 }
 const s2=document.createElement('canvas');s2.width=R-L;s2.height=B-T;s2.getContext('2d').putImageData(shade,0,0);ctx.drawImage(s2,L,T);
}
