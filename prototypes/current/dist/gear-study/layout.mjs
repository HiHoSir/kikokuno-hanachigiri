import {walkable} from '../shop-common/walk.mjs';
export const room=[24,23,368,241], entry=[157,264,103,42];
export const spawn={x:207,y:283,dir:0}, clerk={x:216,y:83}, service={x:211,y:132};
export const armorBay=[37,35,119,39], swordBay=[270,34,110,25], counter=[161,95,104,21], fitting=[305,158,62,31], chest=[47,176,45,28], lamp=[275,215,12,12];
export const posts=[[151,257,8,12],[258,257,8,12]];
export const exhibits={armor:[102,96],sword:[324,82],fitting:[331,203]};
export const blocks=[armorBay,swordBay,counter,fitting,chest,lamp,...posts,
 [clerk.x-10,clerk.y-8,20,16],[24,23,7,241],[385,23,7,241],[24,23,368,9],[24,256,128,8],[266,256,126,8]];
export const {clear,trace,move,path}=walkable([room,entry],blocks);
export const elevation=()=>0;
export const nearService=(x,y)=>x>=172&&x<=253&&y>=124&&y<=150;
