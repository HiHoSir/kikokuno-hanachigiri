// Collectibles use stable exploration IDs, not consumable inventory or equipment.
// Never recycle these identities when adding further reachable beaches.
export const MOON_SHELLS=Object.freeze(Object.fromEntries([
 ['moon-shell-west-cape',{zone:'world',x:-11,z:9.5}],
 ['moon-shell-west-bank',{zone:'world',x:63,z:0}],
 ['moon-shell-northwest',{zone:'world',x:84.5,z:-42.5}]
].map(([id,p])=>[id,Object.freeze({...p,kind:'collectible',item:'moonShell'})])));
export const MOON_SHELL_NAME='月白の貝殻';
export function moonShellCount(handled=[]){return Object.keys(MOON_SHELLS).filter(id=>handled.includes(id)).length;}
export function moonShellReunionAvailable(handled,shirotaeJoined){return Boolean(shirotaeJoined&&moonShellCount(handled)>0);}
