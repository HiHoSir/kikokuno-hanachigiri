// Source: hizuki-sprites-with-expressions(1).zip; original pixels, top six atlas rows.
export const cell=Object.freeze({w:32,h:64,ax:16,ay:56});
export const walkSpeed=1.15;
export const walkStep=.56/8;
// Compass directions in route.mjs start at screen-down and turn toward right.
const rows=[[0],[0,2],[2],[1,2],[1],[1,3],[3],[0,3]];
export function facingFor(dir,prev){
 const choices=rows[dir];
 return choices.includes(prev)?prev:choices.at(-1);
}
const walkRows=[3,2,4,5];
// The source includes a separate standing pose for each direction.
const idle=Object.freeze([{row:1,col:0},{row:1,col:4},{row:0,col:4},{row:0,col:0}].map(Object.freeze));
export function poseFor(row,moving,distance){
 return moving?{row:walkRows[row],col:Math.floor(distance/walkStep)%8}:idle[row];
}
