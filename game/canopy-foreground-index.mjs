import * as T from './assets/three.mjs';
const clamp=t=>Math.min(1,Math.max(0,t));

// Each triangle belongs to exactly one existing tree anchor. Store compact
// groups in a grid and reuse the source attributes for the two fade draws.
export function createCanopyForegroundIndex(geometry,surfaces,{precise=false,volume=false,windPadding=0}={}){
 const count=geometry.attributes.position.count,owners=new Int32Array(count),groups=[],keys=new Map(),cells=new Map(),cell=8;
 let vertex=0;
 for(const q of surfaces){
  const anchor=q.anchor,key=anchor.join(',');
  if(!keys.has(key)){keys.set(key,groups.length);groups.push({anchor,ranges:[]});}
  const n=q.p.length/3;owners.fill(keys.get(key),vertex,vertex+n);vertex+=n;
 }
 if(vertex!==count)throw Error('Canopy foreground anchors must cover the authored geometry');
 const indices=geometry.index?.array,total=indices?.length??count;
 for(let i=0;i<total;i+=3){
  const a=indices?indices[i]:i,ranges=groups[owners[a]].ranges,last=ranges.at(-1);
  if(last&&last[0]+last[1]===i)last[1]+=3;else ranges.push([i,3]);
 }
 groups.forEach(({anchor:[x,y,z,h]},id)=>{
  const r=Math.max(.83,h*.72,(volume?1.96:1.18)+h*.62)+windPadding;
  for(let i=Math.floor((x-r)/cell);i<=Math.floor((x+r)/cell);i++)for(let j=Math.floor((z-r)/cell);j<=Math.floor((z+r)/cell);j++){
   const key=i+','+j;let list=cells.get(key);if(!list)cells.set(key,list=[]);list.push(id);
  }
 });
 const view=new T.BufferGeometry();for(const [name,attr] of Object.entries(geometry.attributes))view.setAttribute(name,attr);
 view.boundingBox=geometry.boundingBox?.clone()??null;view.boundingSphere=geometry.boundingSphere?.clone()??null;
 const data=new (count>65535?Uint32Array:Uint16Array)(total),index=new T.BufferAttribute(data,1);index.setUsage(T.DynamicDrawUsage);view.setIndex(index);view.setDrawRange(0,0);
 let previous=[];
 const selected=new Set(),nearby=new Set();
 function add(subject,cam,battle){
  const rx=subject.x-cam.x,rz=subject.z-cam.z,len=Math.max(.0001,rx*rx+rz*rz);
  nearby.clear();
  for(let i=Math.floor(Math.min(cam.x,subject.x)/cell);i<=Math.floor(Math.max(cam.x,subject.x)/cell);i++)for(let j=Math.floor(Math.min(cam.z,subject.z)/cell);j<=Math.floor(Math.max(cam.z,subject.z)/cell);j++)for(const id of cells.get(i+','+j)??[])nearby.add(id);
  for(const id of nearby){
   const [x,y,z,h]=groups[id].anchor,bx=x-cam.x,bz=z-cam.z,t=(bx*rx+bz*rz)/len;
   // Conservative CPU broad phase; the existing whole-tree shader remains
   // authoritative. Preserve near-camera protection and both battle actors.
   if(((t>(battle?-.201:-.076)&&t<(battle?1.121:1.041))&&Math.hypot(bx-rx*clamp(t),bz-rz*clamp(t))<Math.max(.83,h*(battle?.84:precise?.58:.44))+windPadding)||
      (Math.hypot(bx,bz)<(volume?1.96:1.18)+h*.62+windPadding&&cam.y>y-1.08&&cam.y<y+h+1.15))selected.add(id);
  }
 }
 return {geometry:view,update(hero,cam,enemy=null,companion=null,battle=false){
  selected.clear();if(hero){add(hero,cam,battle);if(enemy)add(enemy,cam,battle);if(companion)add(companion,cam,battle);}
  const next=Array.from(selected).sort((a,b)=>a-b);
  if(next.length!==previous.length||next.some((n,i)=>n!==previous[i])){
   let at=0;for(const id of next)for(const [start,count] of groups[id].ranges){
    if(indices){data.set(indices.subarray(start,start+count),at);at+=count;}else for(let i=start;i<start+count;i++)data[at++]=i;
   }
   view.setDrawRange(0,at);if(at){index.clearUpdateRanges();index.addUpdateRange(0,at);index.needsUpdate=true;}
   previous=next;
  }
  return view.drawRange.count>0;
 }};
}
