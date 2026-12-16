import {RIDGE} from './lakeside.mjs?v=valley26';
import {LOCAL_START} from './overland.mjs?v=valley26';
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
 // Look over the entrance beam until the player has walked clear of it.
 const entranceLift=2.22*(1-smooth(.9,3.8,Math.hypot(hero.x-LOCAL_START.x,hero.z-LOCAL_START.z)));
 const y=Math.max(ground+mix(2.60+ridge*.54,mix(4.65,7.4,narrow),village)+entranceLift,height(x,z)+.92);
 const reach=mix(9.5,12,village),drop=mix(1.58+ridge*.13,mix(4.35,4.65,narrow),village)+entranceLift*reach/d*.86;
 return {eye:[x,y,z],focus:[x+fx*reach,y-drop,z+fz*reach],fov:mix(fov,mix(52,70,narrow),village)};
}
