const smooth=a=>{a=Math.max(0,Math.min(1,a));return a*a*(3-2*a);};
// Base the seam on the same river distance and center-foot eligibility as
// the movement model. These weights grade only the existing ground mesh.
export function routeCue(frame,x,z,river,road,walkable,onBridge){
 const local=smooth((3.35-Math.hypot((x-33.47)*.72,z-24.26))/1.2);
 if(!local)return {trail:0,cut:0,lip:0,stone:0};
 const {t,lateral:v}=frame.locate(x,z);
 const deck=t>=-.035&&t<=1.035&&Math.abs(v)<frame.half+.051;
 const end=t<.5?-t:t-1;
 const trail=walkable&&!deck&&river>.24
   ?local*smooth((.78-end)/.32)*smooth((.49-road)/.26):0;
 const margin=!onBridge&&!deck?1:0;
 const cut=!walkable&&margin?local*smooth((river+.025)/.065):0;
 const lip=walkable&&margin?local*smooth((river-.15)/.031)*smooth((.265-river)/.068):0;
 // Flush wear marks, not raised steps or new barriers.
 const notch=.5+.5*Math.sin(end*60+Math.sin(v*24)*.45);
 const stone=trail*smooth((.27-end)/.14)*smooth((notch-.62)/.31);
 return {trail,cut,lip,stone};
}
