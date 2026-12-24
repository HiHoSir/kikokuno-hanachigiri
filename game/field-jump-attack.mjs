import {archiveTiming} from './field-combat-plan.mjs?v=battleEvade1';
const unit=x=>Math.max(0,Math.min(1,x));
const arc=u=>4*u*(1-u);
export const jumpBattleTiming=Object.freeze({...archiveTiming,attack:Object.freeze({
 launch:240,impact:755,recoilDelay:116,land:760,returnAt:1060,returnLand:1440,length:1720,start:'緋月が跳び込む。'
})});
// The only scene transform is horizontal travel plus the two world-space arcs.
// All joint motion (including the contact feet) and the prop are one C2B1 shot.
export function jumpAttackPose(elapsed,gap,clearance=Infinity,reduced=false,maxApproach=3.08){
 const c=jumpBattleTiming.attack,t=Math.max(0,elapsed);
 const maxTravel=maxApproach>3.08?Math.min(maxApproach,Math.max(2.30,gap-1.15)):gap>3.70?Math.min(3.08,2.30+(gap-3.70)*.83):2.30;
 const travel=Math.min(clearance,maxTravel,Math.max(0,gap-1.22)*.93);
 const p=unit((t-c.launch)/(c.land-c.launch)),r=unit((t-c.returnAt)/(c.returnLand-c.returnAt));
 return {distance:travel*(p+.14*p*(1-p)-r),lift:(reduced?.30:1)*(.565*arc(p)+.213*arc(r)),poseSeconds:t/1000,stage:
  t<c.launch?'gather':t<c.land?(t<c.impact?'flight':'strike'):t<c.returnAt?'land':t<c.returnLand?'return':'ready'};
}
