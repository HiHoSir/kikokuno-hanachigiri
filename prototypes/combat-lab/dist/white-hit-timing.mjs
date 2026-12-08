export const whiteHitFrames=[1,4,6,7,9,12,15,18,21,25,29,33,37];
export const whiteHitTile={cols:5,w:234,h:310};
export const whiteHitStart=330;
export const whiteHitImpact=whiteHitStart+200;
export const whiteEnemyLength=whiteHitStart+1200;
export function whiteHitFrameAt(elapsed){
 const f=1+Math.max(0,elapsed-whiteHitStart)*.03;
 let i=0;while(i<whiteHitFrames.length-1&&f>=(whiteHitFrames[i]+whiteHitFrames[i+1])/2)i++;
 return i;
}
export const whiteIsTarget=s=>s.mode==='enemy'&&s.enemyTarget==='white';
