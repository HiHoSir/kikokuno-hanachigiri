import {desiredGaze,updateGaze,gazeFrame} from '../inn-study/nakai-gaze.mjs';
import {gazeFromCounter,greetingRow} from '../inn-study/counter-facing.mjs';

// The room plans use the original studies' coordinates (z is the former y).
export function staffMotion(atlas,spot,approachBow){
 const origin={x:spot.x,y:spot.z},neutral=atlas.gaze.angles.indexOf(0);
 const duration=atlas.greeting.at(-1).until;
 const frameId=key=>typeof key==='string'?atlas.frames[key]:key;
 let started,row,angle,look,atCounter,lastApproach;
 const reset=()=>{started=-Infinity;row=0;angle=0;look=neutral;atCounter=false;lastApproach=-Infinity;};
 reset();
 function greet(guest,now){
  if(now-started<duration)return;
  row=greetingRow(atlas,origin,{x:guest.x,y:guest.z});
  started=now;
 }
 return {
  reset,greet,
  update(guest,now,dt,serviceReady){
   if(approachBow&&serviceReady&&!atCounter&&now-lastApproach>3){
    greet(guest,now);lastApproach=now;
   }
   atCounter=serviceReady;
   const elapsed=now-started,bow=elapsed>=0?atlas.greeting.find(step=>elapsed<step.until):null;
   const dx=guest.x-origin.x,dz=guest.z-origin.y;
   const want=bow?0:desiredGaze(dx,dz,gazeFromCounter(atlas,dx,dz));
   angle=updateGaze(angle,want,dt);look=gazeFrame(atlas.gaze,angle,look);
   return {row:bow?row:0,col:frameId(bow?.frame??atlas.gaze.frames[look]),bowing:!!bow};
  },
 };
}
