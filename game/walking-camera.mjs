const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};

// Preserve the authored eye, yaw, pitch and zoom. Shift only the horizontal
// framing, so the camera cannot back into a slope when the player turns.
export function createWalkingCamera(){
 let lead=0;
 return ({aspect,side=0,active,baseX=0,dt})=>{
  const portrait=1-smooth(.68,.97,aspect);
  if(!active||portrait===0){lead=0;return 0;}
  const desired=Math.sign(side)*smooth(.25,.83,Math.abs(side));
  const timing=desired===0?6.5:11;
  lead+=(desired-lead)*(-Math.expm1(-timing*clamp(dt,0,.14)));
  if(Math.abs(lead)<.001){lead=0;return 0;}
  const target=-Math.sign(lead)*.36; // 68% of the screen ahead at full lead.
  return clamp(target-baseX,-1.30,1.30)*Math.abs(lead)*portrait;
 };
}

// Screen shift is NDC: positive sends the subject to the screen's right.
// Three's film offset has the opposite sign in the final perspective divide.
export function applyWalkingLens(camera,shift){
 const film=-shift*camera.getFilmWidth()/camera.projectionMatrix.elements[0];
 if(Math.abs(camera.filmOffset-film)<.00025)return;
 camera.filmOffset=film;
 camera.updateProjectionMatrix();
}
