// An opt-in replacement height field. Nothing in the authored route or
// obstacle registry moves: ground, walking height and light all share it.
export const ridgeTrial=()=>new URLSearchParams(globalThis.location?.search??'').get('route')==='ridge';
export const RIDGE_TRIAL=ridgeTrial();
export const RIDGE_ENTRY=Object.freeze([39.74,16.08]);
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
const mix=(a,b,t)=>a+(b-a)*t;
export function ridgeExtent(x,z){
 return smooth(Math.min((x-32.0)/1.10,(42.42-x)/1.12,(z-11.52)/.96,(17.40-z)/.98));
}
export function ridgeForm(x,z,old,road){
 const region=ridgeExtent(x,z);if(!region)return old;
 // A long mountain spur folds out of the parent ridge towards the village.
 // The walking side has a gradual shoulder and a much steeper bedrock face above it.
 const axis=34.73+.36*Math.sin((z-12.12)*.97)+.18*(14.7-z);
 const dx=(x-axis)/2.32,dz=(z-13.66)/2.82;
 const pinch=.035*Math.sin(z*5.4+x*1.6)+.020*Math.sin(z*9-x*4);
 const radius=Math.hypot(dx,dz)+pinch;
 const shelf=1-smooth((radius-.35)/.84);
 const northShoulder=1-smooth((radius-.45)/.41);
 const spur=.225*shelf+.595*northShoulder;
 // Past the shallow shoulder, the east side stays open; the old route
 // follows a gradual ramp around the fold rather than a painted line.
 const rise=smooth((16.95-z)/4.43);
 const lane=.295+.31*rise+.011*Math.sin(z*2.75+.3);
 const valley=.269+.225*rise+.040*Math.sin(z*1.62+x*.47);
 const eastern=.12*(1-smooth(Math.hypot((x-40.78)/1.9,(z-14.25)/2.0)));
 const track=smooth((.925-road)/.51)*smooth((x-36.20)/.64);
 return mix(old,mix(valley+eastern+spur,lane,track),region);
}
