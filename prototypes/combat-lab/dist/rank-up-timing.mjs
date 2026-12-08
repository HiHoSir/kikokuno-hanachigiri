export const rankUpFrames=[1, 4, 7, 10, 12, 14, 15, 17, 19, 21, 22, 23, 25, 27, 29, 30, 32, 34, 36, 38, 40, 42, 44, 46, 49, 52, 56, 61, 67, 72];
export const rankUpTile={w:300,h:376,c:6,sole:326};
export const rankUpAfter=2200;
export const rankUpLength=(rankUpFrames.at(-1)-1)*1000/30;
export function rankUpFrameAt(elapsed,reduced=false){
 if(reduced)return rankUpFrames.length-1;
 const f=1+Math.max(0,elapsed)*.03;
 let i=0;while(i<rankUpFrames.length-1&&f>=(rankUpFrames[i]+rankUpFrames[i+1])/2)i++;
 return i;
}
export function rankHopAt(elapsed){
 const f=1+elapsed*.03;
 const arc=(start,end)=>{const t=Math.max(0,Math.min(1,(f-start)/(end-start)));return (4*t*(1-t))**1.22;};
 return arc(14,30)+.72*arc(34,46);
}
