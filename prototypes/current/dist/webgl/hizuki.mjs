// Shared render atlas baked from the approved C2 model. Each row is native to
// its own direction: mirroring would move the long sleeve and layered hem.
export const cell=Object.freeze({w:96,h:144,ax:48,ay:132,columns:9,rows:8,scale:.445});
export const hizukiAtlas=new URL('./assets/hizuki-c2-field.png',import.meta.url).href;
export const walkSpeed=1.15;
const stride=walkSpeed*1.05;
const counts=[6,6,6,8,8,8,6,6]; // N, NE, E, SE, S, SW, W, NW
export const walkStep=stride/8;
export function facingFor(dir,prev=0){return Number.isInteger(dir)&&dir>=0&&dir<8?dir:prev;}
export function poseFor(dir,moving,distance=0){
 const row=[4,3,2,1,0,7,6,5][facingFor(dir)]; // S, SE, E, NE, N, NW, W, SW
 const phase=((distance%stride)+stride)%stride/stride;
 return {row,col:moving?1+Math.floor(phase*counts[row]):0};
}
export const atlasWidth=cell.w*cell.columns,atlasHeight=cell.h*cell.rows;
