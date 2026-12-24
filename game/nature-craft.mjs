import * as T from './assets/three.mjs';
import {meshData,geometryFor,face} from './ink-props.mjs?v=rockPaint1';

const unit=v=>Math.min(1,Math.max(0,v));
const mix=(a,b,t)=>a+(b-a)*t;
const h=(a,b)=>{const x=Math.sin(a*26.207+b*73.121)*43758.5453;return x-Math.floor(x);};
const smooth=x=>{const t=unit(x);return t*t*(3-2*t);};
const color=x=>new T.Color(x);
const foliage=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
const greens=[0x395c42,0x4d784a,0x64934d,0x83a458,0xa4b577].map(color);
const reed=[0x475d3a,0x648153,0x9ba561,0xc7b784].map(color);
const tones=[
 [0x2c5551,0x386960,0x568377,0x7b9f89],
 [0x305744,0x416e4c,0x648653,0x8ba477],
 [0x546952,0x728768,0x8a9a70,0xaeb486]
].map(p=>p.map(color));
export function roadFace(mesh,points,terrain,dirt,weight){
 for(const p of points){
  const w=unit(weight(p));mesh.p.push(...p);mesh.c.push(mix(terrain.r,dirt.r,w),mix(terrain.g,dirt.g,w),mix(terrain.b,dirt.b,w));
 }
}
export const pathPaint=(distance,width,feather)=>smooth((width+feather-distance)/feather);

