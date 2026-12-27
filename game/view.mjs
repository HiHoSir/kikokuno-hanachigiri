import {terrain,inside,house,shrine} from './world.mjs?v=sawaneQuality1';
export const initialYaw=.43;
export const relativeMotion=(side,down,yaw)=>[
 side*Math.cos(yaw)-down*Math.sin(yaw),side*Math.sin(yaw)+down*Math.cos(yaw)
];
export function compassDir(x,z,yaw){
 const alongX=x*Math.cos(yaw)+z*Math.sin(yaw),alongZ=-x*Math.sin(yaw)+z*Math.cos(yaw);
 return (Math.round(Math.atan2(alongX,alongZ)/(Math.PI/4))+8)%8;
}
export function cameraPose(p,yaw,aspect,pitch=0){
 const ground=terrain(p.x,p.z).y, f=[Math.sin(yaw),-Math.cos(yaw)], r=[Math.cos(yaw),Math.sin(yaw)];
 const side=aspect<.75?.62:1.03, maxDistance=aspect<.75?5.45:4.32;
 let d=maxDistance;
 while(d>1.16){
  const x=p.x-f[0]*d+r[0]*side,z=p.z-f[1]*d+r[1]*side;
  let clear=!(inside(x,z,house,.38)||inside(x,z,shrine,.32));
  for(let i=2;i<8&&clear;i++){
   const t=i/8,u=p.x+(x-p.x)*t,v=p.z+(z-p.z)*t;
   if(inside(u,v,house,.15)||inside(u,v,shrine,.10))clear=false;
  }
  if(clear)break;
  d-=.29;
 }
 const ex=p.x-f[0]*d+r[0]*side,ez=p.z-f[1]*d+r[1]*side;
 return {distance:d,eye:[ex,Math.max(ground+2.38+pitch*.6,terrain(ex,ez).y+.76),ez],
 focus:[p.x+f[0]*5+r[0]*side*.49,ground+1.48+pitch*2.6,p.z+f[1]*5+r[1]*side*.49]};
}
