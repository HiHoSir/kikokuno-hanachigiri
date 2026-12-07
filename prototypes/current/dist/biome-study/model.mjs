import {project,W,H} from '../corner/render.mjs?v=biomes1';
import {BODY_RADIUS,supportsDisk} from '../contact.mjs';
export const CAM='biomeLab';
export const clamp=t=>Math.max(0,Math.min(1,t)),mix=(a,b,t)=>a+(b-a)*t;
export const ease=(a,b,t)=>{const v=clamp((t-a)/(b-a));return v*v*(3-2*v);};
export function dist(path,x,z){
 let min=99;
 for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i],u=b[0]-a[0],v=b[1]-a[1],t=clamp(((x-a[0])*u+(z-a[1])*v)/Math.max(.00001,u*u+v*v));
  min=Math.min(min,Math.hypot(x-a[0]-u*t,z-a[1]-v*t));
 }
 return min;
}
export function world(desc){
 const y=desc.height,route=desc.route;
 function safe(x,z){
  if(x<-6.8||x>6.9||z<-5.42||z>5.67)return false;
  const h=y(x,z),[u,v]=project(CAM,x,h,z);
  if(u<25||u>W-25||v<50||v>H-10)return false;
  if(desc.obstacles.some(o=>Math.hypot(x-o.x,z-o.z)<BODY_RADIUS+o.r))return false;
  if(desc.blocked?.(x,z))return false;
  return supportsDisk(BODY_RADIUS+.015,(a,b)=>Math.abs(y(x+a,z+b)-h)<.34&&!desc.blocked?.(x+a,z+b));
 }
 function player([x,z]=route[0]){
  if(!safe(x,z))throw Error('通れない座標 '+[x,z]);
  return {x,z,foot:y(x,z),dir:4,dist:0,moving:false};
 }
 function step(p,dx,dz){
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.028));let moved=false;
  const go=(a,b)=>{
   if(!a&&!b||!safe(p.x+a,p.z+b))return false;
   const h=y(p.x+a,p.z+b);if(Math.abs(h-p.foot)>.13)return false;
   p.x+=a;p.z+=b;p.foot=h;p.dist+=Math.hypot(a,b);p.dir=(Math.round(Math.atan2(a,b)/(Math.PI/4))+8)%8;moved=true;return true;
  };
  for(let i=0;i<n;i++)if(!go(dx/n,dz/n)&&dx&&dz){go(dx/n,0);go(0,dz/n);}
  return p.moving=moved;
 }
 return {safe,player,step,route,desc};
}
