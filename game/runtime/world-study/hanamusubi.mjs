import data from './hanamusubi-data.mjs?v=canon1';
export {data};
export const N=80,X0=.45,Z0=26.6,DX=.218,DZ=.154,HI=.052;
export const dirs=[[1,0],[0,1],[-1,0],[0,-1]];
export const tile=(i,j)=>data.materials[j]?.[i]||'s';
export const cellAt=(x,z)=>[Math.floor((x-X0)/DX),Math.floor((z-Z0)/DZ)];
export const gridAt=(x,z)=>[(x-X0)/DX,(z-Z0)/DZ];
export const toAtlas=(i,j)=>[X0+i*DX,Z0+j*DZ];
export const center=([i,j])=>toAtlas(i+.5,j+.5);
export const inIsland=(x,z)=>x>=X0&&x<X0+N*DX&&z>=Z0&&z<Z0+N*DZ;
const idx=(i,j)=>i+j*N,inside=(i,j)=>i>=0&&i<N&&j>=0&&j<N;
const water=c=>c==='s'||c==='r';
export const dry=(i,j)=>!water(tile(i,j));
export const tileElev=(i,j)=>data.height[j]?.[i]??0;
export function hCell(i,j,u=.5,v=.5){
 const r=+data.ramps[j]?.[i];
 return .044+(tileElev(i,j)+(r===1?1-v:r===2?u:r===3?v:r===4?1-u:0))*HI;
}
export function islandHeight(x,z){
 const [u,v]=gridAt(x,z),i=Math.floor(u),j=Math.floor(v);
 return dry(i,j)?hCell(i,j,u-i,v-j):-.085;
}
// The original logical cells, open centers, directed strides and all return anchors
// come from the executable field, after its shore-tree pass and rock removal.
export const openCell=(i,j)=>inside(i,j)&&data.cleared.centers[idx(i,j)]==='1';
const edges=Array.from(data.cleared.edges,x=>parseInt(x,16));
export const canEdge=(a,b)=>{
 const x=b[0]-a[0],z=b[1]-a[1],i=dirs.findIndex(d=>d[0]===x&&d[1]===z);
 return inside(...a)&&inside(...b)&&openCell(...a)&&openCell(...b)&&i>=0&&Boolean(edges[idx(...a)]&(1<<i));
};
export function stride(x0,z0,x,z){
 const a=cellAt(x0,z0),b=cellAt(x,z);
 if(!openCell(...a)||!openCell(...b))return false;
 if(a[0]===b[0]&&a[1]===b[1])return true;
 // A diagonal corner is only traversable if both flanking cardinal routes are valid.
 if(a[0]!==b[0]&&a[1]!==b[1]){
  const u=[a[0],b[1]],v=[b[0],a[1]];
  return canEdge(a,u)&&canEdge(u,b)&&canEdge(a,v)&&canEdge(v,b);
 }
 return canEdge(a,b);
}
export const keyMap={
 home:'village',shrine:'shrine',homePort:'cove',shiomachi:'shiomachi',kozuene:'kozuene',originalForest:'forest',
 falls:'waterfall',cave:'cave',tunnelEast:'tunnel-east',tunnelWest:'tunnel-west',hotspring:'hotspring',fox:'fox'
};
const byCell=new Set(data.roads.flat().map(([i,j])=>idx(i,j)));
export const targets=Object.fromEntries(Object.entries(keyMap).map(([id,k])=>{
 const p=data.places[k],opts=p.touch.filter(a=>openCell(...a));
 const pos=opts.find(a=>openCell(...a))??p.center;
 return [id,{cell:pos,...p,at:center(pos)}];
}));
export function coreRoute(start,end){
 if(!openCell(...start)||!openCell(...end))return null;
 const from=idx(...start),to=idx(...end),previous=new Int32Array(6400).fill(-1),queue=[from];
 previous[from]=from;
 for(let q=0;q<queue.length&&previous[to]<0;q++){
  const n=queue[q],i=n%N,j=(n/N)|0,nbr=[];
  for(const [d,[dx,dz]] of dirs.entries()){
   if(!(edges[n]&(1<<d)))continue;
   const b=[i+dx,j+dz],k=idx(...b);
   if(!inside(...b)||previous[k]>=0)continue;
   nbr.push(k);
  }
  nbr.sort((a,b)=>Number(byCell.has(b))-Number(byCell.has(a)));
  for(const b of nbr){queue.push(b);previous[b]=n;}
 }
 if(previous[to]<0)return null;
 const path=[];let n=to;for(;;){path.push([n%N,(n/N)|0]);if(n===from)break;n=previous[n];}
 return path.reverse();
}
export const isOriginal=id=>Object.hasOwn(targets,id);
export function islandTrip(from,to){
 const aa=typeof from==='string'?targets[from].cell:cellAt(from.x,from.z),bb=targets[to].cell;
 const direct=coreRoute(aa,bb),start=typeof from==='string'?targets[from].at:[from.x,from.z];
 const leg=(p,a,b,first)=>({from:a,to:b,mode:'walk',points:first?[start,...p.map(center)]:p.map(center)});
 if(direct)return [leg(direct,typeof from==='string'?from:'home',to,true)];
 for(const [a,b] of [['tunnelEast','tunnelWest'],['tunnelWest','tunnelEast']]){
  const p=coreRoute(aa,targets[a].cell),q=coreRoute(targets[b].cell,bb);
  if(p&&q)return [leg(p,typeof from==='string'?from:'home',a,true),{from:a,to:b,mode:'tunnel',points:[targets[a].at,targets[b].at]},leg(q,b,to,false)];
 }
 return null;
}
// Imported geography remains discrete in the movement layer. Only the visual
// beach edge gets a narrow sand/water blend on the projected surface.
export function islandCoast(x,z){
 const [i,j]=cellAt(x,z);
 if(!inside(i,j))return null;
 const k=tile(i,j);return {id:'home',d:dry(i,j)?.38:k==='r'?-.28:-1.5,tile:k};
}

// Original half-cell offset shore atlas sampled at eighth-cell resolution.
export function shoreDry(x,z){
 const i=Math.floor(x-.5),j=Math.floor(z-.5),u=x-.5-i,v=z-.5-j;
 const visible=(i,j)=>dry(i,j)&&!data.bridge.some(p=>p[0]===i&&p[1]===j);
 const b=Number(visible(i,j))+2*Number(visible(i+1,j))+4*Number(visible(i+1,j+1))+8*Number(visible(i,j+1));
 return data.shoreAlpha[b][Math.floor(v*8)*8+Math.floor(u*8)]==='1';
}
