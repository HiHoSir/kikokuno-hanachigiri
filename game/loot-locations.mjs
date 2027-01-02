import {INNER_ISLET,FOREST_TIDE_COVE} from './inner-detours.mjs?v=coastShoulder1';
import {FOREST_CACHES} from './forest-dungeon-layout.mjs?v=fieldAudit1';
import {MOON_SHELLS} from './moon-shells.mjs?v=fieldAudit1';
import {WIND_STOPS,WIND_NORTHWEST_TREASURE} from './wind-road-stops.mjs?v=villageLife1';
import {WEST_REGION_OFFSET} from './earth-journey.mjs?v=fieldAudit1';
const capeChest=WIND_STOPS[0].solids.find(q=>q.id==='wind-cape-chest');
// Stable identities: never recycle a collected id. The physical prop itself
// is the clue. Ordinary visible cave chests retain their existing interaction.
export const LOOT=Object.freeze({
 ...MOON_SHELLS,
 'inner-islet-tide-knot':{zone:'world',x:INNER_ISLET.charm.x-WEST_REGION_OFFSET.x,z:INNER_ISLET.charm.z-WEST_REGION_OFFSET.z,kind:'gear',gear:'tideKnotNetsuke',visible:true,reinspect:true},
 'forest-tide-cove-chest':{zone:'world',x:FOREST_TIDE_COVE.chest.x-WEST_REGION_OFFSET.x,z:FOREST_TIDE_COVE.chest.z-WEST_REGION_OFFSET.z,kind:'money',amount:180,visible:true,reinspect:true},
 ...Object.fromEntries(FOREST_CACHES.map(c=>[c.id,{zone:'forest-dungeon',x:c.x,z:c.z,visible:true,reinspect:true,...(c.site==='timber'?{kind:'money',amount:72}:c.site==='bank'?{kind:'item',item:'spiritWater',amount:2}:{kind:'item',item:'medicine',amount:1})}])),
 'wind-cape-chest':{zone:'world',x:capeChest.x-WEST_REGION_OFFSET.x,z:capeChest.z-WEST_REGION_OFFSET.z,kind:'item',item:'medicine',amount:1,visible:true,reinspect:true},
 'wind-northwest-shell':{zone:'world',x:WIND_NORTHWEST_TREASURE.x-WEST_REGION_OFFSET.x,z:WIND_NORTHWEST_TREASURE.z-WEST_REGION_OFFSET.z,kind:'gear',gear:'tideCharm'},
 'foothill-stone':{zone:'field',x:11.85,z:-2.22,kind:'gear',gear:'trailTabi',visible:true,markerHeight:1.05},
 // Objects already rendered in the foothills: the mossy arrival shoulder and
 // the distinct dry-bank creek stone. No new collision or terrain restrictions.
 'foothill-arrival-herbs':{zone:'field',x:-16,z:6.02,kind:'item',item:'herb',amount:2,visible:true,markerHeight:1.8},
 'foothill-brook-money':{zone:'field',x:-7.1,z:5.45,kind:'money',amount:24,visible:true,markerHeight:.96},
 'clay-money':{zone:'clay',kind:'money',amount:24},
 'clay-dumpling':{zone:'clay',kind:'item',item:'dumpling',amount:1},
 'clay-water':{zone:'clay',kind:'item',item:'spiritWater',amount:2},
 'clay-brace':{zone:'clay',kind:'gear',gear:'stoneBrace'},
 'fish-chest':{zone:'lake',room:'home',prop:'plainChest',title:'タンス',kind:'gear',gear:'cottonBrace'},
 'farm-jar':{zone:'lake',room:'cedar-home',prop:'storageJar',title:'壺',kind:'money',amount:12},
 'fish-net-money':{zone:'lake',room:'home',prop:'net',title:'漁網',kind:'money',amount:18},
 'farm-basket-dumplings':{zone:'lake',room:'cedar-home',prop:'basket',title:'籠',kind:'item',item:'dumpling',amount:2},
 'farm-chest':{zone:'lake',room:'cedar-home',prop:'chest',title:'タンス',kind:'item',item:'herb',amount:2},
 'weave-cabinet':{zone:'lake',room:'plaster-home',prop:'thread',title:'糸の棚',kind:'item',item:'guardCharm',amount:1},
 'fish-floatbox':{zone:'lake',room:'home',prop:'washTub',title:'洗い桶',kind:'description',text:'網や漁具を洗うための桶。'},
 'bridge-home-a-jar':{zone:'bridge-village',room:'bridge-home-a',template:'cedar-home',prop:'storageJar',title:'壺',kind:'money',amount:48},
 'bridge-home-a-chest':{zone:'bridge-village',room:'bridge-home-a',template:'cedar-home',prop:'chest',title:'タンス',kind:'gear',gear:'clothTabi'},
 'bridge-home-b-thread':{zone:'bridge-village',room:'bridge-home-b',template:'plaster-home',prop:'thread',title:'糸の棚',kind:'item',item:'medicine',amount:1},
 'east-port-home-a-jar':{zone:'east-port',room:'east-port-home-a',template:'cedar-home',prop:'storageJar',title:'壺',kind:'item',item:'spiritWater',amount:2},
 'east-port-home-d-chest':{zone:'east-port',room:'east-port-home-d',template:'cedar-home',prop:'chest',title:'タンス',kind:'money',amount:72},
 'east-port-home-e-chest':{zone:'east-port',room:'east-port-home-e',template:'home',prop:'plainChest',title:'タンス',kind:'gear',gear:'legWraps'},
 'earth-inn-shelf':{zone:'earth',room:'inn',prop:'shelf',title:'棚',kind:'description',text:'旅人が忘れた品を保管している。'}
});
export const LOOT_IDS=Object.freeze(Object.keys(LOOT));
