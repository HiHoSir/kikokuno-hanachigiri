import {lanterns,rooms,desk,rack,guestShelf,displayStand,screenFootprint,beds,extraBeds,tables,tree,lobby,halls,gardens} from './layout.mjs';
const contains=([x,y,w,h],X,Y)=>X>=x&&X<=x+w&&Y>=y&&Y<=y+h;
const sectors=Object.fromEntries([
 ['lobby',[lobby]],['hall',halls],['garden',gardens],...rooms.map(r=>[r.id,[[r.x,r.y,r.w,r.h]]])
]);
export const zoneAt=(x,y)=>Object.keys(sectors).find(k=>sectors[k].some(r=>contains(r,x,y)))??null;
function clip(c,z){
 if(!z)return false;
 c.beginPath();for(const v of sectors[z])c.rect(...v);c.clip();return true;
}
export function shadowVector(x,y,scale=1){
 const zone=zoneAt(x,y);
 let d=Infinity,chosen=null;
 for(const l of lanterns){
  if(l.kind!==zone)continue;
  const D=Math.hypot(x-l.x,y-l.y);
  if(D<d&&D<l.r*1.15){chosen=l;d=D;}
 }
 if(!chosen)return [-13*scale,-8*scale];
 const dx=x-chosen.x,dy=y-chosen.y;
 const k=Math.min(30,d*.64)/Math.max(d,1)*scale;
 return [dx*k,dy*k];
}
function ellipse(c,x,y,w,h,col,a=0){c.beginPath();c.ellipse(x,y,w,h,a,0,Math.PI*2);c.fillStyle=col;c.fill();}
function castShape(c,x,y,dx,dy,w,alpha){
 const angle=Math.atan2(dy,dx),d=Math.hypot(dx,dy);
 for(const [stretch,soft] of [[1.27,.31],[1.08,.42],[.86,.48]]){
  ellipse(c,x+dx*.43,y+dy*.43,(d*.55+w)*stretch,w*.58*stretch,'rgba(24,23,31,'+(alpha*soft)+')',angle);
 }
}
function staticShade(c,[x,y,w,h],height){
 const X=x+w*.5,Y=y+h*.58;const z=zoneAt(X,Y);if(!z)return;
 const [dx,dy]=shadowVector(X,Y,height);
 c.save();clip(c,z);
 castShape(c,X,Y,dx,dy,Math.max(5,Math.min(w,h)*.56),.33);
 ellipse(c,X,Y,w*.53,h*.48,'#241c272d');c.restore();
}
export function bakeLight(c,onWood){
 for(const l of lanterns){
  if((l.kind!=='garden')!==onWood)continue;
  c.save();clip(c,l.kind);
  const {x,y,r}=l,g=c.createRadialGradient(x,y,2,x,y,r);
  g.addColorStop(0,'rgba(255,195,112,.37)');g.addColorStop(.34,'rgba(255,188,99,.22)');
  g.addColorStop(.72,'rgba(229,154,74,.05)');g.addColorStop(1,'rgba(230,168,89,0)');
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
  ellipse(c,x,y,7,4,'#1a202052');c.restore();
 }
 if(onWood){
  for(const r of [desk,rack,guestShelf,displayStand])staticShade(c,r,1.1);
  for(const r of [...beds,...extraBeds])staticShade(c,r,.35);
  for(const r of tables)staticShade(c,r,.7);
  staticShade(c,screenFootprint,.95);
 }else{
  staticShade(c,[tree[0]-16,tree[1]-11,32,22],1.25);
 }
}
export function actorShade(c,x,y){
 const z=zoneAt(x,y);
 const [dx,dy]=shadowVector(x,y,1);
 c.save();if(z)clip(c,z);castShape(c,x,y,dx,dy,8,.34);
 ellipse(c,x+.2,y+1.5,8,3.3,'#21202955');ellipse(c,x,y+.5,5.5,2,'#1a19275a');c.restore();
}
