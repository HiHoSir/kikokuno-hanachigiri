import {EAST_PORT} from './east-port-layout.mjs?v=offshoreHorizon2';
// One room registry for outdoor door contacts, leaving, and indoor saves.
// Existing village poses are data, not new camera or interaction modes.
import {BRIDGE_VILLAGE} from './wind-village-layout.mjs?v=bridgeVillageSeparate1';
import {crossesLine} from './contact-line.mjs?v=contactLine1';
import {LAKE_ROOM_PLOTS} from './lakeside.mjs?v=partyPolish1';
import {EARTH_HOUSES,WEST_REGION_OFFSET} from './earth-journey.mjs?v=seamlessWorld1';
import {WIND_STOPS} from './wind-road-stops.mjs?v=offshoreHorizon2';

const roomTemplates=Object.freeze({'bridge-keeper-home':'home','bridge-home-a':'cedar-home','bridge-home-b':'plaster-home','bridge-inn':'inn','bridge-gear-shop':'gear','bridge-tool-shop':'tea'});
const villageAtlas=BRIDGE_VILLAGE.plots;
const routeRooms=Object.freeze({lake:LAKE_ROOM_PLOTS,earth:EARTH_HOUSES,'bridge-village':villageAtlas,'east-port':EAST_PORT.plots});
export const isWindTeaRoom=()=>false;
export const isWindVillageRoom=(zone,id)=>(zone==='bridge-village'&&Object.hasOwn(roomTemplates,id))||(zone==='east-port'&&EAST_PORT.plots.some(p=>p.id===id));
export const roomTemplateFor=(zone,id)=>zone==='east-port'?roomPlotFor(zone,id)?.template:isWindVillageRoom(zone,id)?roomTemplates[id]:roomPlotFor(zone,id)?.id;
export const roomPlotsFor=zone=>Object.hasOwn(routeRooms,zone)?routeRooms[zone]:[];
export const roomPlotFor=(zone,id)=>roomPlotsFor(zone).find(p=>p.id===id);
export function roomExteriorPoint(zone,id){
 const door=roomPlotFor(zone,id)?.door;
 return door?{x:door.x,z:door.z+.075}:undefined;
}
export function crossedRoomEntrance(zone,from,to){
 const halfWidth=zone==='earth'?.39:.38;
 return roomPlotsFor(zone).find(({door})=>crossesLine(from,to,{x:door.x,z:door.front+.43},[0,-1],halfWidth));
}

