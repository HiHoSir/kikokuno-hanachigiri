// Story vessel capability, separate from model/camera. Actual atlas metres.
// The player first explores the coast and calm inland seas,
// then gains an iron-shod enlarged hull in the main fire chapter. The same
// upgrade incidentally opens optional offshore sites.
import {SMALL_BOAT_COAST_ROWS} from './small-boat-coast-data.mjs?v=coastalBoat1';
export const VESSELS=Object.freeze({
 inner:Object.freeze({id:'inner-wooden-sail',capacity:2,outerSea:false,reinforced:false,length:4.90,width:1.95,seats:Object.freeze([{x:0,y:.43,z:-1.12},{x:0,y:.43,z:1.12}].map(Object.freeze))}),
 outer:Object.freeze({id:'outer-iron-shod-sail',capacity:4,outerSea:true,reinforced:true,length:8.6,width:3.1})
});
export const INNER_SEA=Object.freeze({west:232.6,east:263.0,north:43.0,south:67.0});
// The old rectangle stays exported for older QA fixtures, not as the limit.
export function smallBoatWaterAt(p){
 if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.z))return false;
 const row=SMALL_BOAT_COAST_ROWS[Math.round(p.z)],x=Math.round(p.x);
 if(!row)return false;
 for(let i=0;i<row.length;i+=2)if(x>=row[i]&&x<=row[i+1])return true;
 return false;
}
export const OFFSHORE_KAISEN=Object.freeze({id:'offshore-kaisen',x:109.5,z:27.3,yaw:.28,requiredVessel:VESSELS.outer.id});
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
 return smallBoatWaterAt(p);
}
// Later story ferry is a transport service, not an early unlock of the
// player's upgraded ship. This avoids trapping a party after member three.
export function requiresStoryFerry(vessel,partySize,region,mainStage){
 return vessel?.id===VESSELS.inner.id&&!canBoardVessel(vessel,partySize)&&region==='forest'&&mainStage===4;
}
