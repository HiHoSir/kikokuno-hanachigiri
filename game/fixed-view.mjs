import {cameraPose,initialYaw} from './view.mjs?v=walkAssist1';
export const compass=initialYaw;
export function fixedPose(p,aspect){
 const {eye}=cameraPose(p,compass,aspect,-.035);
 const a=Math.max(0,Math.min(1,(p.z-12)/3))*Math.max(0,Math.min(1,(-p.x-5)/2));
 eye[0]-=a*(Math.sin(compass)*.92+Math.cos(compass)*.66);eye[1]+=.18*a;eye[2]+=a*(Math.cos(compass)*.92-Math.sin(compass)*.66);
 return {eye,focus:[eye[0]+Math.sin(compass)*9,eye[1]-1.52,eye[2]-Math.cos(compass)*9]};
}
