// The established lake/pottery-field hamlets use miniature, not full house,
// metres. Full-size buildings exist only in a settlement's local scene.
// A field symbol never defines the actual room locations or village size.
const HOUSE_SIZES=Object.freeze([
 Object.freeze({w:1.45,d:1.0,h:.73}),
 Object.freeze({w:1.29,d:1.16,h:1.06}),
 Object.freeze({w:1.30,d:.96,h:.75})
]);
export const FIELD_HOUSE_LIMIT=Object.freeze({w:1.77,d:1.23,h:1.11});
export function fieldSettlementHouses(id,points){
 return Object.freeze(points.map(([x,z],i)=>Object.freeze({
  id:id+'-'+String.fromCharCode(97+i),kind:'fisher',x,z,...HOUSE_SIZES[i%HOUSE_SIZES.length]
 })));
}
// Field land is not a scaled copy of a local map. Whole footprints, contact
// lines and house markers are authored together at field scale. The west
// village encloses the real bridge entrance; the north side opens onto the
// actual bridge. Full local coordinates are deliberately independent.
const pt=(x,z)=>Object.freeze({x,z});
const gate=(x,z,edge,halfWidth=1.25)=>Object.freeze({x,z,edge,halfWidth});
export const BRIDGE_FIELD_SITE=Object.freeze({
 id:'bridge-village',bounds:Object.freeze({minX:192,maxX:200,minZ:86.5,maxZ:96}),
 south:gate(195,96,'south'),north:gate(198.22,86.5,'north'),
 houses:fieldSettlementHouses('bridge-village-proxy',[[193.3,93.8],[197.25,94.0],[193.5,91.4],[195.1,89.6]])
});
export const EAST_PORT_FIELD_SITE=Object.freeze({
 id:'east-port',bounds:Object.freeze({minX:214.4,maxX:221,minZ:54.6,maxZ:61.0}),
 west:gate(214.4,57.8,'west',1.05),
 houses:fieldSettlementHouses('east-port-proxy',[[216.5,55.8],[216.5,59.9],[219.1,57.75]])
});
export const BRIDGE_FIELD_HOUSES=BRIDGE_FIELD_SITE.houses;
export const EAST_PORT_FIELD_HOUSES=EAST_PORT_FIELD_SITE.houses;
export const FIELD_SETTLEMENT_SITES=Object.freeze([BRIDGE_FIELD_SITE,EAST_PORT_FIELD_SITE]);
export function fieldSettlementOccupied(site,p,r=0){
 const {minX,maxX,minZ,maxZ}=site.bounds;
 // Leave a short throat for actual line crossing on each edge, without
 // opening a path through the compressed town interior.
 return p.x>minX+.50-r&&p.x<maxX-.50+r&&p.z>minZ+.50-r&&p.z<maxZ-.50+r;
}
const fenceCache=new WeakMap();
export function fieldSettlementFenceSegments(site){
 if(fenceCache.has(site))return fenceCache.get(site);
 const {minX,maxX,minZ,maxZ}=site.bounds,out=[];
 for(const [edge,fixed,lo,hi,axis] of [['south',maxZ,minX,maxX,'x'],['north',minZ,minX,maxX,'x'],['west',minX,minZ,maxZ,'z'],['east',maxX,minZ,maxZ,'z']]){
  const g=site[edge],center=g?.[axis];
  for(const [a,b] of g?[[lo,center-g.halfWidth],[center+g.halfWidth,hi]]:[[lo,hi]]){
   if(b>a)out.push({a:axis==='x'?pt(a,fixed):pt(fixed,a),b:axis==='x'?pt(b,fixed):pt(fixed,b)});
  }
 }
 const result=Object.freeze(out);fenceCache.set(site,result);return result;
}
export function fieldSettlementFence(site,p,r=0){
 return fieldSettlementFenceSegments(site).some(({a,b})=>{
  const dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz)));
  return Math.hypot(p.x-a.x-dx*t,p.z-a.z-dz*t)<.075+r;
 });
}
export function fieldSettlementClearance(p,r=0){
 return FIELD_SETTLEMENT_SITES.some(s=>{const b=s.bounds;return p.x>b.minX-r&&p.x<b.maxX+r&&p.z>b.minZ-r&&p.z<b.maxZ+r;});
}
// Reusable local terrain window. Atlas coordinates support the coast and
// terrain seamlessly, but this output is a distinct, bounded scene.
export function localSettlementTerrain(model,{minI,maxI,minJ,maxJ},bedrockPaint){
 return {...model,STRUCTURES:[],LANDMARKS:[],localSettlement:true,
  delta:(a,b)=>a-b,includeChunk:(i,j)=>i>=minI&&i<=maxI&&j>=minJ&&j<=maxJ,bedrockPaint};
}
