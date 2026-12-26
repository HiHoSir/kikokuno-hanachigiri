import {windTravelOptions,bridgeVillageRoutes} from './wind-field-model.mjs?v=bridgeVillageSeparate1';
import {crossedRoute} from './contact-line.mjs?v=contactLine1';
import {earthTravelOptions} from './earth-journey.mjs?v=seamlessWorld1';
import {farTravelOptions} from './lake-voyage.mjs?v=contactLine1';
import {travelOptions} from './overland.mjs?v=inspectReach1';
import {trailTravelOptions} from './northeast-field.mjs?v=inspectReach1';

// Normal map connections and their story locks use one crossing contract.
export function walkingRoutes(zone,{lakeCrossed=false,earthResolved=false,front=true,windStoryFlags=0,windFlags=0}={}){
 return [...earthTravelOptions(zone,lakeCrossed,earthResolved),...farTravelOptions(zone,lakeCrossed),...travelOptions(zone,front),...trailTravelOptions(zone),...windTravelOptions(zone,lakeCrossed,earthResolved),...bridgeVillageRoutes(zone,{lakeCrossed,earthResolved,windStoryFlags,windFlags})];
}
export function walkingTransition(zone,from,to,progress){
 return crossedRoute(walkingRoutes(zone,progress),from,to);
}
