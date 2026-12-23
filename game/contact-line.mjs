// A walking transition is a directed segment across the reachable entrance.
// Check the actual completed movement, not the input or distance to a point.
export function crossesLine(from,to,at,through,halfWidth){
 const n=Math.hypot(...through);
 if(!(n>0&&halfWidth>0))return false;
 const [u,v]=through.map(a=>a/n);
 const a=(from.x-at.x)*u+(from.z-at.z)*v,b=(to.x-at.x)*u+(to.z-at.z)*v;
 if(!(a<0&&b>=0&&b>a))return false;
 const t=-a/(b-a),x=from.x+(to.x-from.x)*t-at.x,z=from.z+(to.z-from.z)*t-at.z;
 return Math.abs(x*v-z*u)<=halfWidth+1e-8;
}
export const crossedRoute=(routes,from,to)=>routes.find(r=>crossesLine(from,to,r.line??r.at,r.through,r.halfWidth));
