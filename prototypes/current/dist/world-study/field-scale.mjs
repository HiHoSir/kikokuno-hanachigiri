// 花霞野 units from the original island's placed models:
// trees .070–.138 height, houses .33–.47 model factor; hills & trees
// remain independently sized. Camera and avatar never use this file.
export const treeHeight=n=>n*.53;
// Match roof footprints and ridge height by use, not by applying one
// shrink factor to every building. These bounds use the first island's
// .33 rest hut, .34 landing and .47 village landmark as reference points.
const houseProfiles={
 hut:[.350,.410,.380], ferry:[.390,.466,.430], store:[.445,.494,.470],
 thatch:[.450,.502,.474], farmhouse:[.448,.498,.471], watch:[.356,.410,.383],
};
export function houseScale(n,style='hut'){
 const [lo,hi,base]=houseProfiles[style]??houseProfiles.hut;
 return Math.min(hi,Math.max(lo,base+(n-.88)*.18));
}
// Half widths in atlas coordinates. Around .46–.55 makes a 1-cell
// village approach at this map scale; backcountry stays a worn strip
// through grass, not a continuous pale line from coast to mountains.
export const roadProfiles=Object.freeze({
 approach:Object.freeze({half:.54,edge:.155,ink:.88}),
 field:Object.freeze({half:.45,edge:.17,ink:.47}),
 pass:Object.freeze({half:.29,edge:.12,ink:.66}),
});
export const rockScale=.60;
export const cargoScale=.73;
export const harborScale=.59;
export const biotaScale=(kind,n)=>n*(kind==='tree'?.53:kind==='sculpture'?.60:
 ['crate','barrel','load','wood','post'].includes(kind)?.73:kind==='thicket'?.77:.85);
