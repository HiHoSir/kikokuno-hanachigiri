// Invisible floating analogue input. The touch origin follows the player's finger,
// not a fixed HUD location; existing walking/running and camera transforms are reused.
import {readStick,NEUTRAL_STICK} from './stick-input.mjs?v=valley37';

const DEAD_PIXELS=7, RADIUS=36;
export function bindPortraitSwipe(canvas,{portrait,canStart,onInput}){
 let active=null,cancelled=null;
 const consumedEnds=new WeakSet();
 const emitNeutral=()=>onInput(NEUTRAL_STICK);
 function reset(){
  if(active){cancelled=active.id;active=null;emitNeutral();}
 }
 canvas.addEventListener('pointerdown',e=>{
  if(e.isPrimary===false||e.button!==0||active)return;
  if(cancelled===e.pointerId)cancelled=null;
  if(!portrait()||!canStart())return;
  active={id:e.pointerId,x:e.clientX,y:e.clientY,drag:false,fast:false};
  try{canvas.setPointerCapture(e.pointerId);}catch{/* Safari may already have released a cancelled contact. */}
 });
 canvas.addEventListener('pointermove',e=>{
  if(!active||active.id!==e.pointerId)return;
  if(!portrait()||!canStart()){reset();return;}
  const dx=e.clientX-active.x,dz=e.clientY-active.y;
  if(!active.drag&&Math.hypot(dx,dz)<DEAD_PIXELS)return;
  active.drag=true;
  const value=readStick(dx,dz,RADIUS,active.fast);
  active.fast=value.fast;onInput(value);
 });
 canvas.addEventListener('pointerup',e=>{
  if(e.isPrimary===false||cancelled===e.pointerId||active&&active.id!==e.pointerId){
   consumedEnds.add(e);
   if(cancelled===e.pointerId)cancelled=null;
   return;
  }
  if(!active||active.id!==e.pointerId)return;
  const p=active;active=null;
  if(p.drag||Math.hypot(e.clientX-p.x,e.clientY-p.y)>=DEAD_PIXELS||!portrait()||!canStart())consumedEnds.add(e);
  emitNeutral();
 });
 for(const type of ['pointercancel','lostpointercapture'])canvas.addEventListener(type,e=>{if(active?.id===e.pointerId)reset();});
 return {reset,consumed:e=>consumedEnds.has(e)};
}
