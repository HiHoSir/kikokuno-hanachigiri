import {guestBearing,greetingRow} from '../inn-study/counter-facing.mjs';
import {clerk,service,nearService} from './layout.mjs';

export const clerkName='兵具屋の店主';
export const welcome='旅の装備かい？　藍緒の胴なら、この先の峠でも動きやすいぞ。';
const defaultAngle=guestBearing(clerk,service);
const poses=[{angle:defaultAngle,row:0},{angle:-46,row:1},{angle:14,row:2}];
const atlas={facing:{defaultAngle,poses}};
export function merchantPose(guest){
 return nearService(guest.x,guest.y)?greetingRow(atlas,clerk,guest):0;
}
