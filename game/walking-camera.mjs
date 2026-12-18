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
