import {BRIDGE as ATLAS_BRIDGE} from './world-expedition-model.mjs?v=worldAtlasMain1';
import {WOODWORK_FIELD_SITE} from './woodwork-field-site.mjs?v=woodworkVillage1';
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
 return Object.freeze(points.map(([x,z,padY],i)=>Object.freeze({
  id:id+'-'+String.fromCharCode(97+i),kind:'fisher',x,z,padY,...HOUSE_SIZES[i%HOUSE_SIZES.length]
 })));
}
// Field land is not a scaled copy of a local map. Whole footprints, contact
// lines and house markers are authored together at field scale. The west
// village encloses the real bridge entrance; the north side opens onto the
// actual bridge. Full local coordinates are deliberately independent.
const pt=(x,z)=>Object.freeze({x,z});
const gate=(x,z,edge,halfWidth=1.25)=>Object.freeze({x,z,edge,halfWidth});
// The western bridge threshold belongs on the dry coastal bank, not the
// old rectangle's northern edge out at sea. Intersect the approved bridge
// axis with the bank; the horizontal fence opening includes the angled deck
// width while the narrower contact line stays within its clear walking area.
const bridgeNorthZ=89,bridgeNorthX=ATLAS_BRIDGE.a.x+(ATLAS_BRIDGE.b.x-ATLAS_BRIDGE.a.x)*(bridgeNorthZ-ATLAS_BRIDGE.a.z)/(ATLAS_BRIDGE.b.z-ATLAS_BRIDGE.a.z);
export const BRIDGE_FIELD_SITE=Object.freeze({
 id:'bridge-village',bounds:Object.freeze({minX:192,maxX:200,minZ:bridgeNorthZ,maxZ:96}),
 south:gate(195,96,'south'),north:Object.freeze({...gate(bridgeNorthX,bridgeNorthZ,'north',1.50),contactHalfWidth:1.25}),
 feature:Object.freeze({x:196.8,z:91.4,style:'wind',scale:1}),
 houses:fieldSettlementHouses('bridge-village-proxy',[[193.75,93.8,1.95],[197.25,94.0,1.53],[193.5,91.4,1.80],[195.1,90.05,1.59]])
});
export const EAST_PORT_FIELD_SITE=Object.freeze({
 id:'east-port',bounds:Object.freeze({minX:209.65,maxX:217.7,minZ:58,maxZ:67.8}),
 // Compact coastal town at the actual bridge landing. The rest of the
 // island and separate eastern harbor are explorable field, not its yard.
 parts:Object.freeze([{minX:209.65,maxX:215.3,minZ:58,maxZ:67.8},{minX:215.3,maxX:217.7,minZ:59.4,maxZ:64.6}].map(Object.freeze)),
 outline:Object.freeze([[209.65,58],[215.3,58],[215.3,59.4],[217.7,59.4],[217.7,64.6],[215.3,64.6],[215.3,67.8],[209.65,67.8]].map(Object.freeze)),
 previousBounds:Object.freeze({minX:214.4,maxX:221,minZ:54.6,maxZ:61}),
 west:gate(209.65,59.7,'west',1.05),
 east:gate(217.7,61.7,'east',1.05),
 lane:Object.freeze([pt(209.65,59.7),pt(212.2,60.8),pt(214.2,61.7),pt(217.7,61.7)]),
 plaza:pt(213.75,62.2),
 feature:Object.freeze({x:214.2,z:63.15,style:'wind',scale:.85}),
 houses:fieldSettlementHouses('east-port-proxy',[[211.0,59.2,1.53],[211.5,62.45,1.74],[213.85,60.0,1.34],[213.75,65.15,1.61],[216.3,63.25,1.33]])
});
// The western field uses the same whole-site protocol in its own coordinate
// system. The pottery entrance retains its established diagonal contact.
export const LAKE_FIELD_SITE=Object.freeze({
 id:'lake',bounds:Object.freeze({minX:-6.65,maxX:.35,minZ:-22.4,maxZ:-16.15}),
 south:gate(-2.2,-16.15,'south',.90),
 feature:Object.freeze({x:-4.25,z:-17.2,style:'lake',scale:1}),
 houses:Object.freeze([
  {x:-3.9,z:-19.64,padY:1.73,w:1.53,d:1.12,h:1.03,wall:0xccb58c,roof:0x785747},
  {x:-5.49,z:-18.43,padY:2.13,w:1.29,d:1.16,h:1.06,wall:0xd6bd94,roof:0x8a6954},
  {x:-.92,z:-20.14,padY:1.83,w:1.34,d:1.13,h:.84,wall:0xd3bb94,roof:0x7a5c4e},
  {x:-4.5,z:-21.12,padY:2.18,w:1.77,d:1.23,h:1.11,wall:0xc9b092,roof:0x855e4b}
 ].map(Object.freeze))
});
const D=Math.hypot(.87,.48),earthFrame=Object.freeze({x:45+3.6*.87/D,z:-3.2-3.6*.48/D,u:.87/D,v:-.48/D});
const fromFrame=(f,x,z)=>f?pt(f.x-f.v*x+f.u*z,f.z+f.u*x+f.v*z):pt(x,z);
const earthProp=(x,z,p)=>Object.freeze({...fromFrame(earthFrame,x,z),...p});
export const EARTH_FIELD_SITE=Object.freeze({
 id:'earth',frame:earthFrame,bounds:Object.freeze({minX:-1.10,maxX:5.10,minZ:0,maxZ:7.9}),
 // Balanced compact settlement on both banks of the existing fissure.
 // Only the small west-side notch leaves the established bypass road clear.
 parts:Object.freeze([{minX:-1.10,maxX:5.10,minZ:0,maxZ:4.0},{minX:-.45,maxX:5.10,minZ:4.0,maxZ:7.9}].map(Object.freeze)),
 outline:Object.freeze([[-1.10,0],[5.10,0],[5.10,7.9],[-.45,7.9],[-.45,4.0],[-1.10,4.0]].map(Object.freeze)),
 south:Object.freeze({...fromFrame(earthFrame,2.1,7.9),edge:'south',halfWidth:1.0}),
 north:gate(earthFrame.x,earthFrame.z,'north',1.0),
 lane:Object.freeze([[0,0],[1.28,.8],[1.42,2.35],[2.1,4.6],[2.1,7.9]].map(([x,z])=>fromFrame(earthFrame,x,z))),
 feature:Object.freeze({...fromFrame(earthFrame,4.25,7.0),style:'earth',scale:.65}),
 houses:Object.freeze([
  earthProp(.2,1.2,{padY:1.58,w:1.45,d:1.0,h:.73,wall:0xc0a47b,roof:0x82614a}),
  earthProp(2.34,1.35,{padY:1.62,w:1.12,d:.94,h:.72,wall:0xc0a47b,roof:0x82614a}),
  earthProp(4.30,1.25,{padY:1.85,w:1.30,d:.96,h:.75,wall:0xc0a47b,roof:0x82614a})
 ])
});
export const WEST_FIELD_SETTLEMENT_SITES=Object.freeze([LAKE_FIELD_SITE,EARTH_FIELD_SITE]);
export const BRIDGE_FIELD_HOUSES=BRIDGE_FIELD_SITE.houses;
export const EAST_PORT_FIELD_HOUSES=EAST_PORT_FIELD_SITE.houses;
export const FIELD_SETTLEMENT_SITES=Object.freeze([BRIDGE_FIELD_SITE,EAST_PORT_FIELD_SITE,WOODWORK_FIELD_SITE]);
const local=(site,p)=>site.frame?{x:-(p.x-site.frame.x)*site.frame.v+(p.z-site.frame.z)*site.frame.u,z:(p.x-site.frame.x)*site.frame.u+(p.z-site.frame.z)*site.frame.v}:p;
const edges=site=>[site.south,site.north,site.west,site.east].filter(Boolean);
export function fieldSettlementContains(site,p,r=0){
 const {minX,maxX,minZ,maxZ}=site.bounds,{x,z}=local(site,p);
 return (site.parts??[site.bounds]).some(b=>x>=b.minX-r&&x<=b.maxX+r&&z>=b.minZ-r&&z<=b.maxZ+r);
}
// A village is one inaccessible field footprint, with only short directed
// entrance throats. There is no walkable strip between fence and buildings.
export function fieldSettlementOccupied(site,p,r=0){
 if(!fieldSettlementContains(site,p,r))return false;
 const q=local(site,p);
 return !edges(site).some(g=>{
  const a=local(site,g),side=g.edge==='south'||g.edge==='north',cross=side?q.x-a.x:q.z-a.z;
  const depth=g.edge==='north'?q.z-a.z:g.edge==='south'?a.z-q.z:g.edge==='west'?q.x-a.x:a.x-q.x;
  return depth>=-r-.001&&depth<=.50-r+.001&&Math.abs(cross)<=g.halfWidth-r+.001;
 });
}
// Legacy layout-2 saves may lie inside the old core or along its
// formerly-permeable rim. Keep those cases distinguishable for migration.
export function previousFieldSettlementOccupied(site,p){
 const {minX,maxX,minZ,maxZ}=site.previousBounds??site.parts?.[0]??site.bounds,{x,z}=local(site,p);
 return x>minX+.50&&x<maxX-.50&&z>minZ+.50&&z<maxZ-.50;
}
const fenceCache=new WeakMap();
export function fieldSettlementFenceSegments(site){
 if(fenceCache.has(site))return fenceCache.get(site);
 const {minX,maxX,minZ,maxZ}=site.bounds,out=[];
 const world=(x,z)=>fromFrame(site.frame,x,z);
 const segments=site.outline?site.outline.map((p,i)=>{
  const q=site.outline[(i+1)%site.outline.length],axis=p[0]===q[0]?'z':'x',k=axis==='x'?0:1,fixed=p[1-k];
  const edge=axis==='x'?(fixed===minZ?'north':fixed===maxZ?'south':null):(fixed===minX?'west':fixed===maxX?'east':null);
  return [edge,fixed,Math.min(p[k],q[k]),Math.max(p[k],q[k]),axis];
 }):[['south',maxZ,minX,maxX,'x'],['north',minZ,minX,maxX,'x'],['west',minX,minZ,maxZ,'z'],['east',maxX,minZ,maxZ,'z']];
 for(const [edge,fixed,lo,hi,axis] of segments){
  const g=edge?site[edge]:null,center=g?local(site,g)[axis]:null;
  for(const [a,b] of g?[[lo,center-g.halfWidth-.06],[center+g.halfWidth+.06,hi]]:[[lo,hi]]){
   if(b>a)out.push({a:axis==='x'?world(a,fixed):world(fixed,a),b:axis==='x'?world(b,fixed):world(fixed,b)});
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
 return FIELD_SETTLEMENT_SITES.some(s=>fieldSettlementContains(s,p,r));
}
// Restore a previously allowed rim/core save to the nearest clear point
// outside its footprint (not inside a gate throat). No story flags change.
export function restoreFieldSettlementPosition(sites,p,valid,r=.16){
 const site=sites.find(s=>fieldSettlementContains(s,p,r+.08));
 if(!site)return null;
 for(let d=.10;d<=8.01;d+=.10)for(let i=0;i<32;i++){
  const a=i*Math.PI/16,q={x:p.x+d*Math.cos(a),z:p.z+d*Math.sin(a)};
  if(!sites.some(s=>fieldSettlementContains(s,q,r+.08))&&valid(q))return q;
 }
 return null;
}
// Reusable local terrain window. Atlas coordinates support the coast and
// terrain seamlessly, but this output is a distinct, bounded scene.
export function localSettlementTerrain(model,{minI,maxI,minJ,maxJ},bedrockPaint){
 return {...model,STRUCTURES:[],LANDMARKS:[],localSettlement:true,
  delta:(a,b)=>a-b,includeChunk:(i,j)=>i>=minI&&i<=maxI&&j>=minJ&&j<=maxJ,bedrockPaint};
}

// Compact house pads only within their non-walkable settlement footprint.
// Never reshape an approach, gate, bridge deck, coast or the wider field.
export function fieldSettlementBench(sites,p,height){
 let strength=0,target=height;
 for(const site of sites){
  if(!fieldSettlementContains(site,p,.01)||!fieldSettlementOccupied(site,p))continue;
  for(const q of site.houses){
   if(!Number.isFinite(q.padY))continue;
   const d=Math.max(Math.abs(p.x-q.x)-q.w*.5,Math.abs(p.z-q.z)-q.d*.5);
   const t=Math.max(0,Math.min(1,(d-.45)/.42)),w=1-t*t*(3-2*t);
   if(w>strength){strength=w;target=q.padY;}
  }
 }
 return height+(target-height)*strength;
}
