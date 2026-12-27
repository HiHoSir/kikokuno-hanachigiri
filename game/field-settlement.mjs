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
export const BRIDGE_FIELD_HOUSES=fieldSettlementHouses('bridge-village-proxy',[
 [183.35,127.0],[187.95,127.0],[185.65,124.8],
 [193.1,97.0],[197.35,97.0]
]);
export const EAST_PORT_FIELD_HOUSES=fieldSettlementHouses('east-port-proxy',[
 [216.55,55.5],[216.55,60.25],[218.75,57.8]
]);
// Reusable local terrain window. Atlas coordinates support the coast and
// terrain seamlessly, but this output is a distinct, bounded scene.
export function localSettlementTerrain(model,{minI,maxI,minJ,maxJ},bedrockPaint){
 return {...model,STRUCTURES:[],LANDMARKS:[],localSettlement:true,
  delta:(a,b)=>a-b,includeChunk:(i,j)=>i>=minI&&i<=maxI&&j>=minJ&&j<=maxJ,bedrockPaint};
}
