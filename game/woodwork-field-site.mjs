// Atlas-scale data only: no dependency on journey or scene modules.
const freeze=Object.freeze;
const fieldGate=(x,z,edge,halfWidth=1.1)=>freeze({x,z,edge,halfWidth});
const fieldBounds=freeze({minX:264,maxX:270.4,minZ:51.5,maxZ:61.4});
const west=fieldGate(264,55.03+(57-55.03)*(264-261.36)/(267-261.36),'west');
const east=fieldGate(270.4,53.6,'east'); // northbound forest spur, not the logging road
const south=fieldGate(267+3*(61.4-57)/7,61.4,'south');
// Miniatures only; independent of the actual full-scale buildings below.
export const WOODWORK_FIELD_SITE=freeze({id:'woodwork-village',bounds:fieldBounds,west,east,south,
 houses:freeze([[265.3,53.7,1.35,1.4,1.0,.83],[268.15,52.7,1.6,1.3,1.13,.9],[266.1,58.4,1.4,1.45,1.05,.75],[269.35,58.8,1.5,1.3,.96,.78]].map(([x,z,padY,w,d,h],i)=>freeze({id:`woodwork-proxy-${String.fromCharCode(97+i)}`,kind:'fisher',x,z,padY,w,d,h}))) });

export {west,east,south};
