import {forestLocalRoutes} from './forest-dungeon-layout.mjs?v=forestDungeon1';
import {woodworkVillageRoutes} from './woodwork-village-layout.mjs?v=woodworkVillage1';
import {windTravelOptions,bridgeVillageRoutes,eastPortRoutes} from './wind-field-model.mjs?v=forestDungeon1';
import {crossedRoute} from './contact-line.mjs?v=contactLine1';
import {earthTravelOptions} from './earth-journey.mjs?v=woodworkVillage1';
import {farTravelOptions} from './lake-voyage.mjs?v=partyPolish1';
import {travelOptions} from './overland.mjs?v=woodworkVillage1';
import {trailTravelOptions} from './northeast-field.mjs?v=lakeInteriorFix1';

// Normal map connections and their story locks use one crossing contract.
export function walkingRoutes(zone,{lakeCrossed=false,earthResolved=false,front=true,windStoryFlags=0,windFlags=0}={}){
 return [...earthTravelOptions(zone,lakeCrossed,earthResolved),...farTravelOptions(zone,lakeCrossed),...travelOptions(zone,front),...trailTravelOptions(zone),...windTravelOptions(zone,lakeCrossed,earthResolved),...bridgeVillageRoutes(zone,{lakeCrossed,earthResolved,windStoryFlags,windFlags}),...eastPortRoutes(zone,{lakeCrossed,earthResolved}),...woodworkVillageRoutes(zone,{lakeCrossed,earthResolved,windStoryFlags,windFlags}),...forestLocalRoutes(zone,{lakeCrossed,earthResolved,windStoryFlags,windFlags})];
}
export function walkingTransition(zone,from,to,progress){
 return crossedRoute(walkingRoutes(zone,progress),from,to);
}
