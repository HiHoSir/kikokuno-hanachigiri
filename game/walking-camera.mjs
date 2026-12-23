// Keep the nominal exploration anchor centered on narrow displays regardless
// of input, facing, or speed. Use the authored rig rather than the smoothed eye
// so the existing camera lag is not canceled on every step.
export function portraitCenterShift(camera,pose,hero,anchorY,active){
 if(!active||camera.aspect>=.98)return 0;
 const [ex,ey,ez]=pose.eye,[tx,ty,tz]=pose.focus;
 const fx=tx-ex,fy=ty-ey,fz=tz-ez;
 const horizontal=Math.hypot(fx,fz),length=Math.hypot(horizontal,fy);
 if(horizontal<.01)return 0;
 const dx=hero.x-ex,dy=anchorY-ey,dz=hero.z-ez;
 const depth=(dx*fx+dy*fy+dz*fz)/length;
 if(depth<=.1)return 0;
 const screenX=(dz*fx-dx*fz)/horizontal/depth*camera.projectionMatrix.elements[0];
 const t=Math.max(0,Math.min(1,(camera.aspect-.70)/.28));
 return Math.max(-1.30,Math.min(1.30,-screenX))*(1-t*t*(3-2*t));
}

// Screen shift is NDC: positive sends the subject to the screen's right.
// Three's film offset has the opposite sign in the final perspective divide.
export function applyWalkingLens(camera,shift){
 const film=-shift*camera.getFilmWidth()/camera.projectionMatrix.elements[0];
 if(Math.abs(camera.filmOffset-film)<.00025)return;
 camera.filmOffset=film;
 camera.updateProjectionMatrix();
}

// Approved normal local exploration rig (the normal lake-village view).
// Map coordinates, player direction and progression do not select a new lens.
// Historical arrival/ridge composition remains a caller-mapped, established
// shot only; new maps call localExplorationPose without these legacy modifiers.
import {initialYaw} from './view.mjs';
export const explorationLens=aspect=>aspect<1?Math.min(66,53+(1-aspect)*17):52;
export function localExplorationPose(hero,height,aspect,fov=explorationLens(aspect),legacy=null){
 const ground=height(hero.x,hero.z),fx=Math.sin(initialYaw),fz=-Math.cos(initialYaw);
 const ridge=legacy?.ridge??0,arrival=legacy?.arrival??0;
 const d=(aspect<.75?5.24:4.62)+.25+ridge*.94;
 const x=hero.x-fx*d+.95,z=hero.z-fz*d+.31;
 const desired=ground+3.16+ridge*.54+arrival;
 // Preserve already-published lake arrival / slope handling; routine new
 // local maps use the exact ground-relative rig and scenery-side clearance.
 const y=legacy?.groundClearance?Math.max(desired,height(x,z)+.92):desired;
 const reach=9.5,drop=2.46+ridge*.13+arrival*reach/d*.86;
 return {eye:[x,y,z],focus:[x+fx*reach,y-drop,z+fz*reach],fov};
}
