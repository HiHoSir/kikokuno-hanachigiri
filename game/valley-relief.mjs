const clamp=(v)=>Math.min(1,Math.max(v,0));
const ease=(v)=>(v=clamp(v),v*v*(3-2*v));
export function valleyRise(x,z,channelX,channelWidth){
 const eastToe=Math.max(16.4,channelX+channelWidth+1.08)+.66*Math.sin(z*.134);
 const westToe=-17.2+.76*Math.sin(z*.205);
 const east=ease((x-eastToe)/8.2)*(10.2+2.0*Math.sin(.142*z+.52)+1.23*Math.sin(.29*z));
 const west=ease((westToe-x)/10.5)*(9.2+2.3*Math.cos(.123*z-.28)+1.04*Math.sin(.31*z));
 const head=ease((-z-14.6)/10.8)*(9.2+3.0*Math.sin(.125*(x+9))+.94*Math.sin(x*.48));
 const gorge=ease((Math.abs(x-channelX)-channelWidth-.48)/4.1);
 return Math.max(east,west,head*gorge)+.17*Math.min(east+west,head);
}
