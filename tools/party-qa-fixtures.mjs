// Isolated QA fixtures; never import into the live game.
import {WIND_START,VILLAGE_GATES} from '../game/wind-field-model.mjs';
import {spawn} from '../game/world.mjs';
import {FIELD_SPAWN} from '../game/northeast-field.mjs';
import {LOCAL_START,OVERLAND_START} from '../game/overland.mjs';
import {EARTH_START,CLAY_START,EAST_START} from '../game/earth-journey.mjs';
import {ISLAND_START} from '../game/hanagasumino-return.mjs';
import {SHRINE_START} from '../game/tenyo-sanctum.mjs';
import {EAST_PORT_GATE} from '../game/east-port-layout.mjs';
import {heroGrowth} from '../game/hero-growth.mjs';
import {createShirotaeProgress} from '../game/shirotae-growth.mjs';
export const locations=[['valley',spawn],['field',FIELD_SPAWN],['world',OVERLAND_START],['lake',LOCAL_START],['island',ISLAND_START],['tenyo',SHRINE_START],['earth',EARTH_START],['clay',CLAY_START],['earthland',EAST_START],['windfield',WIND_START],['bridge-village',VILLAGE_GATES.southInside],['east-port',EAST_PORT_GATE.inside]];
export const checkpoint=(zone,p,n)=>({zone,x:p.x,z:p.z,face:[0,-1],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:true,mizuchiSeen:true,mizuchiResolved:true,lakeCrossed:true,earthSeen:true,earthResolved:true,earthBell:true,earthBriefed:true,handled:['mizuchi-boss','earth-guardian'],heart:150,money:91,combatVitals:{hp:heroGrowth(150).hp-2,mp:10,items:0},...(n===2?{windFlags:3,shirotaeProgress:{...createShirotaeProgress(),hp:12,mp:7}}:{})});

