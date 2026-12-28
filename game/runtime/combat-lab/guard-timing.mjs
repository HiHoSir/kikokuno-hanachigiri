export const guardFrames=[1,4,7,10,12,21,28,31,34,37,42,46,50,53,55];
export const guardTile={width:300,height:340,columns:5};
export const guardLength=1800, guardHitAt=1000, guardDamage=4;
export function guardFrameAt(progress){
 const f=1+Math.max(0,Math.min(1,progress))*54;
 let i=0;
 while(i<guardFrames.length-1&&f>=(guardFrames[i]+guardFrames[i+1])/2)i++;
 return i;
}
