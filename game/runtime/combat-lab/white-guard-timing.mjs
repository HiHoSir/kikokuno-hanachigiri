export const whiteGuardTile={w:312,h:324,c:6,sole:295,palm:[86,125]};
export const whiteGuardFrames=[1,7,11,15,17,19,21,23,25,27,31,33,35,36,37,39,43,47,49,53,57,61,65,68];
export const whiteGuardLength=1000*(68-1)/30;
export const whiteGuardHitAt=1000*(35-1)/30;
export const whiteGuardDamage=4;
export function whiteGuardFrameAt(ms,reduced=false){
 const f=reduced?(ms<200||ms>whiteGuardLength-170?1:31):1+.03*Math.max(0,ms);
 let i=0;
 while(i<whiteGuardFrames.length-1&&f>=(whiteGuardFrames[i]+whiteGuardFrames[i+1])/2)i++;
 return i;
}
