export const slashFps=30;
export const slashFrames=Object.freeze([1,7,13,17,20,23,26,29,31,33,35,37,40,45,50,55,61,67]);
export const slashLength=1000*(slashFrames.at(-1)-1)/slashFps;
export const slashHitAt=Math.round(1000*(32-1)/slashFps);
export const slashTile={width:300,height:340,columns:6};
export function slashFrameAt(p){
 const authored=1+(slashFrames.at(-1)-1)*Math.min(1,Math.max(0,p));
 let idx=0;
 while(idx<slashFrames.length-1 && authored>=(slashFrames[idx]+slashFrames[idx+1])/2)idx++;
 return idx;
}
