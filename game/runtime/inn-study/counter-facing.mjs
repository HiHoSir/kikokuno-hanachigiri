import {xy,depth} from './space.mjs';
// The sprites look down the camera axis at yaw 0; a counter guest lies on
// the room's floor axis, which is rotated. Use that floor bearing, not atan2(dx,dy).
const toDeg=180/Math.PI;
export function guestBearing(actor,guest){
 const dx=guest.x-actor.x,dy=guest.y-actor.y;
 return Math.atan2(xy(dx,dy)[0],depth(dx,dy))*toDeg;
}
export function greetingRow(atlas,actor,guest){
 if(!atlas?.facing)return 0;
 const theta=guestBearing(actor,guest);
 let best=atlas.facing.poses[0];
 for(const pose of atlas.facing.poses)if(Math.abs(pose.angle-theta)<Math.abs(best.angle-theta))best=pose;
 return best.row;
}
export function gazeFromCounter(atlas,dx,dy){
 const bearing=atlas?.facing?.defaultAngle??0;
 return (xy(dx,dy)[0]-Math.max(0,depth(dx,dy))*Math.tan(bearing/toDeg));
}
export function turnHeroToward(actor,guest){
 const [x,y]=xy(guest.x-actor.x,guest.y-actor.y);
 return (8+Math.round(Math.atan2(x,-y)/(Math.PI/4)))%8;
}
