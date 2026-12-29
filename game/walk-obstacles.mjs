// The render stage registers only solid silhouettes (not foliage, shadows or
// pebbles), so the collider geometry matches the chosen visual mode.
export function buildObstacleIndex(bodies){
 const bins=new Map(), cell=2;
 const key=(x,z)=>Math.floor(x/cell)+','+Math.floor(z/cell);
 for(const b of bodies){
  const pad=Math.max(b.rx,b.rz)+.24, a=b.angle??0;
  const shape={...b,c:Math.cos(a),s:Math.sin(a)};
  for(let ix=Math.floor((b.x-pad)/cell);ix<=Math.floor((b.x+pad)/cell);ix++){
   for(let iz=Math.floor((b.z-pad)/cell);iz<=Math.floor((b.z+pad)/cell);iz++){
    const k=ix+','+iz;if(!bins.has(k))bins.set(k,[]);
    bins.get(k).push(shape);
   }
  }
 }
 return Object.freeze({size:bodies.length,blocks(ax,az,x,z,r=.16,policy=null){
  // Walking radii fit the pre-indexed .24 margin. A broad sprite may
  // reach a body indexed in an adjacent cell, so query the entire footprint.
  const candidates=r<=.24?(bins.get(key(x,z))??[]):new Set();
  if(r>.24){
   const extra=r-.24;
   for(let ix=Math.floor((x-extra)/cell);ix<=Math.floor((x+extra)/cell);ix++)
    for(let iz=Math.floor((z-extra)/cell);iz<=Math.floor((z+extra)/cell);iz++)
     for(const b of bins.get(ix+','+iz)??[])candidates.add(b);
  }
  for(const b of candidates){
   const soft=!!policy&&b.natural===true,feet=policy&&(soft||b.npcId)?Math.min(r,policy.footRadius??r):r,scale=soft?.92:1;
   const d=(px,pz)=>{
    const xx=px-b.x,zz=pz-b.z;
    return ((xx*b.c-zz*b.s)/(b.rx*scale+feet))**2+((xx*b.s+zz*b.c)/(b.rz*scale+feet))**2;
   };
   const next=d(x,z);
   if(next<1){const old=d(ax,az);if(old>=1||next<=old){if(b.npcId&&policy?.npcContact?.(b.npcId))continue;return true;}}
  }
  return false;
 }});
}
