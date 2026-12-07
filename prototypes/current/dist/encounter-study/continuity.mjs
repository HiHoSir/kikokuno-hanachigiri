import {marks,trunk,branches,support,canStand,onBridge} from '../field-study/layout.mjs';
export const FOE=[3.42,.31], START=marks.entry, WALK=[...trunk, ...branches.bank.slice(1,3)];
export const APPROACH=[.63,.46];
export const insideApproach=(x,z)=>x>=.12&&x<=.92&&z>=.22&&z<=.77&&canStand(x,z);
export const readyToReplay=(x,z)=>insideApproach(x,z);
export function encounterAt(p){
 if(!insideApproach(p.x,p.z)||!canStand(...FOE)||!onBridge(...FOE))return null;
 return {hero:{x:p.x,z:p.z,foot:p.foot,dir:p.dir,dist:p.dist},foe:{x:FOE[0],z:FOE[1],foot:support(...FOE)}};
}
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
export function shoulder(event,w=660,h=420){
 const p=event.hero,a=Math.PI*14/180, yaw=Math.atan2(event.foe.x-p.x,-(event.foe.z-p.z))-.39;
 const s=Math.sin(yaw),c=Math.cos(yaw),ca=Math.cos(a),sa=Math.sin(a);
 const side=[c,0,s],up=[s*sa,ca,-c*sa],forward=[s*ca,-sa,-c*ca];
 const eye=[p.x-s*3.38+c*.92,p.foot+1.68,p.z+c*3.38+s*.92],f=505,center=[w*.515,h*.492];
 function local(x,y,z){const d=[x-eye[0],y-eye[1],z-eye[2]];return [dot(d,side),dot(d,up),dot(d,forward)];}
 function lens([x,y,z]){return [center[0]+f*x/z,center[1]-f*y/z,1/z];}
 return {eye,f,center,local,lens,project:(...p)=>lens(local(...p))};
}
export function fase(elapsed,reduceMotion=false){
 const t=Math.max(0,elapsed),cut=reduceMotion?0:320,finish=reduceMotion?110:775;
 return {cut,finish,approach:cut?Math.min(1,t/cut):1,enemy:Math.max(0,Math.min(1,(t-cut-45)/Math.max(1,finish-cut-65))),ready:t>=finish};
}
