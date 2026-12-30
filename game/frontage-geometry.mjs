import {localExplorationPose} from './walking-camera.mjs?v=lakeInteriorFix1';
// Shared physical entrance reservation. Use the actual authored south-facing
// door and contact line, not a visually approximated building center.
export const FRONTAGE_HALF_WIDTH=.72,FRONTAGE_DEPTH=2.25;
export function frontageClearance(plots,x,z,margin=0){
 return !plots.some(({door})=>door&&Math.abs(x-door.x)<FRONTAGE_HALF_WIDTH+margin&&z>=door.front-.05-margin&&z<door.front+FRONTAGE_DEPTH+margin);
}
// The public sign sits on the visible facade, just below the actual roof's
// eave and forward of the longest roof projection (inn hips extend farther).
// This applies to the existing transverse house roof in every local village.
export function settlementShopFrontage(plot,y,kind=plot.kind??plot.id){
 const roofDepth=kind==='inn'?.49:.43;
 return {kind,x:plot.x-plot.w*.12,eaves:y+plot.h-.66,wallFront:plot.z+plot.d*.5,mount:roofDepth+.11,underEave:true};
}

// Precompute the narrow scenery corridor behind a person approaching a
// doorway. Decorative plants have no collision to remove; a low fern must
// not fill the entire foreground at the existing close exploration angle.
export function frontagePlantClearance(plots,height){
 const segments=[];
 for(const {door} of plots)for(const d of [.6,1.5,2.2])for(const aspect of [.46,2.17]){
  const a={x:door.x,z:door.z+d},[x,,z]=localExplorationPose(a,height,aspect).eye;
  segments.push({a,x,z,dx:x-a.x,dz:z-a.z});
 }
 return (x,z)=>segments.every(({a,dx,dz})=>{
  const t=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz)));
  return Math.hypot(x-a.x-t*dx,z-a.z-t*dz)>.72;
 });
}
