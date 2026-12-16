const DEADZONE=.13, RUN_ENTER=.80, RUN_EXIT=.65;
const WALK_SPEED=1.15, RUN_SPEED=2.8;
export const NEUTRAL_STICK=Object.freeze({x:0,z:0,strength:0,fast:false});

export function readStick(dx,dz,radius,wasFast=false){
 const distance=Math.hypot(dx,dz);
 if(!(radius>0)||!(distance>0))return NEUTRAL_STICK;
 const strength=Math.min(1,distance/radius),reach=strength/distance;
 return {x:dx*reach,z:dz*reach,strength,fast:strength>=(wasFast?RUN_EXIT:RUN_ENTER)};
}
export function movementIntent(stick,keys){
 const side=Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'));
 const forward=Number(keys.has('s')||keys.has('arrowdown'))-Number(keys.has('w')||keys.has('arrowup'));
 const length=Math.hypot(side,forward);
 if(length){
  const fast=keys.has('shift');
  return {x:side/length,z:forward/length,fast,speed:fast?RUN_SPEED:WALK_SPEED};
 }
 if(stick.strength<=DEADZONE)return null;
 return {x:stick.x/stick.strength,z:stick.z/stick.strength,fast:stick.fast,speed:stick.fast?RUN_SPEED:WALK_SPEED};
}
