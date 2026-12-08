export const victoryFrames=[1,6,11,16,21,26,31,36,41,45,49,54,60,67];
export const victoryTile={width:300,height:340,columns:5};
export function victoryFrameAt(elapsed,reduced=false){
 if(reduced)return victoryFrames.length-1;
 const f=1+Math.max(0,elapsed)*.03;
 let i=0;while(i<victoryFrames.length-1&&f>=(victoryFrames[i]+victoryFrames[i+1])/2)i++;
 return i;
}
