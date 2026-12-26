// One room registry for outdoor door contacts, leaving, and indoor saves.
// Existing village poses are data, not new camera or interaction modes.
import {BRIDGE_VILLAGE} from './wind-village-layout.mjs?v=windVillage1';
import {crossesLine} from './contact-line.mjs?v=contactLine1';
import {LAKE_ROOM_PLOTS} from './lakeside.mjs?v=inspectReach1';
import {EARTH_HOUSES,WEST_REGION_OFFSET} from './earth-journey.mjs?v=seamlessWorld1';
import {WIND_STOPS} from './wind-road-stops.mjs?v=windVillage1';

const house=WIND_STOPS.find(s=>s.id==='ridge-teahouse').solids.find(s=>s.id==='wind-tea-house');
const doorX=house.x+house.w*.20,front=house.z+house.d*.5+.075;
const atlasTea=Object.freeze({...house,id:'tea',title:'峠の茶屋',
 door:Object.freeze({x:doorX,z:front+.63,front})});
const worldTea=Object.freeze({...atlasTea,x:house.x-WEST_REGION_OFFSET.x,z:house.z-WEST_REGION_OFFSET.z,
 door:Object.freeze({x:doorX-WEST_REGION_OFFSET.x,z:front+.63-WEST_REGION_OFFSET.z,front:front-WEST_REGION_OFFSET.z})});
const roomTemplates=Object.freeze({'bridge-keeper-home':'home','bridge-home-a':'cedar-home','bridge-home-b':'plaster-home','bridge-inn':'inn','bridge-gear-shop':'gear','bridge-tool-shop':'tea'});
const villageAtlas=BRIDGE_VILLAGE.plots;
const villageWorld=villageAtlas.map(p=>Object.freeze({...p,x:p.x-WEST_REGION_OFFSET.x,z:p.z-WEST_REGION_OFFSET.z,door:Object.freeze({x:p.door.x-WEST_REGION_OFFSET.x,z:p.door.z-WEST_REGION_OFFSET.z,front:p.door.front-WEST_REGION_OFFSET.z})}));
const routeRooms=Object.freeze({lake:LAKE_ROOM_PLOTS,earth:EARTH_HOUSES,world:Object.freeze([worldTea,...villageWorld]),windfield:Object.freeze([atlasTea,...villageAtlas])});
export const isWindTeaRoom=(zone,id)=>id==='tea'&&(zone==='world'||zone==='windfield');
export const isWindVillageRoom=(zone,id)=>['world','windfield'].includes(zone)&&Object.hasOwn(roomTemplates,id);
export const roomTemplateFor=(zone,id)=>isWindVillageRoom(zone,id)?roomTemplates[id]:roomPlotFor(zone,id)?.id;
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

