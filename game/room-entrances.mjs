import {FUUJIN_HERMITAGE} from './inner-detours.mjs?v=coastShoulder1';
import {WOODWORK_VILLAGE} from './woodwork-village-layout.mjs?v=forestFlowFire1';
import {SAWANE_HOUSE_PLOT} from './sawane-house-layout.mjs?v=sawaneEngawa1';
import {EAST_PORT} from './east-port-layout.mjs?v=villageLife1';
// One room registry for outdoor door contacts, leaving, and indoor saves.
// Existing village poses are data, not new camera or interaction modes.
import {BRIDGE_VILLAGE} from './wind-village-layout.mjs?v=villageLife1';
import {crossesLine} from './contact-line.mjs?v=contactLine1';
import {LAKE_ROOM_PLOTS} from './lakeside.mjs?v=fieldAudit1';
import {EARTH_HOUSES,WEST_REGION_OFFSET} from './earth-journey.mjs?v=fieldAudit1';
import {WIND_STOPS} from './wind-road-stops.mjs?v=villageLife1';

const roomTemplates=Object.freeze({'bridge-keeper-home':'home','bridge-home-a':'cedar-home','bridge-home-b':'plaster-home','bridge-inn':'inn','bridge-gear-shop':'gear','bridge-tool-shop':'tea'});
const villageAtlas=BRIDGE_VILLAGE.plots;
const hermitDoor=FUUJIN_HERMITAGE.door;
const hermitPlot=Object.freeze({id:FUUJIN_HERMITAGE.id,title:FUUJIN_HERMITAGE.name,template:'hermit',door:Object.freeze({x:hermitDoor.x-WEST_REGION_OFFSET.x,z:hermitDoor.z-WEST_REGION_OFFSET.z,front:hermitDoor.front-WEST_REGION_OFFSET.z})});
const routeRooms=Object.freeze({world:[hermitPlot],valley:[SAWANE_HOUSE_PLOT],lake:LAKE_ROOM_PLOTS,earth:EARTH_HOUSES,'bridge-village':villageAtlas,'east-port':EAST_PORT.plots,'woodwork-village':WOODWORK_VILLAGE.plots});
export const isWindTeaRoom=()=>false;
export const isWindVillageRoom=(zone,id)=>(zone==='bridge-village'&&Object.hasOwn(roomTemplates,id))||(zone==='east-port'&&EAST_PORT.plots.some(p=>p.id===id))||(zone==='woodwork-village'&&WOODWORK_VILLAGE.plots.some(p=>p.id===id));
export const isHermitRoom=(zone,id)=>zone==='world'&&id===hermitPlot.id;
export const roomTemplateFor=(zone,id)=>(zone==='east-port'||zone==='woodwork-village'||isHermitRoom(zone,id))?roomPlotFor(zone,id)?.template:isWindVillageRoom(zone,id)?roomTemplates[id]:roomPlotFor(zone,id)?.id;
export const roomPlotsFor=zone=>Object.hasOwn(routeRooms,zone)?routeRooms[zone]:[];
export const roomPlotFor=(zone,id)=>roomPlotsFor(zone).find(p=>p.id===id);
export function roomExteriorPoint(zone,id,key='primary'){
 const plot=roomPlotFor(zone,id);if(plot?.portals){const portal=plot.portals.find(p=>p.key===key)??plot.portals[0];return {...portal.returnPoint};}
 const door=plot?.door;
 return door?{x:door.x,z:door.z+.075}:undefined;
}
export function crossedRoomEntrance(zone,from,to){
 const halfWidth=zone==='earth'?.39:.38;
 for(const plot of roomPlotsFor(zone)){
  if(plot.portals){const portal=plot.portals.find(p=>crossesLine(from,to,{x:p.x,z:p.line},[0,-1],p.halfWidth));if(portal)return {...plot,portal:portal.key};}
  else if(crossesLine(from,to,{x:plot.door.x,z:plot.door.front+.43},[0,-1],halfWidth))return plot;
 }
}

