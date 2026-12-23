import * as T from './assets/three.mjs';
import {celMaterial} from './toon.mjs';
export const GUARDIAN_EMERGENCE_SECONDS=4;
// Cinematic only: centred line of sight behind the hero, so portrait
// framing contains the full emerging silhouette rather than a cropped side.
export function guardianStoryPose(hero,at,height,aspect){
 const dx=at.x-hero.x,dz=at.z-hero.z,d=Math.hypot(dx,dz)||1,ux=dx/d,uz=dz/d;
 const back=aspect<.8?5.6:5.7,side=aspect<.8?.12:.85;
 const ex=hero.x-ux*back-uz*side,ez=hero.z-uz*back+ux*side;
 const y=height(hero.x,hero.z),fy=height(at.x,at.z);
 return {eye:[ex,Math.max(y+3.55,height(ex,ez)+1.25),ez],focus:[hero.x+dx*.60,fy+1.45,hero.z+dz*.60],fov:aspect<.8?53:48};
}
const unit=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=unit(x);return x*x*(3-2*x);};
export function emergencePose(age){
 const rise=smooth((age-.72)/2.7);
 return {rise,depth:-3.65*(1-rise),dust:Math.sin(Math.PI*unit((age-.25)/3.6)),done:age>=GUARDIAN_EMERGENCE_SECONDS};
}
const seed=(i,k)=>{const r=Math.sin(i*12.9898+k*13.117)*43758.5453;return r-Math.floor(r);};
export function mountGuardianEmergence(scene,at,height){
 const g=new T.Group();g.name='guardian-soil-emergence';g.visible=false;scene.add(g);
 const rockGeo=new T.IcosahedronGeometry(1,0);
 // Soft radial dust cards rather than translucent polygon balls.
 const size=32,pixels=new Uint8Array(size*size*4);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const r=Math.hypot((x+.5-size/2)/(size/2),(y+.5-size/2)/(size/2)),a=Math.max(0,1-r*r);
  const j=(y*size+x)*4;pixels.set([255,255,255,Math.round(255*a*a*a)],j);
 }
 const dustTexture=new T.DataTexture(pixels,size,size,T.RGBAFormat);dustTexture.needsUpdate=true;dustTexture.magFilter=T.LinearFilter;dustTexture.minFilter=T.LinearFilter;
 const rockMat=celMaterial({color:0x977252}),moundMat=celMaterial({color:0x8c6346});
 const clods=Array.from({length:24},(_,i)=>{
  const m=new T.Mesh(rockGeo,i%3===0?moundMat:rockMat);g.add(m);return m;
 });
 const dust=Array.from({length:16},(_,i)=>{
  const m=new T.Sprite(new T.SpriteMaterial({map:dustTexture,color:0xbca08a,transparent:true,opacity:0,depthWrite:false}));g.add(m);return m;
 });
 const cracks=new T.Group();g.add(cracks);
 for(let i=0;i<11;i++){
  const a=i/11*Math.PI*2,r=.95+seed(i,3)*.25,path=[];
  for(let k=0;k<4;k++){const v=r+k*.35,x=at.x+Math.cos(a+k*.14)*v,z=at.z+Math.sin(a+k*.14)*v;path.push(new T.Vector3(x,height(x,z)+.027,z));}
  const geom=new T.BufferGeometry().setFromPoints(path),line=new T.Line(geom,new T.LineBasicMaterial({color:0x483123,transparent:true,opacity:0}));cracks.add(line);
 }
 return(age,reduced=false)=>{
  const p=emergencePose(age),active=Number.isFinite(age)&&age>=0&&age<GUARDIAN_EMERGENCE_SECONDS;
  g.visible=active;if(!active)return;
  const push=smooth((age-.2)/1.3),settle=smooth((age-2.7)/1.25);
  for(let i=0;i<clods.length;i++){
   const a=i*2.399,r=.65+seed(i,1)*.8+push*(.72+seed(i,2)*.85);
   const x=at.x+Math.cos(a)*r,z=at.z+Math.sin(a)*r,m=clods[i],y=height(x,z);
   const u=unit((age-.55-seed(i,4)*.6)/2.30),h=(reduced?.18:.65+seed(i,5)*.75)*Math.sin(Math.PI*u);
   m.position.set(x,y+.08+h*(1-settle),z);m.rotation.set(a+u*3,a*.24,u*2);
   const k=(.07+seed(i,6)*.13)*push*(1-settle);m.scale.set(k*1.4,k*.75,k);m.visible=k>.01;
  }
  for(let i=0;i<dust.length;i++){
   const a=i*2.4,u=unit((age-.45-seed(i,7)*.55)/3.3),r=.95+u*2.1,x=at.x+Math.cos(a)*r,z=at.z+Math.sin(a)*r,m=dust[i];
   m.position.set(x,height(x,z)+.15+u*.75,z);m.scale.set(.60+u*1.2,.43+u*.75,1);
   m.material.opacity=(reduced?.09:.38)*Math.sin(Math.PI*u);m.visible=u>0&&u<1;
  }
  for(const line of cracks.children)line.material.opacity=.72*push*(1-settle);
 };
}
