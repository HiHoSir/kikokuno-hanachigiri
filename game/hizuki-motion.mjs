// C2 source rows are N, NE, E, SE, S, SW, W, NW. These are distinct renders, not flips.
const rows=[4,3,2,1,0,7,6,5],counts=[6,6,6,8,8,8,6,6];
export const C2_FILES={stand:'hizuki-stand.png',walk:'hizuki-walk.png',run:'c2-run.png'};
export function selectMotion(moving,running){return moving?(running?'run':'walk'):'stand';}
export function sampleMotion(mode,direction,phase,distance){
 const row=rows[direction],m=mode==='run'?{stride:2.8*.76,frames:8}:mode==='walk'?{stride:1.15*1.05,frames:counts[row]}:null;
 const p=m?(phase+distance/m.stride)%1:phase;
 return {file:C2_FILES[mode],phase:p,row,frame:m?Math.floor(p*m.frames):0};
}
