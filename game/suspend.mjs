import {validEnishiProgress} from './enishi-progress.mjs?v=enishiWarp1';
import {validForestProgress} from './forest-dungeon-story.mjs?v=lakeApproach1';
import {forestLocalWalkable,forestLocalZone} from './forest-dungeon-layout.mjs?v=fieldAudit1';
import {woodworkVillageWalkable} from './woodwork-village-layout.mjs?v=lakeApproach1';
import {KYUBI_POSITION,kyubiAvailable,validKyubiProgress} from './kyubi-shell-event.mjs?v=fieldAudit1';
import {BRIDGE_FIELD_SITE,EAST_PORT_FIELD_SITE,previousFieldSettlementOccupied} from './field-settlement.mjs?v=fieldAudit1';
import {INNER_PORTS,innerHullClear,innerBoatFrame,validateInnerMooring,restoreInnerSail} from './inner-sea-route.mjs?v=fieldAudit1';
import {EAST_PORT_GATE,eastPortFieldOccupied} from './east-port-layout.mjs?v=villageLife1';
import {validWindFlags,WIND_FLAGS} from './wind-chapter-story.mjs?v=fieldAudit1';
import {validShirotaeProgress} from './shirotae-growth.mjs?v=lakeApproach1';
import {roomPlotFor,roomExteriorPoint,isWindTeaRoom,isWindVillageRoom,isHermitRoom} from './room-entrances.mjs?v=lakeApproach1';
import {windWalkable,windTerrain,innerSeaTerrain,innerSeaFootWalkable,continuousWalkable,restoreWindRoadPosition,bridgeVillageWalkable,bridgeVillageResumePosition,eastPortWalkable,windPierAt,bridgeVillageFieldOccupied,toWindAtlas,toContinuousWorld,VILLAGE_GATES} from './wind-field-model.mjs?v=villageLife1';
import {restorePreservedField} from './preserved-field-save.mjs?v=lakeApproach1';
import {validInventory,countItem,CARRY_LIMIT} from './inventory.mjs?v=earlyRecovery2';
import {isEarthZone,earthWalkable,earthTerrainWalkable,CLAY_START} from './earth-journey.mjs?v=fieldAudit1';
import {SHIROTAE_POSITION,validShirotaeFlags,SHIROTAE_FLAGS} from './tenyo-shirotae-story.mjs?v=fieldAudit1';
import {shrineWalkable} from './tenyo-sanctum.mjs?v=fieldAudit1';
import {islandWalkable} from './hanagasumino-return.mjs?v=fieldAudit1';
import {equipmentValid,equipmentCopy,migrateLegacyEquipment} from './equipment.mjs?v=lakeApproach1';
import {heroGrowth,MAX_HEART} from './hero-growth.mjs?v=lakeApproach1';
import {MAX_MONEY} from './lake-economy.mjs?v=earlyRecovery2';
import {SAVED_ENCOUNTER_IDS} from './opening-encounters.mjs?v=lakeApproach1';
import {canWalk} from './world.mjs?v=walkAssist1';
import {fieldWalkable} from './northeast-field.mjs?v=fieldAudit1';
import {overlandWalkable,isFarRegion,restoreOverlandPosition} from './overland.mjs?v=fieldAudit1';
import {LAKE_ROOM_PLOTS,PREVIOUS_LAKE_DOORS,walkable as lakesideWalkable} from './lakeside.mjs?v=fieldAudit1';

import {validLakeClues} from './lake-clues.mjs?v=lakeVoyage1';
import {innCheckpoint} from './inn-checkpoint.mjs?v=lakeApproach1';

export const SUSPEND_KEY='hanachigiri:story:suspend';
export const RECORD_KEY='hanachigiri:story:record';
export const SAVE_SLOTS=Object.freeze([1,2,3]);
const SAVE_VERSION=1;
export function saveKey(kind,slot=1){
 const base=kind==='record'?RECORD_KEY:kind==='suspend'?SUSPEND_KEY:null;
 return base&&SAVE_SLOTS.includes(slot)?(slot===1?base:base+':'+slot):null;
}
// Version dispatch: future formats need an explicit migration here.
function migrateVersion(raw){
 switch(raw?.version){
  case 1:return raw;
  default:return null;
 }
}

