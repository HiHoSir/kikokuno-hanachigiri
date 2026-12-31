// Battle scale in world metres, based on the unchanged 1.58m C2 Hizuki.
// Image dimensions describe the approved cutouts, not a second rendered scale.
// Animals remain small; human spirits and the wall yokai have real stature.
const size=(height,sourceWidth,sourceHeight,shadow,minRadius)=>Object.freeze({height,sourceWidth,sourceHeight,aspect:sourceWidth/sourceHeight,shadow:Object.freeze(shadow),minRadius});
export const HUMANOID_YOKAI_HEIGHT=2.00; // User-approved two-metre humanoid yokai
export const ENEMY_SIZES=Object.freeze({
 bambooMouse:size(.65,506,407,[.25,.17],.55),
 oldKodama:size(1.38,410,448,[.46,.30],.73),
 mossWall:size(1.95,457,381,[.86,.51],1.20),
 sawaHime:size(2.00,494,449,[.51,.33],.77),
 frog:size(.73,508,430,[.37,.25],.52),
 mouse:size(.57,506,407,[.23,.15],.42),
 crab:size(.84,502,344,[.47,.28],.64),
 redCrab:size(.84,502,344,[.47,.28],.64),
 susuki:size(.96,820,700,[.34,.22],.55),
 tanuki:size(1.04,599,740,[.36,.24],.60),
 kodama:size(1.23,410,448,[.43,.28],.65),
 moguri:size(1.12,478,400,[.45,.30],.69),
 kawahime:size(HUMANOID_YOKAI_HEIGHT,494,449,[.51,.33],.73),
 mirrorSpirit:size(1.78,490,502,[.44,.28],.78),
 stonePrincess:size(HUMANOID_YOKAI_HEIGHT,428,504,[.52,.33],.77),
 windWoman:size(HUMANOID_YOKAI_HEIGHT,512,600,[.46,.27],.76),
 nurikabe:size(1.82,457,381,[.80,.47],.78)
});
// A sprite can face any battle camera. Reserve its full width, brief squash,
// and motion margin in every horizontal direction; never shrink old clearance.
export function enemySizeRadius(id){
 const s=ENEMY_SIZES[id];
 return s?Math.max(s.minRadius,Math.ceil((s.height*s.aspect*.52+.11)*100)/100):.80;
}
// Only large cutouts require the existing shared wide-shot fitting. A circular
// envelope is camera independent; 8 radial points cover both billboard sides.
export function enemySpriteFrame(id,origin){
 const s=ENEMY_SIZES[id];
 if(!s||s.height<1.45)return null;
 const r=s.height*s.aspect*.5+.12;
 const points=[];
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4;
  for(const y of [-.04,s.height+(id==='windWoman'?.64:s.height===HUMANOID_YOKAI_HEIGHT?.22:.12)])points.push([origin.x+Math.cos(a)*r,origin.y+y,origin.z+Math.sin(a)*r]);
 }
 return points;
}
