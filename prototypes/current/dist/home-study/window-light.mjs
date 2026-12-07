import {xy} from '../inn-study/space.mjs';
import {face} from '../tea-study/props.mjs';

const sun=[-.31,1.05]; // world run per unit of vertical drop; all frames share it
export function opening(plan){
 if(plan.windowOpening)return plan.windowOpening;
 const [x,w]=plan.window;
 return {x,w,y:plan.room[1]+9,z:plan.id==='fish'?43:47,h:plan.id==='fish'?29:48,
  cols:plan.id==='fish'?4:8,rows:plan.id==='fish'?2:5,diffuse:plan.light==='paper'};
}
export function onFloor(x,y,z,t){
 const drop=z-t;
 return [x+sun[0]*drop,y+sun[1]*drop,t];
}
function windowQuad(x0,x1,b,t,y,level){
 return [[x0,b],[x1,b],[x1,t],[x0,t]].map(([x,z])=>onFloor(x,y,z,level));
}
export function openingsOnFloor(aperture,level){
 const {x,y,w,z,h,cols,rows}=aperture;
 const dx=w/cols, dz=h/rows, margin=.78;
 const all=windowQuad(x+.8,x+w-.8,z+.75,z+h-.75,y,level);
 const panes=[];
 for(let i=0;i<cols;i++)for(let j=0;j<rows;j++)
  panes.push(windowQuad(x+i*dx+margin,x+(i+1)*dx-margin,z+j*dz+margin,z+(j+1)*dz-margin,y,level));
 return {all,panes};
}
export function drawWindowLight(c,plan,[kind,x,y,w,h,z]){
 if(kind==='wharf')return;
 const aperture=opening(plan),level=z+.24;
 const {all,panes}=openingsOnFloor(aperture,level);
 // Draw light on each actual material plane before the next higher floor covers it.
 // The seat, window sill, and walls cannot receive a painted slanted screen overlay.
 const corners=[[x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z]];
 c.save();c.beginPath();c.moveTo(...xy(...corners[0]));for(const p of corners.slice(1))c.lineTo(...xy(...p));c.closePath();c.clip();
 const warm=plan.light==='sea'?'213,219,188':'255,222,168';
 for(const alpha of [.040,.038,.033]){
  const n=.044/alpha;
  face(c,all.map(([X,Y,Z],i)=>[X+(i===0||i===3?-n:n),Y+(i<2?-n:n),Z]),`rgba(${warm},${alpha})`);
 }
 const gradient=c.createLinearGradient(...xy(...all[0]),...xy(...all[3]));
 const hot=plan.light==='sea'?.10:aperture.diffuse?.072:.17;
 gradient.addColorStop(0,`rgba(${warm},${hot*.58})`);gradient.addColorStop(.37,`rgba(${warm},${hot})`);gradient.addColorStop(1,`rgba(${warm},${hot*.47})`);
 for(const p of panes)face(c,p,gradient);
 c.restore();
}