export function canRecordAt(zone,room=null){
 return ((zone==='world'||zone==='island'||zone==='earthland'||zone==='windfield')&&room===null)||((zone==='lake'||zone==='earth')&&room==='inn')||(zone==='bridge-village'&&room==='bridge-inn')||(zone==='east-port'&&room==='east-port-inn')||(zone==='woodwork-village'&&room==='woodwork-inn');
}
const checks=new Map([['valley',canWalk],['field',fieldWalkable],['world',overlandWalkable],['lake',lakesideWalkable],['island',islandWalkable],['tenyo',shrineWalkable],['windfield',windWalkable],['bridge-village',bridgeVillageWalkable],['east-port',eastPortWalkable],['woodwork-village',woodworkVillageWalkable],['forest-dungeon',(x,z)=>forestLocalWalkable('forest-dungeon',x,z)],['forest-sanctum',(x,z)=>forestLocalWalkable('forest-sanctum',x,z)]]);
const changedHouses=LAKE_ROOM_PLOTS;
function validate(record,restore=false,garden=false){
 if(!record||record.version!==SAVE_VERSION)return null;
 const {zone,face,gateStory,thanked,teaState,stoneSeen,lakeClues,mizuchiSeen,mizuchiResolved,shirotaeFlags,lakeCrossed,farStoneSeen,earthSeen,earthResolved,earthTrace,earthBell,earthBriefed,combatVitals,handled,heart,money,equipment,lastInn,rescueLoss,rescueBy,interior,windFlags,shirotaeProgress,innerSail,innerVesselDock,innerMooring}=record;
 let {x,z}=record;
 let sail=innerSail;
 const seaPermit=Boolean(windFlags&WIND_FLAGS.bond);
 if(innerVesselDock!==undefined&&(!seaPermit||!['wind','forest','shore'].includes(innerVesselDock)))return null;
 const partySize=(windFlags&WIND_FLAGS.joined)?2:1;
 const mooring=innerVesselDock==='shore'?validateInnerMooring(innerMooring,innerSeaTerrain,innerSeaFootWalkable,partySize):null;
 if(innerVesselDock==='shore'&&!mooring||innerVesselDock!=='shore'&&innerMooring!==undefined)return null;
 let sailingFoot=null;
 if(innerSail!==undefined){
  if(!seaPermit||zone!=='world'||interior||rescueLoss!==undefined||!innerHullClear(innerSail,innerSeaTerrain,partySize,false))return null;
  sailingFoot=toContinuousWorld(innerBoatFrame(innerSail).hero);
  if(Math.hypot(sailingFoot.x-x,sailingFoot.z-z)>.02)return null;
  sail=restore?restoreInnerSail(innerSail,innerSeaTerrain,partySize):innerHullClear(innerSail,innerSeaTerrain,partySize)?innerSail:null;
  if(!sail)return null;
  if(sail!==innerSail){sailingFoot=toContinuousWorld(innerBoatFrame(sail).hero);({x,z}=sailingFoot);}
 }
 const walkable=isEarthZone(zone)?(x,z)=>earthWalkable(zone,x,z,.18,earthResolved):zone==='woodwork-village'?(x,z)=>woodworkVillageWalkable(x,z,.16,handled):zone==='lake'?(x,z)=>lakesideWalkable(x,z,.16,mizuchiResolved):zone==='valley'?(x,z)=>canWalk(x,z,.16,garden):zone==='world'?(x,z)=>sailingFoot?Math.hypot(sailingFoot.x-x,sailingFoot.z-z)<.02:continuousWalkable(x,z,.16,lakeCrossed,earthResolved,seaPermit):zone==='tenyo'?(x,z)=>shrineWalkable(x,z,.16,!(windFlags&WIND_FLAGS.joined),Array.isArray(handled)&&kyubiAvailable(handled,Boolean(windFlags&WIND_FLAGS.joined))):checks.get(zone);
 if((zone==='woodwork-village'||forestLocalZone(zone))&&(!seaPermit||!lakeCrossed||!earthResolved))return null;
 if(!walkable||!Number.isFinite(x)||!Number.isFinite(z))return null;
 if(restore&&lakeCrossed&&earthResolved&&(zone==='windfield'||zone==='world'&&x>=64.75)&&!walkable(x,z)){
  const safe=restoreWindRoadPosition({x,z},zone==='windfield');if(safe)({x,z}=safe);
 }
 if(zone==='world'&&!sailingFoot){
  if(restore&&!(walkable(x,z)&&(x>=64.75||seaPermit))){
   const safe=restoreOverlandPosition(x,z,lakeCrossed===true,earthResolved===true);
   if(!safe)return null;
   ({x,z}=safe);
  }else if(isFarRegion(x,z)&&!lakeCrossed)return null;
 }
 // The forest armorer is a new footprint on formerly open village ground.
 if(restore&&zone==='woodwork-village'&&!walkable(x,z)&&!interior){
  const ox=x,oz=z;for(let d=.10;d<=3&&!walkable(x,z);d+=.10)for(let i=0;i<24;i++){
   const a=i*Math.PI/12,xx=ox+d*Math.cos(a),zz=oz+d*Math.sin(a);
   if(walkable(xx,zz)){x=xx;z=zz;break;}
  }
 }
 // Older saves can occupy ground that now belongs to the moved house.
 if(restore&&zone==='lake'){
  const savedRoom=interior&&changedHouses.find(p=>p.id===interior.id);
  const recovery=rescueLoss!==undefined&&innCheckpoint(lastInn);
  const house=changedHouses.find(p=>Math.abs(x-p.x)<p.w/2+.12&&Math.abs(z-p.z)<p.d/2+.12);
  const previous=savedRoom&&PREVIOUS_LAKE_DOORS[savedRoom.id];
  const oldInn=PREVIOUS_LAKE_DOORS.inn;
  if(recovery&&Math.hypot(x-oldInn.x,z-oldInn.z-.075)<.03){x=recovery.x;z=recovery.z;}
  else if((savedRoom&&(!walkable(x,z)||(previous&&Math.hypot(x-previous.x,z-previous.z)<.9)))||house){
   const d=(savedRoom||house).door;x=d.x;z=d.z+.075;
  }
  // A previously flattened approach may now be a slope. Restore the closest
  // safe open point rather than invalidating an existing journey.
  if(!walkable(x,z)){
   const oldX=x,oldZ=z;
   for(let d=.10;d<=5.0&&!walkable(x,z);d+=.10)for(let i=0;i<24;i++){
    const a=i*Math.PI/12,xx=oldX+d*Math.cos(a),zz=oldZ+d*Math.sin(a);
    if(walkable(xx,zz)&&!changedHouses.some(p=>Math.abs(xx-p.x)<p.w*.58+.17&&Math.abs(zz-p.z)<p.d*.60+.17)){x=xx;z=zz;break;}
   }
  }
 }
 if(restore&&zone==='valley'&&!walkable(x,z)&&x>=4.0&&x<=12.0&&z>=-13.55&&z<=-12.35){
  const ox=x,oz=z;for(let d=.12;d<=2&&!walkable(x,z);d+=.12)for(let i=0;i<24;i++){const a=i*Math.PI/12,xx=ox+d*Math.cos(a),zz=oz+d*Math.sin(a);if(walkable(xx,zz)){x=xx;z=zz;break;}}
 }
 if(restore&&zone==='valley'&&!garden&&!walkable(x,z)&&canWalk(x,z,.16,true)){z=-8.42;if(!walkable(x,z)){x=1;z=-8.10;}}
 if(restore&&zone==='tenyo'&&!walkable(x,z)&&(Math.hypot(x-SHIROTAE_POSITION.x,z-SHIROTAE_POSITION.z)<SHIROTAE_POSITION.r+.17||Math.hypot(x-KYUBI_POSITION.x,z-KYUBI_POSITION.z)<KYUBI_POSITION.r+.17)){
  const oldX=x,oldZ=z;
  for(let d=.08;d<=.85&&!walkable(x,z);d+=.08)for(let i=0;i<20;i++){
   const a=i*Math.PI/10,xx=oldX+d*Math.cos(a),zz=oldZ+d*Math.sin(a);
   if(walkable(xx,zz)){x=xx;z=zz;break;}
  }
 }
 // Old saves near a newly visible local fence keep their progress and
 // recover to the nearest permitted point on the same existing village ground.
 if(restore&&zone==='earth'&&!walkable(x,z)&&earthTerrainWalkable('earth',x,z,.18,earthResolved)){
  const a=x,b=z;for(let d=.06;d<=2&&!walkable(x,z);d+=.06)for(let i=0;i<24;i++){
   const a0=i*Math.PI/12,xx=a+d*Math.cos(a0),zz=b+d*Math.sin(a0);if(walkable(xx,zz)){x=xx;z=zz;break;}
  }
 }
 // Old cave saves were placed in a wider chamber. Restore the nearest
 // walkable spot if a newly thickened wall now occupies that position.
 if(restore&&zone==='clay'&&!walkable(x,z)&&x>=-18.2&&x<=18.2&&z>=-28.2&&z<=26.8){
  const a=x,b=z;
  for(let d=.10;d<=5&&!walkable(x,z);d+=.10)for(let i=0;i<24;i++){
   const a0=i*Math.PI/12,xx=a+d*Math.cos(a0),zz=b+d*Math.sin(a0);
   if(walkable(xx,zz)){x=xx;z=zz;break;}
  }
  if(!walkable(x,z)){x=CLAY_START.x;z=CLAY_START.z;}
 }
 if(!walkable(x,z)){
  const oldRock=zone==='field'&&fieldWalkable(x,z,.16,true,true);
  const oldBrook=zone==='field'&&combatVitals===undefined&&fieldWalkable(x,z,.16,false,true);
  if(!restore||(!oldRock&&!oldBrook))return null;
  const oldX=x,oldZ=z;
  for(let d=.10;d<=2.5&&!walkable(x,z);d+=.10){
   for(let i=0;i<16;i++){
    const angle=i*Math.PI/8,xx=oldX+d*Math.cos(angle),zz=oldZ+d*Math.sin(angle);
    if(walkable(xx,zz)){x=xx;z=zz;break;}
   }
  }
  if(!walkable(x,z))return null;
 }
 if(!Array.isArray(face)||face.length!==2||!face.every(Number.isFinite)||Math.abs(Math.hypot(...face)-1)>.01)return null;
 if(!['unmet','asked','helped'].includes(gateStory)||!['ready','invited','heard','examined'].includes(teaState))return null;
 if(typeof thanked!=='boolean'||typeof stoneSeen!=='boolean')return null;
 if(lakeClues!==undefined&&!validLakeClues(lakeClues))return null;
 if(mizuchiSeen!==undefined&&typeof mizuchiSeen!=='boolean')return null;
 if(mizuchiResolved!==undefined&&typeof mizuchiResolved!=='boolean')return null;
 if(mizuchiResolved&&(!mizuchiSeen||!handled?.includes('mizuchi-boss')))return null;
 if(handled?.includes('mizuchi-boss')&&!mizuchiResolved)return null;
 if((zone==='island'||zone==='tenyo')&&!mizuchiResolved)return null;
 if(lakeCrossed!==undefined&&typeof lakeCrossed!=='boolean'||farStoneSeen!==undefined&&typeof farStoneSeen!=='boolean')return null;
 if(lakeCrossed&&!mizuchiResolved||farStoneSeen&&!lakeCrossed||zone==='lake'&&x>17&&!lakeCrossed)return null;
 if([earthSeen,earthResolved,earthTrace,earthBell,earthBriefed].some(v=>v!==undefined&&typeof v!=='boolean'))return null;
 if(isEarthZone(zone)&&!lakeCrossed||(zone==='earthland'||zone==='windfield'||zone==='bridge-village'||zone==='east-port')&&!earthResolved||['windfield','bridge-village','east-port'].includes(zone)&&!lakeCrossed)return null;
 if((earthSeen||earthResolved||earthTrace||earthBell||earthBriefed)&&!lakeCrossed||earthResolved&&(!earthSeen||!handled?.includes('earth-guardian'))||handled?.includes('earth-guardian')&&!earthResolved)return null;
 if(shirotaeFlags!==undefined&&(!validShirotaeFlags(shirotaeFlags)||shirotaeFlags&&!mizuchiResolved||(shirotaeFlags&SHIROTAE_FLAGS.petal)&&!stoneSeen||(shirotaeFlags&SHIROTAE_FLAGS.farTrace)&&!farStoneSeen))return null;
 if(windFlags!==undefined&&!validWindFlags(windFlags,{earthResolved,lakeCrossed,mizuchiResolved}))return null;
 if(Boolean((windFlags??0)&WIND_FLAGS.won)!==Boolean(handled?.includes('wind-tengu')))return null;
 const joined=Boolean((windFlags??0)&WIND_FLAGS.joined);
 if(joined?!validShirotaeProgress(shirotaeProgress):shirotaeProgress!==undefined)return null;
 if(gateStory!=='helped'&&(thanked||teaState!=='ready'))return null;
 if(heart!==undefined&&(!Number.isSafeInteger(heart)||heart<0||heart>MAX_HEART))return null;
 if(money!==undefined&&(!Number.isSafeInteger(money)||money<0||money>MAX_MONEY))return null;
 if(equipment!==undefined&&!equipmentValid(equipment))return null;
 const inn=innCheckpoint(lastInn);
 if(lastInn!==undefined&&!inn)return null;
 if(rescueLoss!==undefined&&(!Number.isSafeInteger(rescueLoss)||rescueLoss<0||rescueLoss>Math.floor(MAX_MONEY/4)
     ||!inn||zone!==inn.zone||x!==inn.x||z!==inn.z))return null;
 if(rescueBy!==undefined&&(rescueLoss===undefined||!['companion','traveller'].includes(rescueBy)||rescueBy==='companion'&&(!joined||shirotaeProgress.hp<=0)))return null;
 if(interior!==undefined&&(
  rescueLoss!==undefined||!roomPlotFor(zone,interior?.id)||
  ![interior.x,interior.z,interior.heading].every(Number.isFinite)||
  Math.abs(interior.x)>10000||Math.abs(interior.z)>10000
 ))return null;
 if(isWindTeaRoom(zone,interior?.id)||isWindVillageRoom(zone,interior?.id)||isHermitRoom(zone,interior?.id)){
  const door=roomExteriorPoint(zone,interior.id);
  if(!lakeCrossed||!earthResolved||Math.hypot(x-door.x,z-door.z)>.50)return null;
 }
 const limits=heroGrowth(heart);
 if(combatVitals!==undefined&&(!Number.isInteger(combatVitals?.hp)||combatVitals.hp<1||combatVitals.hp>limits.hp||!Number.isInteger(combatVitals.mp)||combatVitals.mp<0||combatVitals.mp>limits.mp))return null;
 if(combatVitals?.items!==undefined&&(!Number.isInteger(combatVitals.items)||combatVitals.items<0||combatVitals.items>CARRY_LIMIT))return null;
 if(combatVitals?.inventory!==undefined&&(!validInventory(combatVitals.inventory)||combatVitals.items!==countItem(combatVitals,'hizuki','dumpling')))return null;
 if(handled!==undefined&&(!Array.isArray(handled)||handled.some(id=>!SAVED_ENCOUNTER_IDS.includes(id))||new Set(handled).size!==handled.length))return null;
 if(!validKyubiProgress(handled??[],joined))return null;
 if(!validForestProgress(handled??[],windFlags??0)||!validEnishiProgress(handled??[]))return null;
 return {zone,x,z,face:[...face],...(sail?{innerSail:{x:sail.x,z:sail.z,yaw:sail.yaw}}:{}),...(innerVesselDock==='forest'?{innerVesselDock}:mooring?{innerVesselDock:'shore',innerMooring:{berth:{...mooring.berth},board:{...mooring.board}}}:{}),gateStory,thanked,teaState,stoneSeen,...(lakeClues?{lakeClues}:{}),...(mizuchiSeen?{mizuchiSeen}:{}),...(mizuchiResolved?{mizuchiResolved}:{}),...(shirotaeFlags?{shirotaeFlags}:{}),...(windFlags?{windFlags}:{}),...(joined?{shirotaeProgress:{...shirotaeProgress}}:{}),...(lakeCrossed?{lakeCrossed}:{}),...(farStoneSeen?{farStoneSeen}:{}),...(earthSeen?{earthSeen}:{}),...(earthResolved?{earthResolved}:{}),...(earthTrace?{earthTrace}:{}),...(earthBell?{earthBell}:{}),...(earthBriefed?{earthBriefed}:{}),...(heart!==undefined?{heart}:{}),...(money!==undefined?{money}:{}),...(equipment!==undefined?{equipment:equipmentCopy(equipment)}:{}),...(combatVitals?{combatVitals:{...combatVitals}}:{}),...(inn?{lastInn}:{}),...(interior?{interior:{id:interior.id,x:interior.x,z:interior.z,heading:interior.heading}}:{}),...(rescueLoss!==undefined?{rescueLoss,...(rescueBy!==undefined?{rescueBy}:{})}:{}),...(handled?.length?{handled:[...handled]}:{})};
}
// Migrate only old outdoor coordinates and retired room IDs, never grant a story flag.
export function migrateBridgeVillageSave(record,journey=false){
 if(record?.innerSail!==undefined)return record;
 // Building frontage adjustments retain the room instance and all party
 // state, but old saved exterior door anchors follow the same room ID.
 if(record?.zone==='bridge-village'&&record.lakeCrossed&&record.earthResolved&&Number.isFinite(record.x)&&Number.isFinite(record.z)){
  const door=roomExteriorPoint('bridge-village',record.interior?.id);
  if(door)return {...record,...door};
  const q=bridgeVillageResumePosition({x:record.x,z:record.z});
  return q.x===record.x&&q.z===record.z?record:{...record,...q};
 }
 if(record?.zone==='east-port'&&record.lakeCrossed&&record.earthResolved&&Number.isFinite(record.x)&&Number.isFinite(record.z)){
  const door=roomExteriorPoint('east-port',record.interior?.id);
  if(door)return {...record,...door};
  const inn=innCheckpoint(record.lastInn);
  if(record.rescueLoss!==undefined&&inn?.zone==='east-port')return {...record,x:inn.x,z:inn.z};
  // The former local deck is now a physical field harbor. Resume in the
  // equivalent spot, not at a distant entrance or under the old pier.
  if(windPierAt(record)&&record.eastPortCoastLayout!==1&&(record.settlementLayout!==3||windTerrain(record.x,record.z).shore<=.32)){
   const p=windWalkable(record.x,record.z)?record:INNER_PORTS.wind.board;
   return {...record,...toContinuousWorld({x:p.x,z:p.z}),zone:'world'};
  }
  if(eastPortWalkable(record.x,record.z))return record;
  for(let d=.1;d<=3;d+=.1)for(let i=0;i<24;i++){const a=i*Math.PI/12,q={x:record.x+d*Math.cos(a),z:record.z+d*Math.sin(a)};if(eastPortWalkable(q.x,q.z))return {...record,...q};}
  return {...record,...EAST_PORT_GATE.inside};
 }
 if(!record||!['world','windfield'].includes(record.zone)||!record.lakeCrossed||!record.earthResolved)return record;
 const p=record.zone==='world'?toWindAtlas(record):record,id=record.interior?.id,door=roomExteriorPoint('bridge-village',id);
 if(door)return {...record,...door,zone:'bridge-village'};
 if(id==='tea'){
  const {interior,...rest}=record;return {...rest,...VILLAGE_GATES.southInside,zone:'bridge-village'};
 }
 if(record.rescueLoss!==undefined&&record.lastInn==='bridge-inn')return {...record,...roomExteriorPoint('bridge-village','bridge-inn'),zone:'bridge-village'};
 // Old saves used the local village's atlas coordinates inside giant field
 // precincts. New saves use the compact field footprint; a version marker
 // prevents newly opened exploratory ground from being mistaken for old villages.
 const oldLayout=![2,3].includes(record.settlementLayout);
 const legacyEast=oldLayout&&p.x>214.9&&p.x<242&&p.z>33&&p.z<71;
 const legacyBridge=oldLayout&&p.x>174&&p.x<206&&p.z>96&&p.z<128.8;
 if(record.settlementLayout!==3&&previousFieldSettlementOccupied(EAST_PORT_FIELD_SITE,p)||legacyEast){
  if(journey)return {...record,...toContinuousWorld(EAST_PORT_GATE.back),zone:'world'};
  let safe=eastPortWalkable(p.x,p.z)?p:null;
  for(let d=.1;!safe&&d<=3;d+=.1)for(let i=0;i<24;i++){const a=i*Math.PI/12,q={x:p.x+d*Math.cos(a),z:p.z+d*Math.sin(a)};if(eastPortWalkable(q.x,q.z)){safe=q;break;}}
  return {...record,...(safe??EAST_PORT_GATE.inside),zone:'east-port'};
 }
 if(!previousFieldSettlementOccupied(BRIDGE_FIELD_SITE,p)&&!legacyBridge)return record;
 if(journey)return {...record,...toContinuousWorld((record.windFlags&4)&&p.z<94?VILLAGE_GATES.northReturn:VILLAGE_GATES.southReturn),zone:'world'};
 const safe=bridgeVillageResumePosition(p);
 return {...record,x:safe.x,z:safe.z,zone:'bridge-village'};
}
function read(storage,kind,garden=false,slot=1){
 const key=saveKey(kind,slot);if(!key)return null;
 try{
  let raw=migrateVersion(JSON.parse(storage.getItem(key)));
  if(!raw)return null;
  if(raw?.worldAtlas===1){
   let backup=null;try{backup=JSON.parse(storage.getItem(key+':pre-atlas'));}catch{}
   const safe=restorePreservedField(raw,backup);if(!safe)return null;
   raw={...raw,...safe};delete raw.worldAtlas;
  }
  // Older builds allowed the surviving companion to finish a fight while
  // Hizuki was unconscious. Do not invalidate or charge another penalty.
  if(raw.combatVitals?.hp===0&&(raw.windFlags&WIND_FLAGS.joined)&&raw.shirotaeProgress?.hp>0)raw={...raw,combatVitals:{...raw.combatVitals,hp:1}};
  if(raw?.equipment)raw={...raw,equipment:migrateLegacyEquipment(raw.equipment)};
  const value=validate(migrateBridgeVillageSave(raw,kind==='record'),true,garden);
  return value&&(kind!=='record'||canRecordAt(value.zone,value.interior?.id??null))?value:null;
 }catch{return null;}
}
function write(storage,kind,state,garden=false,slot=1){
 const key=saveKey(kind,slot);if(!key)return false;
 try{
  const value=validate({...state,version:SAVE_VERSION},false,garden);
  if(!value||(kind==='record'&&!canRecordAt(value.zone,value.interior?.id??null)))return false;
  const previous=storage.getItem(key);
  try{const raw=JSON.parse(previous);if(Number.isInteger(raw?.version)&&raw.version!==SAVE_VERSION)return false;}catch{}
  // Never erase the user's newest atlas save while restoring the adopted field.
  if(!storage.getItem(key+':atlas-before-restore')){const before=storage.getItem(key);try{const old=JSON.parse(before);if(old?.worldAtlas===1)storage.setItem(key+':atlas-before-restore',before);}catch{}}
  storage.setItem(key,JSON.stringify({...value,version:SAVE_VERSION,settlementLayout:3,...(value.zone==='east-port'?{eastPortCoastLayout:1}:{}),savedAt:Date.now()}));return true;
 }catch{return false;}
}
export const loadSuspend=(storage,garden=false,slot=1)=>read(storage,'suspend',garden,slot);
export const writeSuspend=(storage,state,garden=false,slot=1)=>write(storage,'suspend',state,garden,slot);
export const loadRecord=(storage,slot=1)=>read(storage,'record',false,slot);
export const writeRecord=(storage,state,slot=1)=>write(storage,'record',state,false,slot);
function describeSlot(storage,kind,slot,garden){
 const key=saveKey(kind,slot);
 let bytes;
 try{bytes=storage.getItem(key);}catch{return {status:'unavailable'};}
 if(bytes===null)return {status:'empty'};
 let raw;
 try{raw=JSON.parse(bytes);}catch{return {status:'invalid'};}
 if(Number.isInteger(raw?.version)&&raw.version!==SAVE_VERSION)return {status:'unsupported'};
 const state=read(storage,kind,garden,slot);
 return state?{status:'valid',state,...(Number.isSafeInteger(raw?.savedAt)&&raw.savedAt>0?{savedAt:raw.savedAt}:{})}:{status:'invalid'};
}
export function listSaveSlots(storage,garden=false){
 return SAVE_SLOTS.map(slot=>({slot,record:describeSlot(storage,'record',slot,false),suspend:describeSlot(storage,'suspend',slot,garden)}));
}
