import {ground,depth} from '../inn-study/space.mjs';
import {face,line,label} from '../tea-study/props.mjs';
export {shadow} from '../tea-study/art.mjs';
export const pickFloor=(x,y)=>ground(x,y);
export const curtain={key:depth(207,264),draw(c){
  for(let i=0;i<4;i++){
   const x=159+24.8*i,b=93-29+i%2*.8;
   face(c,[[x,261,93],[x+24.1,261,93],[x+24.1,262.5,b+1],[x+11.8,264,b-1],[x,262,b+1]],i%2?'#4e5265':'#424d63');
   for(const m of [2.2,5.4])line(c,[[x+1,262.4,b+m],[x+12,264.2,b+m-1.3],[x+23,262.8,b+m]],'#a19da2be',.58);
  }
  label(c,183,265,78,'鉄',10,'#e0cda4');label(c,233,265,78,'灯',10,'#e0cda4');
 }};
