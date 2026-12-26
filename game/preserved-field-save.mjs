// Recovery for saves made during the December 25 replacement-field trial.
// The adopted original regional terrain remains the production field.
import {GATES,ATLAS_VISTA,ATLAS_CRACK,atlasWalkable,migrateWorldPosition} from './world-atlas-connections.mjs?v=bridgeVillageSeparate1';
import {DOCKS} from './world-expedition-model.mjs?v=worldAtlasMain1';
import {OVERLAND_START,VILLAGE_RETURN,isFarRegion,overlandWalkable,restoreOverlandPosition} from './overland.mjs?v=fieldFocus2';
import {FAR_WORLD_START} from './lake-voyage.mjs?v=contactLine1';
import {EARTH_WORLD_RETURN,CLAY_WORLD_RETURN,EARTH_WORLD_NORTH_RETURN,EARTH_WORLD_CRACK} from './earth-journey.mjs?v=inspectReach1';
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function restorePreservedField(record,backup=null){
 const crossed=record.lakeCrossed===true,resolved=record.earthResolved===true,p={x:record.x,z:record.z};
 if(record.zone!=='world'||record.worldAtlas!==1||!atlasWalkable(p.x,p.z,.16,resolved))return null;
 const valid=(a,far)=>overlandWalkable(a.x,a.z,.16,false,resolved)&&isFarRegion(a.x,a.z)===far&&(!far||crossed);
 const far=crossed&&p.x>=(DOCKS.lakeWest.x+DOCKS.lakeEast.x)/2;
 // If it is still the exact migrated old save position, preserve the original
 // point instead of re-estimating it; retain progress from the newer record.
 if(backup?.version===1&&backup.zone==='world'&&backup.worldAtlas!==1&&Number.isFinite(backup.x)&&Number.isFinite(backup.z)&&valid(backup,far)){
  const q=migrateWorldPosition(backup,backup.lakeCrossed===true,backup.earthResolved===true);
  if(dist(p,q)<.05)return {x:backup.x,z:backup.z};
 }
 const choices=far?[
  [GATES['far-bank'].back,FAR_WORLD_START],[GATES['earth-enter'].back,EARTH_WORLD_RETURN],[GATES['clay-enter'].back,CLAY_WORLD_RETURN],[ATLAS_CRACK,EARTH_WORLD_CRACK],
  ...(resolved?[[GATES['earth-north-enter'].back,EARTH_WORLD_NORTH_RETURN],[GATES['earth-next'].back,{x:59.95,z:-10}]]:[])
 ]:[[GATES['overland-return'].back,OVERLAND_START],[GATES['village-enter'].back,VILLAGE_RETURN],[ATLAS_VISTA,{x:-8.62,z:3.12}]];
 choices.sort((a,b)=>dist(p,a[0])-dist(p,b[0]));
 for(const [,old] of choices){
  const safe=restoreOverlandPosition(old.x,old.z,crossed,resolved);
  if(safe&&valid(safe,far))return safe;
 }
 return null;
}

