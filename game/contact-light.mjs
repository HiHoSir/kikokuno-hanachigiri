// Ground contact is local paint, not another shadow render pass.
import * as T from './assets/three.mjs';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};
export const CONTACT_OPACITY=.40;
const CONTACT_HEIGHT=.024;
let falloff;
function contactTexture(){
 if(falloff)return falloff;
 const n=32,bytes=new Uint8Array(n*n*4);
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const r=Math.hypot((i+.5)/n*2-1,(j+.5)/n*2-1),v=Math.round(255*(1-smooth((r-.28)/.72))),k=(j*n+i)*4;
  bytes.set([v,v,v,255],k);
 }
 falloff=new T.DataTexture(bytes,n,n);falloff.magFilter=T.LinearFilter;falloff.minFilter=T.LinearFilter;falloff.needsUpdate=true;
 return falloff;
}
export function makeContactShadow(rx,rz,soft=false){
 const geometry=new T.CircleGeometry(1,24);geometry.rotateX(-Math.PI/2);geometry.scale(rx,1,rz);
 const material=new T.MeshBasicMaterial({color:0x263420,transparent:true,opacity:soft?.28:CONTACT_OPACITY,depthWrite:false,alphaMap:soft?null:contactTexture(),polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 const o=new T.Mesh(geometry,material);o.name='ground-contact-shadow';o.userData.contact={rx,rz,last:null,baseOpacity:material.opacity};
 return o;
}
export function placeContactShadow(o,x,z,y,height,relative=false){
 const c=o.userData.contact,prev=c.last;
 if(prev&&prev[0]===x&&prev[1]===z&&prev[2]===y&&prev[3]===height&&prev[4]===relative)return;
 c.last=[x,z,y,height,relative];
 o.position.set(relative?0:x,(relative?0:y)+CONTACT_HEIGHT,relative?0:z);
 // Four samples determine the local grade. Discontinuous steps must not
 // stretch the decal into a vertical wall or bridge an adjacent drop.
 const sample=(a,b)=>{const h=height?.(a,b);return Number.isFinite(h)?clamp(h-y,-.18,.18):0;};
 const east=sample(x+c.rx,z),west=sample(x-c.rx,z),south=sample(x,z+c.rz),north=sample(x,z-c.rz);
 const p=o.geometry.attributes.position;
 for(let i=0;i<p.count;i++){
  const u=p.getX(i)/c.rx,v=p.getZ(i)/c.rz;
  p.setY(i,clamp((u>=0?u*east:-u*west)+(v>=0?v*south:-v*north),-.18,.18));
 }
 p.needsUpdate=true;o.geometry.computeBoundingSphere();
}
export function buildingContact({x,z,w,d}){return {x,z,rx:w*.5+.11,rz:d*.5+.11,spread:.60,strength:.26,box:true};}
export function rockContact({x,z,sx,sz,angle=0}){return {x,z,rx:Math.max(.12,sx*.80),rz:Math.max(.10,sz*.80),angle,spread:Math.min(.48,Math.max(.18,sx*.36)),strength:.24};}
export function contactShadeIndex(items){
 const size=4,cells=new Map();
 for(const p of items){
  if(![p.x,p.z,p.rx,p.rz,p.spread,p.strength].every(Number.isFinite)||p.rx<=0||p.rz<=0||p.spread<=0)continue;
  const angle=p.angle??0,extent=Math.hypot(p.rx,p.rz)+p.spread,entry={...p,c:Math.cos(angle),s:Math.sin(angle)};
  for(let i=Math.floor((p.x-extent)/size);i<=Math.floor((p.x+extent)/size);i++)for(let j=Math.floor((p.z-extent)/size);j<=Math.floor((p.z+extent)/size);j++){
   const k=i+','+j;if(!cells.has(k))cells.set(k,[]);cells.get(k).push(entry);
  }
 }
 return (x,z)=>{
  let dark=0;
  for(const p of cells.get(Math.floor(x/size)+','+Math.floor(z/size))??[]){
   const dx=x-p.x,dz=z-p.z,u=dx*p.c-dz*p.s,v=dx*p.s+dz*p.c;
   const distance=p.box?Math.hypot(Math.max(0,Math.abs(u)-p.rx),Math.max(0,Math.abs(v)-p.rz)):Math.max(0,Math.hypot(u/p.rx,v/p.rz)-1)*Math.min(p.rx,p.rz);
   dark=Math.max(dark,p.strength*(1-smooth(distance/p.spread)));
  }
  return 1-clamp(dark,0,.32);
 };
}
export function applyContactShade(geometry,shade){
 const p=geometry.attributes.position,c=geometry.attributes.color;if(!p||!c)return;
 const samples=new Map();
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i),key=x+','+z;
  if(!samples.has(key))samples.set(key,shade(x,z));
  const a=samples.get(key);if(a<1)c.setXYZ(i,c.getX(i)*a,c.getY(i)*a,c.getZ(i)*a);
 }
 c.needsUpdate=true;
}
const GRADES=Object.freeze({outdoor:Object.freeze([1,1,1]),clay:Object.freeze([.80,.84,.87]),interior:Object.freeze([.96,.93,.89])});
export const actorLightProfile=area=>GRADES[area]??GRADES.outdoor;
