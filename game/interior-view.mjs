import {localExplorationPose} from './walking-camera.mjs?v=frontageFix1';
import {relativeMotion,initialYaw} from './view.mjs';
// The playable interior uses exactly the shared village camera and input
// basis. The archival overview study remains available outside the story.
export const interiorWalkingPose=(hero,height,aspect)=>localExplorationPose(hero,height,aspect);
export const interiorWalkingInput=(side,down)=>relativeMotion(side,down,initialYaw);
export const interiorWalkingYaw=initialYaw;
