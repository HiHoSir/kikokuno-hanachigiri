import {localExplorationPose} from './walking-camera.mjs?v=eastHarborShell1';
import {relativeMotion,initialYaw} from './view.mjs?v=walkAssist1';
// The playable interior uses exactly the shared village camera and input
// basis. The archival overview study remains available outside the story.
export const interiorWalkingPose=(hero,height,aspect)=>localExplorationPose(hero,height,aspect);
export const interiorWalkingInput=(side,down)=>relativeMotion(side,down,initialYaw);
export const interiorWalkingYaw=initialYaw;

// 2026-12-28: the user approved the common exterior exploration camera
// for every playable interior. The old overhead study is opt-in QA only.
export function useSharedInteriorView(hosted,search=''){
 const params=new URLSearchParams(search);
 return Boolean(hosted&&!(params.has('qa')&&params.get('roomView')==='legacy'));
}
