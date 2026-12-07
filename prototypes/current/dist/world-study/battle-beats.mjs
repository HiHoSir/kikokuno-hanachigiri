export const clamp01=n=>Math.max(0,Math.min(1,n));
export const smooth=n=>{const t=clamp01(n);return t*t*(3-2*t);};
export const STRIKE_HIT=410,STRIKE_END=1230;
export function entrance(t,reduced=false){
 if(reduced)return {cut:0,zoom:0,appear:smooth(t/190),land:0,ready:t>=220};
 const land=t-600;
 return {cut:280,zoom:smooth(t/280),appear:smooth((t-340)/250),land,ready:t>=1120};
}
export function strike(t,reduced=false){
 if(t<0||t>=STRIKE_END)return null;
 const impact=t-STRIKE_HIT;
 const pose=t<400?Math.min(6,Math.floor(t/54)):t<790?6:Math.max(0,6-Math.floor((t-790)/48));
 const charge=smooth((t-40)/270)*(1-smooth((t-380)/115));
 return {pose:reduced?0:pose,charge,arc:smooth((t-288)/150),trail:1-smooth((t-440)/310),impact,
  spring:reduced||impact<0?0:Math.exp(-impact/166)*Math.sin(impact/29),done:false};
}