// Only the authored rear ridge pockets are sampled. Existing substantial props are
// excluded; the callback rejects traversable land and water before a plant is made.
export function forestSeeds(pockets,ground,nearby,soft){
 const result=[];
 const cutoff=soft?1.91:1.54;
 for(const [s,[X,Z,rx,rz,count,scale]] of pockets.entries()){
  for(let i=0;i<count;i++){
   if(soft&&i%3===2)continue;
   const a=i*2.39996+s*2.13,r=Math.sqrt((i+.6)/count);
   const x=X+Math.cos(a)*rx*r+(h(i,s+8)-.5)*1.8,z=Z+Math.sin(a)*rz*r+(h(i,s+15)-.5)*1.8;
   if(nearby.some(p=>Math.hypot(p.x-x,p.z-z)<Math.max(1.24,(p.sx??1)*.33)))continue;
   if(result.some(p=>Math.hypot(p.x-x,p.z-z)<cutoff))continue;
   const y=ground(x,z);if(!Number.isFinite(y))continue;
   const tall=scale*(.55+h(i,s+19)*.52);
   result.push({x,z,y:y-.085,tall,turn:a,palette:Math.floor(3*h(i,s+2)),pine:h(i,s+29)<.62});
  }
 }
 return result;
}
export function addForestDepth(scene,pockets,ground,nearby,soft){
 if(!scene.userData.natureCraft)return 0;
 const trees=forestSeeds(pockets,ground,nearby,soft),g=meshData();
 for(const t of trees){
  const shades=tones[t.palette],parts=t.pine?3:2,n=soft?5:7;
  for(let tier=0;tier<parts;tier++){
   const base=t.y+t.tall*(.21+tier*.19),span=t.tall*(t.pine?.255:.34)*(1-tier*.20);
   const tip=[t.x+t.tall*.09,base+t.tall*(t.pine?.41:.46),t.z-t.tall*.04];
   const ring=(i,upper)=>{
    const a=i*6.283/n+t.turn+tier*.42,r=span*(.86+.23*h(i%n,tier+t.turn))*(upper?.69:1);
    return [t.x+Math.cos(a)*r,base+t.tall*(upper?.20:.042+.042*Math.sin(a*3)),t.z+Math.sin(a)*r*.82];
   };
   for(let i=0;i<n;i++){
    const a=ring(i,false),b=ring(i+1,false),c=ring(i+1,true),d=ring(i,true);
    face(g,a,b,c,shades[i%n<3?1:0]);face(g,a,c,d,shades[i%n<3?1:0]);
    face(g,d,c,tip,shades[i%n<3?3:2]);
   }
  }
  const b=[t.x,t.y,t.z],p=[t.x+.025,t.y+t.tall*.38,t.z],s=t.tall*.036;
  face(g,[b[0]-s,b[1],b[2]],p,[b[0]+s,b[1],b[2]],shades[0]);
 }
 return addMesh(scene,g,'forested-ridges',trees.length);
}
function addMesh(scene,geo,name,count){
 if(!count)return 0;
 const m=new T.Mesh(geometryFor(geo),foliage);m.name=name;scene.add(m);
 return count;
}
const leaf=(g,base,a,len,width,rise,pal,shade)=>{
 const [x,y,z]=base,ux=Math.cos(a),uz=Math.sin(a),mid=[x+ux*len*.48,y+rise*.86,z+uz*len*.48];
 const left=[mid[0]-uz*width,mid[1]-.024,mid[2]+ux*width],right=[mid[0]+uz*width,mid[1]-.028,mid[2]-ux*width];
 const tip=[x+ux*len,y+rise,z+uz*len];
 face(g,base,left,mid,pal[shade]);face(g,base,mid,right,pal[Math.max(0,shade-1)]);
 face(g,mid,left,tip,pal[shade]);face(g,right,mid,tip,pal[Math.max(0,shade-1)]);
};
function fern(g,x,y,z,spread,a){
 for(let j=0;j<5;j++){
  const ang=a+j*2.399,q=j/5,len=spread*(.73+.48*q);
  const dx=Math.cos(ang),dz=Math.sin(ang),stem=t=>[x+dx*len*t,y+len*(.90*t-.51*t*t),z+dz*len*t];
  for(let k=0;k<5;k++){
   const s=.17+k*.155,p=stem(s);
   const len2=len*(.33-.27*s);
   leaf(g,p,ang+1.02,len2,len2*.19,len2*.18,greens,2+(k%2));
   leaf(g,p,ang-1.15,len2*.92,len2*.17,len2*.11,greens,2+(k%2));
   const n=stem(s+.155);face(g,p,[p[0]+.011,p[1],p[2]+.008],n,greens[1]);
  }
  leaf(g,stem(.80),ang,len*.20,len*.027,len*.035,greens,3);
 }
}
function shrub(g,x,y,z,spread,a){
 const flower=[0xb36b54,0xd88f6f,0xe8b693].map(color);
 for(let j=0;j<9;j++){
  const ang=a+j*2.399,r=spread*(.48+.43*h(ang,j)),dx=Math.cos(ang),dz=Math.sin(ang);
  const base=[x+dx*r*.22,y+spread*(.17+.43*(1-j/9)),z+dz*r*.22];
  face(g,[x-.016,y-.018,z],[x+.016,y-.018,z],base,greens[0]);
  leaf(g,base,ang+.16,r,.19*r,.26*r,greens,1+j%3);
  leaf(g,base,ang-1.37,r*.61,.18*r,.42*r,greens,2+j%3);
  if(j%3===1){
   const cx=base[0]+dx*r*.61,cy=base[1]+.37*r,cz=base[2]+dz*r*.61,n=r*.17;
   for(let k=0;k<5;k++){
    const t=a+k*1.26,u=t+.83;
    face(g,[cx,cy,cz],[cx+n*Math.cos(t),cy+n*.25,cz+n*Math.sin(t)],[cx+n*Math.cos(u),cy+n*.40,cz+n*Math.sin(u)],flower[k%3]);
   }
  }
 }
}
function sedge(g,x,y,z,spread,a){
 for(let j=0;j<7;j++){
  const ang=a+j*2.399,v=spread*(.62+.55*h(j,a));
  leaf(g,[x,y-.024,z],ang,v*.24,v*.055,v*.89,reed,1+j%2);
  if(j%3===0){
   const u=x+Math.cos(ang)*v*.25,w=z+Math.sin(ang)*v*.25,Y=y+v*.94;
   face(g,[u-.02,Y-.007,w],[u+.018,Y-.024,w],[u+.016,Y+.105,w+.014],reed[3]);
  }
 }
}
export function addUnderstory(scene,pockets,ground,soft){
 if(!scene.userData.natureCraft)return 0;
 const g=meshData(),spots=[];
 for(const [s,[X,Z,rx,rz,count,kind]] of pockets.entries())for(let i=0;i<count;i++){
  if(soft&&i%3===2)continue;
  const a=i*2.39996+s*3.10,r=Math.sqrt((i+.57)/count);
  const x=X+rx*Math.cos(a)*r+(h(i,s+5)-.5)*.48,z=Z+rz*Math.sin(a)*r+(h(i,s+7)-.5)*.48;
  const y=ground(x,z,kind);
  if(!Number.isFinite(y)||spots.some(([X,Z])=>Math.hypot(x-X,z-Z)<.41))continue;
  spots.push([x,z]);
  const size=.23+h(i,s+12)*(kind==='reed'?.37:.28);
  if(kind==='fern')fern(g,x,y,z,size,a);
  else if(kind==='reed')sedge(g,x,y,z,size,a);
  else shrub(g,x,y,z,size,a);
 }
 return addMesh(scene,g,'understory-plants',spots.length);
}
