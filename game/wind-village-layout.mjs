// Wind chapter settlement, actual atlas metres: one data source for
// carpentry, walkable paths, collision, markers and contact-line entrances.
import {crossesLine} from './contact-line.mjs';
const pt=(x,z)=>Object.freeze({x,z});
const plot=(id,title,kind,x,z,w,d,h)=>{
 const front=z+d*.5+.075,door=Object.freeze({x:x+w*.2,z:front+.63,front});
 return Object.freeze({id,title,kind,x,z,w,d,h,door});
};
const plots=Object.freeze([
 plot('bridge-keeper-home','橋守の家','fisher',185.8,107.5,3.35,2.4,1.95),
 plot('bridge-home-a','民家','fisher',181.8,114.4,2.75,2.2,1.80),
 plot('bridge-tool-shop','道具屋','tea',188,112.3,3.1,2.2,1.95),
 plot('bridge-gear-shop','兵具屋','gear',184.68,118.5,3.4,2.3,1.95),
 plot('bridge-inn','橋守の宿','inn',192.1,121.2,3.6,2.6,1.98),
 plot('bridge-home-b','民家','fisher',182.6,125.9,2.85,2.2,1.75),
]);
const main=[pt(185.65,130.5),pt(186.0,126),pt(191,111),pt(190.8,106.9)];
const trunk=[pt(186,126),pt(186.8,122.6),pt(186.6,118),pt(188.8,116.6),pt(189.7,114.7),pt(191,111)];
const loop=[pt(186,126),pt(183.4,124),pt(181.9,121),pt(182.1,117.2),pt(184,111.2),pt(187.4,110.4),pt(191,111)];
const access=[
 [pt(186.47,110.4),plots[0].door],
 [pt(182.1,117.2),plots[1].door],
 [pt(188.8,116.6),plots[2].door],
 [pt(186.8,122.6),plots[3].door],
 [pt(186.0,126),pt(189.8,126.5),plots[4].door],
 [pt(186.0,126),pt(183.05,128.0),plots[5].door]
];
export const BRIDGE_VILLAGE=Object.freeze({id:'bridge-village',name:'橋守の村',x:186,z:118.1,core:10,plots,paths:Object.freeze([main,trunk,loop,...access].map(Object.freeze)),plaza:pt(186.7,117.6),roadEntry:pt(186,126),bridgeExit:pt(191,111)});
function segment(p,a,b){const x=b.x-a.x,z=b.z-a.z,t=Math.max(0,Math.min(1,((p.x-a.x)*x+(p.z-a.z)*z)/(x*x+z*z||1)));return Math.hypot(p.x-a.x-t*x,p.z-a.z-t*z);}
export function bridgeVillagePathDistance(p){
 if(Math.abs(p.x-BRIDGE_VILLAGE.x)>13||Math.abs(p.z-BRIDGE_VILLAGE.z)>16)return Infinity;
 let d=Infinity;for(const l of BRIDGE_VILLAGE.paths)for(let i=1;i<l.length;i++)d=Math.min(d,segment(p,l[i-1],l[i]));return d;
}
export function bridgeVillageBlocks(p,r=0,positions){
 return plots.some(b=>Math.abs(p.x-b.x)<b.w/2+r&&Math.abs(p.z-b.z)<b.d/2+r)||(positions!==null&&BRIDGE_VILLAGE_PEOPLE.some(n=>{const at=positions?.get(n.id)??n;return Math.hypot(at.x-p.x,at.z-p.z)<(n.child?.16:.23)+r;}));
}
export const bridgeVillageClearance=p=>BRIDGE_VILLAGE_PEOPLE.some(n=>Math.hypot(n.x-p.x,n.z-p.z)<.85)||bridgeVillagePathDistance(p)<1.4||plots.some(b=>Math.abs(p.x-b.x)<b.w/2+1.25&&Math.abs(p.z-b.z)<b.d/2+1.25);
export const bridgeVillageDoorContact=(from,to)=>plots.find(({door})=>crossesLine(from,to,{x:door.x,z:door.front+.43},[0,-1],.38));
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
export const bridgeVillagePrecinct=p=>Math.hypot((p.x-186)/8.4,(p.z-118.1)/13.0)<1||bridgeVillagePathDistance(p)<2.0;
export function bridgeVillageGrade(p,y,mainRoad,shore){
 if((!bridgeVillagePrecinct(p)&&!bridgeVillageClearance(p))||shore<.7)return y;
 // Preserve the road grade, sculpt the settlement on the supporting hillside.
 const path=bridgeVillagePathDistance(p);
 const district=Math.hypot((p.x-187.2)/9.5,(p.z-118.1)/12.0);
 // One graded settlement terrace, not isolated flattened circles.
 let weight=Math.max(1-smooth((path-.7)/1.65),1-smooth((district-.86)/.42));
 for(const b of plots){const d=Math.max(Math.abs(p.x-b.x)-b.w/2,Math.abs(p.z-b.z)-b.d/2);weight=Math.max(weight,1-smooth((d+.10)/1.5));}
 const target=1.80+.035*(p.z-118)+.35*smooth((p.x-188)/3);
 const terrace=y+(target-y)*weight*smooth((mainRoad-1.15)/1.2)*smooth((shore-.7)/1.1);
 // Grade the actual threshold as a short ramp instead of leaving a visually
 // open door at the edge of a depressed road shoulder. Never lift the
 // main road centre or change the walking/camera rules.
 let entrance=0;
 for(const b of plots){const dx=Math.abs(p.x-b.door.x),dz=p.z-b.door.front;
  if(dz<-.1||dz>2.4)continue;
  entrance=Math.max(entrance,(1-smooth((dx-.55)/.6))*smooth((dz+.1)/.3)*(1-smooth((dz-1.15)/1.25)));
 }
 return terrace+Math.max(0,target-.20-terrace)*entrance*smooth((mainRoad-.65)/.55)*smooth((shore-.7)/1.1);
}

export const BRIDGE_VILLAGE_PEOPLE=Object.freeze([
 Object.freeze({id:'wind-traveler',x:189.4,z:123.55,r:1.65,asset:'fisher-indigo',wardrobe:'inn-traveller',yaw:-.72}),
 Object.freeze({id:'bridge-pinwheel-child',x:184.8,z:116.9,r:1.65,asset:'shore-boy',wardrobe:'bridge-pinwheel-child',yaw:.38,child:true}),
 Object.freeze({id:'bridge-cloth-woman',x:190.2,z:119.4,r:1.65,asset:'dyer-rust',wardrobe:'bridge-cloth-woman',yaw:-.8}),
 Object.freeze({id:'wind-bridge-keeper',x:192.1,z:110.35,r:1.8,asset:'mill-keeper',geometryAsset:'fisher-indigo',yaw:-.65}),
 Object.freeze({id:'bridge-rope-worker',x:187.9,z:109.5,r:1.65,asset:'fisher-indigo',wardrobe:'bridge-rope-worker',yaw:.75})
]);
