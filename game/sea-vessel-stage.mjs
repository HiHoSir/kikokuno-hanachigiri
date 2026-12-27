// Story vessel capability, separate from model/camera. Actual atlas metres.
// The player first sails the strait between the wind and forest islands,
// then gains an iron-shod enlarged hull in the main fire chapter. The same
// upgrade incidentally opens optional offshore sites.
export const VESSELS=Object.freeze({
 inner:Object.freeze({id:'inner-wooden-sail',capacity:2,outerSea:false,reinforced:false,length:4.90,width:1.95,seats:Object.freeze([{x:0,y:.43,z:-1.12},{x:0,y:.43,z:1.12}].map(Object.freeze))}),
 outer:Object.freeze({id:'outer-iron-shod-sail',capacity:4,outerSea:true,reinforced:true,length:8.6,width:3.1})
});
export const INNER_SEA=Object.freeze({west:232.6,east:263.0,north:43.0,south:67.0});
export const OFFSHORE_KAISEN=Object.freeze({id:'offshore-kaisen',x:156.4,z:69.8,yaw:.28,requiredVessel:VESSELS.outer.id});
// The shipyard switch is a later main-story event, not a secret-specific flag.
export const mainVesselUpgrade=({windBond=false,fireResolved=false,shipyardEvent=false}={})=>!!(windBond&&fireResolved&&shipyardEvent);
export function activeVessel({windBond=false,shipUpgraded=false}={}){
 return windBond?(shipUpgraded?VESSELS.outer:VESSELS.inner):null;
}
export function canBoardVessel(vessel,partySize){
 return !!vessel&&Number.isInteger(partySize)&&partySize>=1&&partySize<=vessel.capacity;
}
export function canNavigateVessel(vessel,p,{partySize=2,terrain}={}){
 if(!canBoardVessel(vessel,partySize)||!p||![p.x,p.z].every(Number.isFinite)||typeof terrain!=='function')return false;
 const t=terrain(p);if(!t||t.kind!=='sea'||t.bridge||t.blockedRock||t.storm)return false;
 if(!vessel.reinforced&&(t.reef||t.depth!==undefined&&t.depth<.28))return false;
 if(vessel.outerSea)return true;
 const q=INNER_SEA;
 return p.x>=q.west&&p.x<=q.east&&p.z>=q.north&&p.z<=q.south;
}
// Later story ferry is a transport service, not an early unlock of the
// player's upgraded ship. This avoids trapping a party after member three.
export function requiresStoryFerry(vessel,partySize,region,mainStage){
 return vessel?.id===VESSELS.inner.id&&!canBoardVessel(vessel,partySize)&&region==='forest'&&mainStage===4;
}
