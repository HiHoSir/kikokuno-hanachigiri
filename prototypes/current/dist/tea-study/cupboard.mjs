import {xy,depth,pitch} from '../inn-study/space.mjs';
import {cabinet} from './layout.mjs';

// A small static object baked once at the room's actual camera, including a
// per-pixel depth test. Furniture and pottery share the same XYZ coordinates.
const pitchCos=Math.cos(pitch),pitchSin=Math.sin(pitch);
export const project=(x,y,z)=>[...xy(x,y,z),depth(x,y)*pitchCos+z*pitchSin];
const [X,Y,W,D]=cabinet;
const [oak,rail,back,dark]=[[157,115,78],[122,83,56],[117,88,62],[83,59,47]];
const RGB={sage:[151,157,112],cream:[213,178,120],clay:[169,101,79],teal:[102,145,137],coal:[85,91,80]};
const wood=([r,g,b],x)=>[r+x,g+x,b+x];
const roofZ=96;
export const levels=[5,35,65];
export const display=[
 [0,67,'cup','sage',.78],[0,81,'cup','cream',.78],[0,96,'cup','sage',.78],
 [0,117,'cup','cream',.78],[0,135,'cup','teal',.72],
 [0,165,'packet','cream',.85],[0,174,'packet','cream',.76],[0,187,'packet','sage',.69],
 [1,66,'lid','coal',.96],[1,79,'tea','clay',.86],[1,91,'tea','cream',.73],
 [1,116,'tea','teal',1.10],[1,131,'lid','clay',.92],[1,146,'cup','cream',.86],
 [1,166,'tea','cream',.83],[1,183,'lid','cream',.91],
 [2,68,'lid','cream',1],[2,88,'lid','sage',.77],[2,111,'tea','teal',1.04],
 [2,127,'lid','cream',.86],[2,165,'tea','clay',.86],[2,182,'lid','coal',.86],
];
const norm=(x,y,z)=>{const l=Math.hypot(x,y,z)||1;return [x/l,y/l,z/l]};
const light=norm(-.37,.58,.62), shade=(n,ambient=.65)=>ambient+(1-ambient)*Math.max(0,n[0]*light[0]+n[1]*light[1]+n[2]*light[2]);
const vertex=(x,y,z,n)=>({p:project(x,y,z),n});
function quad(out,a,b,c,d,col,id,ambient){out.push({vertices:[a,b,c],col,id,ambient},{vertices:[a,c,d],col,id,ambient});}
function box(out,x,y,z,w,h,d,col,id=0,ambient=.66){
 const x1=x+w,y1=y+h,z1=z+d;
 for(const [n,coords,delta] of [
  [[0,0,1],[[x,y,z1],[x1,y,z1],[x1,y1,z1],[x,y1,z1]],18],
  [[0,0,-1],[[x,y,z],[x1,y,z],[x1,y1,z],[x,y1,z]],-26],
  [[0,1,0],[[x,y1,z],[x1,y1,z],[x1,y1,z1],[x,y1,z1]],6],
  [[0,-1,0],[[x,y,z],[x1,y,z],[x1,y,z1],[x,y,z1]],-12],
  [[1,0,0],[[x1,y,z],[x1,y1,z],[x1,y1,z1],[x1,y,z1]],-9],
  [[-1,0,0],[[x,y,z],[x,y1,z],[x,y1,z1],[x,y,z1]],-12],
 ])quad(out,...coords.map(q=>vertex(...q,n)),wood(col,delta),id,ambient);
}
const profiles={
 cup:[[0,0],[2.1,0],[2.65,.7],[3.3,3.9],[3.75,5.9],[3.7,6.35],[3.15,6.35],[3,5.95],[2.4,2.25],[.2,2.2],[0,2.2]],
 tea:[[0,0],[3.15,0],[3.65,.6],[4.2,2.1],[5,5.4],[5.1,8.4],[4.4,11],[3,12.3],[2.75,13.9],[3.1,14.4],[3.1,15.2],[2.35,15.2],[2.3,12.8],[1.9,10],[0,9.6]],
 lid:[[0,0],[2.65,0],[3.3,.6],[4.55,4],[4.7,7.6],[4.16,10.4],[2.95,11.76],[2.84,12.6],[3.27,12.7],[3.27,13.25],[2.8,14.02],[1.42,14.54],[.84,15.2],[.88,16.02],[.55,16.42],[0,16.54]],
};
function lathe(out,x,y,z,k,type,col,id){
 const p=profiles[type],sides=24;
 for(let row=0;row<p.length-1;row++){
  const outer=p[row+1][1]>p[row][1]&&row<(type==='cup'?5:10);
  const col0=type==='cup'?(row>=6?wood(col,-27):row>=4?wood(col,26):col):
   type==='lid'?(row>=8?wood(col,16):row===7?wood(col,-12):col):row>=10?wood(col,-43):row>=8?wood(col,18):col;
  function v(j,a,seg){
   const f=Math.cos(a),g=Math.sin(a),[r,h]=p[j];
   const r0=p[Math.max(seg-1,0)],r1=p[Math.min(seg+1,p.length-1)];
   const dz=r1[1]-r0[1],dr=r1[0]-r0[0];
   const n=norm(dz*f,dz*g/.84,-dr);
   return vertex(x+k*r*f,y+k*r*g*.84,z+k*h,n);
  }
  for(let i=0;i<sides;i++){
   const a=i*Math.PI*2/sides,b=(i+1)*Math.PI*2/sides;
   quad(out,v(row,a,row),v(row,b,row),v(row+1,b,row+1),v(row+1,a,row+1),col0,id,outer?.57:.72);
  }
 }
}
function contact(out,x,y,z,xr,yr,tint){
 const n=[0,0,1],mid=vertex(x,y,z,n);
 for(let i=0;i<16;i++){
  const v=a=>vertex(x+xr*Math.cos(a),y+yr*Math.sin(a),z,n);
  out.push({vertices:[mid,v(i*Math.PI/8),v((i+1)*Math.PI/8)],col:tint,id:0,ambient:1});
 }
}
export function meshes(){
 const out=[];
 box(out,X,Y,0,W,2.4,roofZ,back);
 for(let i=1;i<=5;i++)box(out,X+i*23,Y+2.44,1,.42,.15,roofZ-1,i%2?wood(back,7):wood(back,-10));
 box(out,X,Y,0,3,D,roofZ,rail);
 box(out,X+W-3,Y,0,3,D,roofZ,rail);
 for(const x of [X+46,X+99])box(out,x,Y+2.4,5,3.1,D-2.4,roofZ-5,rail);
 for(const z of levels){
  box(out,X+3,Y+2.4,z,W-6,D-2.4,2.15,oak);
  box(out,X,Y+D-.8,z-.55,W,1.05,2.55,rail);
  box(out,X+.35,Y+D-.4,z+1.22,W-.7,.62,.55,wood(oak,17));
 }
 box(out,X-.8,Y-.5,roofZ,W+1.6,D+1,3.7,rail);
 box(out,X-.25,Y+D-.25,roofZ+3.35,W+.5,.68,.52,wood(oak,17));
 box(out,X+3,Y+.9,0,W-6,D-3,4.9,dark);
 for(const [i,[tier,x,type,col,k]] of display.entries()){
  const z=levels[tier]+2.15, y=Y+D-4.55+(i%3-1)*.16,id=i+1;
  contact(out,x+.22,y-.3,z+.017,(type==='tea'?5.3:4.75)*k,(type==='tea'?4.45:3.8)*k,[126,90,61]);
  if(type==='packet'){
   box(out,x-4*k,y-2.65*k,z,8*k,5.3*k,4.2*k,RGB[col],id,.78);
   box(out,x-.62*k,y-2.7*k,z+4.2*k,1.24*k,5.4*k,.42*k,rail,id);
  }else lathe(out,x,y,z,k,type,RGB[col],id);
 }
 return out;
}
const boxCorners=[X-1,X+W+1].flatMap(x=>[Y-.6,Y+D+.7].flatMap(y=>[0,100].map(z=>xy(x,y,z))));
const minX=Math.floor(Math.min(...boxCorners.map(p=>p[0]))-2), minY=Math.floor(Math.min(...boxCorners.map(p=>p[1]))-2);
const maxX=Math.ceil(Math.max(...boxCorners.map(p=>p[0]))+2), maxY=Math.ceil(Math.max(...boxCorners.map(p=>p[1]))+2);
export const cupboardBounds=[minX,minY,maxX-minX,maxY-minY];
export function raster(triangles,scale=3){
 const [sx,sy,sw,sh]=cupboardBounds,width=sw*scale,height=sh*scale;
 const rgba=new Uint8ClampedArray(width*height*4),near=new Float32Array(width*height).fill(-Infinity),ids=new Int16Array(width*height).fill(-1);
 for(const {vertices,col,id,ambient} of triangles){
  const [a,b,c]=vertices.map(({p,n})=>[(p[0]-sx)*scale,(p[1]-sy)*scale,p[2],shade(n,ambient)]);
  const area=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  if(Math.abs(area)<1e-7)continue;
  const lx=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0]))),rx=Math.min(width-1,Math.ceil(Math.max(a[0],b[0],c[0])));
  const ly=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1]))),ry=Math.min(height-1,Math.ceil(Math.max(a[1],b[1],c[1])));
  for(let y=ly;y<=ry;y++)for(let x=lx;x<=rx;x++){
   const dx=x+.5-a[0],dy=y+.5-a[1];
   const wb=(dx*(c[1]-a[1])-dy*(c[0]-a[0]))/area,wc=((b[0]-a[0])*dy-(b[1]-a[1])*dx)/area,wa=1-wb-wc;
   if(Math.min(wa,wb,wc)<-1e-7)continue;
   const d=wa*a[2]+wb*b[2]+wc*c[2],i=y*width+x;
   if(d<near[i]-1e-6)continue;
   const light=wa*a[3]+wb*b[3]+wc*c[3];
   near[i]=d;ids[i]=id;rgba[i*4]=col[0]*light;rgba[i*4+1]=col[1]*light;rgba[i*4+2]=col[2]*light;rgba[i*4+3]=255;
  }
 }
 return {width,height,rgba,ids};
}
export function makeCupboard(){
 const {width,height,rgba}=raster(meshes());
 const can=document.createElement('canvas');can.width=width;can.height=height;
 can.getContext('2d').putImageData(new ImageData(rgba,width,height),0,0);
 return can;
}
