import {RIDGE,LOCAL_START} from './lakeside.mjs?v=lakeFade1';
import {initialYaw} from './view.mjs';

const mix=(a,b,t)=>a+(b-a)*t;
function smooth(lo,hi,v){
 const t=Math.max(0,Math.min(1,(v-lo)/(hi-lo)));
 return t*t*(3-2*t);
}
export function lakesidePose(hero, height, aspect, fov) {
 const ground=height(hero.x,hero.z),fx=Math.sin(initialYaw),fz=-Math.cos(initialYaw);
 const ridge=Math.max(0,1-Math.hypot(hero.x-RIDGE.x,hero.z-RIDGE.z)/6.3);
 const followDistance=(aspect<.75?5.24:4.62)+ridge*.94;
 // Keep the ridge/creek walk close. Open up toward the hamlet, without rotating the movement axes.
 const village=smooth(20.5,26.4,-hero.z);
 const narrow=Math.max(0,Math.min(1,(1-aspect)/.54));
 const d=mix(followDistance,mix(7.7,11.7,narrow),village);
 const shift=mix(-.53,-1.56,narrow);
 const x=hero.x-fx*d+mix(.95,-fz*shift,village),z=hero.z-fz*d+mix(.31,fx*shift,village);
 // Open the arrival shot just enough to read the bridge and the village beyond.
 const entranceLift=2.22*(1-smooth(.9,3.8,Math.hypot(hero.x-LOCAL_START.x,hero.z-LOCAL_START.z)));
 const y=Math.max(ground+mix(2.60+ridge*.54,mix(4.65,7.4,narrow),village)+entranceLift,height(x,z)+.92);
 const reach=mix(9.5,12,village),drop=mix(1.58+ridge*.13,mix(4.35,4.65,narrow),village)+entranceLift*reach/d*.86;
 return {eye:[x,y,z],focus:[x+fx*reach,y-drop,z+fz*reach],fov:mix(fov,mix(52,81,narrow),village)};
}

// Keep the same shoulder-height family as the valley: one bearing, a little
// room to see the bridge at arrival and more distance (not a higher angle)
// for the occupied lane. Portrait centering is applied by the shared lens.
export function lakesideSceneryPose(hero,height,aspect,fov){
 const ground=height(hero.x,hero.z),fx=Math.sin(initialYaw),fz=-Math.cos(initialYaw);
 const narrow=1-smooth(.46,1.00,aspect);
 const village=smooth(19.2,26.4,-hero.z);
 const entrance=1-smooth(.60,5.1,Math.hypot(hero.x-LOCAL_START.x,hero.z-LOCAL_START.z));
 const ridge=Math.max(0,1-Math.hypot(hero.x-RIDGE.x,hero.z-RIDGE.z)/6.3);
 const d=mix(5.25+1.15*narrow+ridge*.52,7.9+1.95*narrow,village)+entrance*.66;
 const turnOfShore=smooth(29.8,33.2,-hero.z);
 const slide=mix(.70+entrance*.08,-.67-1.2*narrow,village)+turnOfShore*(1.44+1.14*narrow);
 const x=hero.x-fx*d-fz*slide,z=hero.z-fz*d+fx*slide;
 const raise=mix(2.55+ridge*.43+.31*narrow,3.24+.77*narrow,village)+1.07*entrance;
 const y=Math.max(ground+raise,height(x,z)+.96);
 const reach=10.5;
 const drop=reach*(.183+.043*entrance+village*.047);
 return {eye:[x,y,z],focus:[x+fx*reach,y-drop,z+fz*reach],fov:mix(fov,mix(53,68,narrow),village)};
}
