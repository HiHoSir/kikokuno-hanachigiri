// The original landmark/entrance coordinates are carried by map-data.mjs.
// These are optional remake changes, kept independently of the canonical extract.
const rearSetback={
 'teahouse-northeast':.86,
 'house-southwest-tile':1.20,
 'inn-southeast':1.06
};
export function houseForm(h){
 const [a,b,n,s]=h.box,cut=rearSetback[h.id]??0;
 return {box:[a,b,n+cut,s],rear:cut,backEave:cut?.075:.12,frontEave:h.type==='tea'?.18:.217};
}
// The low southern fence follows the old boundary without covering the approach.
export const southFence={y:22.23,post:.156,rails:[.058,.116]};
export const restBench={x:12.37,z:10.85,halfX:.36,halfZ:.14};
export function releasedYard(h,x,z){
 const [a,b,n,s]=h.box,{rear}=houseForm(h);
 return rear>0&&x>a+.14&&x<b-.14&&z>n&&z<n+rear-.115;
}
