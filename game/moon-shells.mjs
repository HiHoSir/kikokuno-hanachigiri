import {INNER_ISLET,FUUJIN_HERMITAGE,FOREST_TIDE_COVE} from './inner-detours.mjs?v=coastShoulder1';
import {WEST_REGION_OFFSET} from './earth-journey.mjs?v=earthCompact1';
// Collectibles use stable exploration IDs, not consumable inventory or equipment.
// Never recycle these identities when adding further reachable beaches.
export const MOON_SHELLS=Object.freeze(Object.fromEntries([
 ['moon-shell-west-cape',{zone:'world',x:-11,z:9.5}],
 ['moon-shell-west-bank',{zone:'world',x:63,z:0}],
 ['moon-shell-northwest',{zone:'world',x:84.5,z:-42.5}],
 // Returning to familiar shores: these are recognizable after the first find.
 ['moon-shell-foothill-west',{zone:'field',x:-14.25,z:10.5,afterDiscovery:true}],
 ['moon-shell-foothill-overlook',{zone:'field',x:1.5,z:12,afterDiscovery:true}],
 ['moon-shell-home-cove-east',{zone:'island',x:13.5,z:10.35,afterDiscovery:true}],
 ['moon-shell-west-inlet',{zone:'world',x:-22.5,z:6,afterDiscovery:true}],
 ['moon-shell-earth-shore',{zone:'world',x:59.25,z:3.75,afterDiscovery:true}],
 ['moon-shell-wind-north-inlet',{zone:'world',x:84.75,z:-48,afterDiscovery:true}],
 ['moon-shell-wind-south-inlet',{zone:'world',x:105,z:-24,afterDiscovery:true}],
 ['moon-shell-east-port-cove',{zone:'world',x:149.25,z:-115.5,afterDiscovery:true}],
 ['moon-shell-forest-shore',{zone:'world',x:180,z:-124.5,afterDiscovery:true}],
 ['moon-shell-inner-islet',{zone:'world',x:INNER_ISLET.shell.x-WEST_REGION_OFFSET.x,z:INNER_ISLET.shell.z-WEST_REGION_OFFSET.z,afterDiscovery:true}],
 ['moon-shell-forest-tide-cove',{zone:'world',x:FOREST_TIDE_COVE.shell.x-WEST_REGION_OFFSET.x,z:FOREST_TIDE_COVE.shell.z-WEST_REGION_OFFSET.z,afterDiscovery:true}],
 ['moon-shell-forest-inlet',{zone:'world',x:177.75,z:-129,afterDiscovery:true}],
 ['moon-shell-hermit-cove',{zone:'world',x:FUUJIN_HERMITAGE.shell.x-WEST_REGION_OFFSET.x,z:FUUJIN_HERMITAGE.shell.z-WEST_REGION_OFFSET.z,afterDiscovery:true}]
].map(([id,p])=>[id,Object.freeze({...p,kind:'collectible',item:'moonShell'})])));
export const MOON_SHELL_GOAL=88;
export const MOON_SHELL_NAME='月白の貝殻';
export function moonShellCount(handled=[]){return Object.keys(MOON_SHELLS).filter(id=>handled.includes(id)).length;}
export function shellDiscoverable(id,handled=[]){const p=MOON_SHELLS[id];return Boolean(p&&(!p.afterDiscovery||moonShellCount(handled)>0));}
export function moonShellReunionAvailable(handled,shirotaeJoined){return Boolean(shirotaeJoined&&moonShellCount(handled)>0);}

// Item ownership lives in handled, like the other permanent story instruments.
// It cannot be consumed, sold, transferred, or placed in battle inventory.
export const TIDE_BELL_ID='kyubi-shell-reward-bell';
export const TIDE_BELL_NAME='潮音の鈴';
export const TIDE_BELL_DESCRIPTION='近くに未発見の月白の貝殻があると、かすかに鳴る。何度でも使える。';
export const TIDE_BELL_RANGE=18;
export function tideBellSignal(handled=[],zone,point){
 if(!handled.includes(TIDE_BELL_ID)||!Number.isFinite(point?.x)||!Number.isFinite(point?.z))return false;
 return Object.entries(MOON_SHELLS).some(([id,p])=>!handled.includes(id)&&shellDiscoverable(id,handled)&&p.zone===zone&&Math.hypot(p.x-point.x,p.z-point.z)<=TIDE_BELL_RANGE);
}
