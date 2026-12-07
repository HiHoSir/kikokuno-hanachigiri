import {A,C,depth,pitch,xy} from '../inn-study/space.mjs';

const P=Math.cos(pitch),S=Math.sin(pitch);
const rate=2, width=102, height=152;
const bodyHalfThickness=1.15;
// Each canvas pixel is an orthographic ray: X and Y are screen coordinates,
// d increases toward the camera. Intersect the ray with the object's XYZ box.
export function surfaceDepth(x,y,[bx,by,w,h,z0,z1]){
 const u=A*x-C*S*y, v=C*x+A*S*y, z=-P*y;
 const dx=-C*P,dy=A*P;
 const a=(bx-u)/dx,b=(bx+w-u)/dx;
 const d=(by-v)/dy,e=(by+h-v)/dy;
 const at=Math.min(Math.max(a,b),Math.max(d,e),(z1-z)/S);
 return at>=Math.max(Math.min(a,b),Math.min(d,e),(z0-z)/S)?at:-Infinity;
}
export function actorDepth(x,y,lift,screenY){
 return depth(x,y)*P+lift*S+(xy(x,y,lift)[1]-screenY)*S/P+bodyHalfThickness;
}
function create(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function bakeDepth(layer){
 const points=layer.volumes.flatMap(([x,y,w,h,a,b])=>[x,x+w].flatMap(u=>[y,y+h].flatMap(v=>[a,b].map(z=>xy(u,v,z)))));
 const left=Math.floor(Math.min(...points.map(p=>p[0]))*rate),top=Math.floor(Math.min(...points.map(p=>p[1]))*rate);
 const right=Math.ceil(Math.max(...points.map(p=>p[0]))*rate),bottom=Math.ceil(Math.max(...points.map(p=>p[1]))*rate);
 const w=right-left,h=bottom-top,near=new Float32Array(w*h).fill(-Infinity),art=create(w,h),g=art.getContext('2d',{willReadFrequently:true});
 g.setTransform(rate,0,0,rate,-left,-top);layer.draw(g);
 const rgba=g.getImageData(0,0,w,h).data;
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const index=j*w+i;
  if(rgba[index*4+3])for(const box of layer.volumes)
   near[index]=Math.max(near[index],surfaceDepth((left+i+.5)/rate,(top+j+.5)/rate,box));
 }
 return {left,top,right,bottom,w,near,rgba};
}

export function makeActorOcclusion(layers){
 const solid=layers.filter(el=>el.volumes).map(bakeDepth);
 const basic=layers.filter(el=>!el.volumes);
 const actor=create(width,height),g=actor.getContext('2d');
 const mask=create(width,height),m=mask.getContext('2d');
 const dynamic=create(width,height),d=dynamic.getContext('2d');
 const ink=m.createImageData(width,height),bytes=ink.data;
 return function draw(c,image,sx,sy,x,y,lift,ay,extra,curtainAlpha){
  const k=50/96,[u,v]=xy(x,y,lift);
  const left=Math.floor((u-48*k)*rate),top=Math.floor((v-ay*k)*rate);
  g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,width,height);
  g.imageSmoothingEnabled=false;g.drawImage(image,sx,sy,96,144,(u-48*k)*rate-left,(v-ay*k)*rate-top,100,144*k*rate);
  bytes.fill(0);
  for(const b of solid){
   const i0=Math.max(0,b.left-left),j0=Math.max(0,b.top-top),i1=Math.min(width,b.right-left),j1=Math.min(height,b.bottom-top);
   for(let j=j0;j<j1;j++){
    const at=actorDepth(x,y,lift,(top+j+.5)/rate),row=(top+j-b.top)*b.w+left-b.left;
    for(let i=i0;i<i1;i++)if(b.near[row+i]>at){
     const a=(j*width+i)*4+3;bytes[a]=Math.max(bytes[a],b.rgba[(row+i)*4+3]);
    }
   }
  }
  m.putImageData(ink,0,0);
  d.setTransform(1,0,0,1,0,0);d.clearRect(0,0,width,height);d.drawImage(mask,0,0);
  d.setTransform(rate,0,0,rate,-left,-top);
  const z=depth(x,y);
  for(const obj of basic)if(z<obj.key){
   d.save();
   if(obj.kind==='curtain')d.globalAlpha=curtainAlpha;
   obj.draw(d,...extra);
   d.restore();
  }
  g.globalCompositeOperation='destination-out';g.drawImage(dynamic,0,0);g.globalCompositeOperation='source-over';
  c.drawImage(actor,left/rate,top/rate,width/rate,height/rate);
 };
}
