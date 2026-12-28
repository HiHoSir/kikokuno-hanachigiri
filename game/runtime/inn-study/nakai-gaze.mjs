// Front-only guest attention. Reset softly outside that cone.
export function desiredGaze(dx,dy,projectedX){
 if(dy<6||Math.hypot(dx,dy)>132||Math.abs(dx)>dy*2.15)return 0;
 if(Math.abs(projectedX)<5)return 0;
 return Math.max(-21,Math.min(21,Math.atan2(projectedX,Math.max(dy,28))*180/Math.PI*.49));
}
export function updateGaze(current,target,dt){
 return current+(target-current)*(1-Math.exp(-Math.min(.10,Math.max(0,dt))*10.5));
}
export function gazeFrame(gaze,angle,previous){
 let best=0;
 for(let i=1;i<gaze.angles.length;i++)if(Math.abs(gaze.angles[i]-angle)<Math.abs(gaze.angles[best]-angle))best=i;
 if(Number.isInteger(previous)&&Math.abs(gaze.angles[previous]-angle)<=Math.abs(gaze.angles[best]-angle)+1.28)best=previous;
 return best;
}
