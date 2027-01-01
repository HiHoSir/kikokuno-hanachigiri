// Regular exploration only. Existing clear poses are returned by identity.
const EYE_CLEARANCE=.38,RAY_CLEARANCE=.15;
const pointInside=(p,b)=>p[0]>b.min.x-.08&&p[0]<b.max.x+.08&&p[1]>b.min.y-.08&&p[1]<b.max.y+.08&&p[2]>b.min.z-.08&&p[2]<b.max.z+.08;

export function cameraBuildingVolume(x,z,w,d,bottom,top){
 return {min:{x:x-w/2,y:bottom,z:z-d/2},max:{x:x+w/2,y:top,z:z+d/2}};
}
export function isExplorationEyeClear(eye,anchor,height,volumes=[]){
 if(eye[1]<height(eye[0],eye[2])+EYE_CLEARANCE||volumes.some(b=>pointInside(eye,b)))return false;
 // Actual drawn terrain, not collidable vegetation or broad house bounds.
 // A house in the sightline is handled by scenery fade, not a camera jump.
 const dx=eye[0]-anchor.x,dz=eye[2]-anchor.z,dy=eye[1]-anchor.y;
 const count=Math.max(1,Math.min(80,Math.ceil(Math.hypot(dx,dz)/.28)));
 for(let i=1;i<count;i++){
  const t=i/count;
  if(height(anchor.x+dx*t,anchor.z+dz*t)>anchor.y+dy*t-RAY_CLEARANCE)return false;
 }
 return true;
}
function withEye(pose,anchor,eye){
 const [ex,ey,ez]=pose.eye,[fx,fy,fz]=pose.focus;
 const reach=Math.hypot(fx-ex,fz-ez);
 const oldPitch=Math.atan2(anchor.y-ey,Math.hypot(anchor.x-ex,anchor.z-ez));
 const newPitch=Math.atan2(anchor.y-eye[1],Math.hypot(anchor.x-eye[0],anchor.z-eye[2]));
 const tilt=Math.atan2(fy-ey,reach)+newPitch-oldPitch;
 return {...pose,eye,focus:[eye[0]+fx-ex,eye[1]+Math.tan(Math.max(-1.35,Math.min(1.35,tilt)))*reach,eye[2]+fz-ez]};
}
export function frameExplorationAnchor(pose,anchor,fov){
 if(!Number.isFinite(fov))return pose;
 const [x,y,z]=pose.eye,[fx,fy,fz]=pose.focus,reach=Math.hypot(fx-x,fz-z);
 if(reach<.001)return pose;
 const along=((anchor.x-x)*(fx-x)+(anchor.z-z)*(fz-z))/reach;
 if(along<=.05)return pose;
 const pitch=Math.atan2(fy-y,reach),angle=Math.atan2(anchor.y-y,along);
 const vertical=Math.tan(angle-pitch)/Math.tan(fov*Math.PI/360);
 if(Math.abs(vertical)<.80)return pose;
 // A tightly shortened fixed camera can lose the hero below the viewport.
 // Tilt only enough to put the chest slightly below centre; keep the yaw.
 const corrected=angle+Math.atan(.20*Math.tan(fov*Math.PI/360));
 return {...pose,focus:[fx,y+Math.tan(corrected)*reach,fz]};
}
export function safeExplorationPose(pose,anchor,height,volumes=[],fov=pose.fov){
 const finish=p=>frameExplorationAnchor(p,anchor,fov);
 if(typeof height!=='function'||isExplorationEyeClear(pose.eye,anchor,height,volumes))return finish(pose);
 const [x,y,z]=pose.eye;
 const dx=x-anchor.x,dz=z-anchor.z,dy=y-anchor.y;
 const horiz=Math.hypot(dx,dz);
 const minScale=Math.min(1,1.1/Math.max(1.1,horiz));
 // Small elevation first; then progressively shorten the same azimuth.
 // Test the whole candidate ray, never return an untested interpolation.
 for(const raise of [.24,.48,.72]){
  const e=[x,y+raise,z];if(isExplorationEyeClear(e,anchor,height,volumes))return finish(withEye(pose,anchor,e));
 }
 for(let f=.91;f>=minScale-.001;f-=.09){
  for(const raise of [0,.22,.48,.8]){
   const e=[anchor.x+dx*f,Math.max(anchor.y+.42,anchor.y+dy*f)+raise,anchor.z+dz*f];
   if(isExplorationEyeClear(e,anchor,height,volumes))return finish(withEye(pose,anchor,e));
  }
 }
 // Very steep terrain may need a closer elevated shoulder view. Keep
 // the horizontal azimuth and verify the final position before use.
 const f=minScale,px=anchor.x+dx*f,pz=anchor.z+dz*f;
 for(let lift=.65;lift<=3.5;lift+=.35){
  const e=[px,Math.max(anchor.y+.5,height(px,pz)+EYE_CLEARANCE)+lift,pz];
  if(isExplorationEyeClear(e,anchor,height,volumes))return finish(withEye(pose,anchor,e));
 }
 // No ordinary clear view fits; avoid burying the camera even here.
 const e=[px,Math.max(anchor.y+4,height(px,pz)+1),pz];
 for(const b of volumes)if(pointInside(e,b))e[1]=b.max.y+.2;
 return finish(withEye(pose,anchor,e));
}

// A boat has a second traveler and a long hull. The walking fallback can
// shorten the camera enough to crop the bow/passenger on a narrow viewport.
// First solve the elevation needed by both real deck anchors; if heavily
// obstructed, arc inward/upward toward them without rotating the controls.
function requiredBoatEyeY(eye,subjects,height){
 let required=height(eye[0],eye[2])+EYE_CLEARANCE+.12;
 for(const a of subjects){
  const dx=eye[0]-a.x,dz=eye[2]-a.z;
  const count=Math.max(1,Math.min(80,Math.ceil(Math.hypot(dx,dz)/.28)));
  for(let i=1;i<count;i++){
   const t=i/count,ground=height(a.x+dx*t,a.z+dz*t);
   required=Math.max(required,a.y+(ground+RAY_CLEARANCE+.06-a.y)/t);
  }
 }
 return required;
}
export function safeBoatExplorationPose(pose,anchor,subjects,height,raiseOnly=false){
 if(typeof height!=='function'||!subjects.length)return pose;
 const [x,y,z]=pose.eye,required=requiredBoatEyeY(pose.eye,subjects,height);
 if(required<=y)return pose;
 const dx=x-anchor.x,dz=z-anchor.z,horizontal=Math.hypot(dx,dz),distance=Math.hypot(horizontal,y-anchor.y);
 let e=[x,required,z];
 if(!raiseOnly&&horizontal>.01){
  // The same nominal distance is maintained while pitching up the view.
  // Small intrusions only lift; deeper blockage smoothly reduces the
  // horizontal offset. A new position is re-tested, never assumed clear.
  const t=Math.max(0,Math.min(1,(required-y-1.6)/10)),scale=1-.65*t*t*(3-2*t);
  if(scale<1){
   const px=anchor.x+dx*scale,pz=anchor.z+dz*scale;
   const base=anchor.y+Math.sqrt(Math.max(0,distance*distance-horizontal*horizontal*scale*scale));
   const candidate=[px,base,pz];candidate[1]=Math.max(base,requiredBoatEyeY(candidate,subjects,height));
   e=candidate;
  }
 }
 return frameExplorationAnchor(withEye(pose,anchor,e),anchor,pose.fov);
}
