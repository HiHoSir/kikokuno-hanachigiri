import {makeSawanePlan,sawaneExitKey,SAWANE_ROOM} from '../../sawane-house-layout.mjs?v=sawaneEngawa1';
import {crossesLine} from '../../contact-line.mjs?v=contactLine1';
import * as inn from '../inn-study/layout.mjs?v=innCourtyard1';
import {heightAt,slab,treads} from '../inn-study/space.mjs?v=innCourtyard1';
import * as tea from '../tea-study/layout.mjs';
import * as gear from '../gear-study/layout.mjs';
import {compile} from '../home-study/plan.mjs';
import {LAKE_COTTAGES} from '../../lakeside.mjs?v=lakeInteriorFix1';

// The last 19 cm of each actual entrance slab are the outward threshold.
const exitLine=([x,z,w,depth],scale)=>[x+.13/scale,x+w-.13/scale,z+depth-.19/scale];
export function roomExitKey(plan,from,to){
 if(plan.id===SAWANE_ROOM)return sawaneExitKey(from,to);
 const [left,right,line]=plan.exit;
 return crossesLine(from,to,{x:(left+right)/2,z:line},[0,1],(right-left)/2)?'primary':null;
}
export const crossedRoomExit=(plan,from,to)=>Boolean(roomExitKey(plan,from,to));
const stamp=(id,r,up=0)=>[id,...r,up];
export const toWorld=(p,x,z)=>[(x-p.origin[0])*p.scale,(z-p.origin[1])*p.scale];
export const toPlan=(p,x,z)=>[x/p.scale+p.origin[0],z/p.scale+p.origin[1]];
export const relativeArea=p=>p.id===SAWANE_ROOM?7.7*4.8:p.floors.filter(([k])=>k==='base'||k==='garden').reduce((area,[,,,w,d])=>area+w*d*p.scale**2,0);
const shoreWalls=({room:[x,z,w,d],door:[a,b],porch})=>[
 [x,z,x+w,z,'window-wall'],[x,z,x,z+d,'side'],[x,z+d,a,z+d,'low'],[b,z+d,x+w,z+d,'low'],
 ...(porch?[[x+w,z,x+w,porch[1],'side'],[x+w,porch[1]+porch[3],x+w,z+d,'cutside'],
  // A normal dry veranda: the existing three outer guard footprints are
  // represented by real wooden rails rather than invisible boundaries.
  [porch[0]+porch[2]-3,porch[1]+3.5,porch[0]+porch[2]-3,porch[1]+porch[3]-3.5,'rail'],
  [porch[0],porch[1]+3.5,porch[0]+porch[2]-3,porch[1]+3.5,'rail'],
  [porch[0],porch[1]+porch[3]-3.5,porch[0]+porch[2]-3,porch[1]+porch[3]-3.5,'rail']]:[[x+w,z,x+w,z+d,'side']]),
];
function cottagePlan(id,layout,scale){
 const f=compile(id,layout),[x,z,w,d]=f.room;
 const [,entryZ,,entryD]=f.entry;
 const title=LAKE_COTTAGES.find(plot=>plot.id===id).title;
 return {...f,title,scale,origin:[x+w/2,z+d/2],bounds:[x,z,w,entryZ+entryD-z],
  exit:exitLine(f.entry,scale),
  walls:[...shoreWalls(f),...(f.partitions??[]).map(([a,b,width,depth])=>[a+width/2,b,a+width/2,b+depth,'side'])],
  floors:[stamp('base',f.room),stamp('stone',f.entry),...f.floors,...f.treads.map(r=>stamp('wood',r.slice(0,4),r[4]))],
  windows:[{x:f.window[0],w:f.window[1],y:48,h:52,cols:4,rows:3,kind:'paper'}],
  props:f.fixtures,staff:[],targets:f.stops
 };
}
// Real workrooms: dried stock, a carpenter's workbench and a wide dirt-floor
// entry. No fishing props, guest bedding, or fabricated domestic routines.
export function woodcraftPlan(id){
 const workshop=id==='woodwork-workshop',room=[24,24,368,244],entry=[150,261,108,46],door=[150,258],scale=.019;
 const fixtures=workshop?[
  ['woodwork-bench',48,104,106,40,0],['woodpile',46,45,78,35,0],['shelf',280,43,82,31,0],['chest',302,191,54,38,0],['woodpile',280,96,74,42,0]
 ]:[['woodpile',45,45,90,45,0],['woodpile',280,45,92,50,0],['woodpile',45,105,90,48,0],['woodpile',280,106,92,48,0],['chest',42,192,63,35,0]];
 const stops=workshop?[['作業台',166,123,'鉋と木屑が残っている。'],['材木',140,66,'乾かしてある木材は残り少ない。']]:[['材木',150,65,'乾燥させた木材がわずかに残っている。'],['木箱',115,207,'木工道具がしまわれている。']];
 const raw={room,entry,door,porch:null,fixtures,guards:[],treads:[],floors:[],spawn:[203,274],stops,window:[172,65]};const f=compile(id,raw);
 return {...f,title:workshop?'木工工房':'材木置場',scale,origin:[208,146],bounds:[24,24,368,283],exit:exitLine(entry,scale),walls:shoreWalls(f),floors:[stamp('base',room),stamp('earth',room),stamp('stone',entry)],windows:[{x:172,w:65,y:48,h:45,cols:4,rows:3,kind:'paper'}],props:fixtures,staff:[],targets:stops};
}
// Approved hermitage: a humble ten-tatami tea room, with a real recessed
// tokonoma. Fixtures and the (inaccessible) rear bays have the same plan
// footprints used by the shared walk/trace/path compiler and 3D renderer.
export function hermitPlan(){
 const room=[24,24,250,242],entry=[112,266,74,38],door=[112,186],scale=.018;
 const mats=[[0,0,2,1],[2,0,2,1],[4,0,1,2],[0,1,1,2],[1,1,2,1],[3,1,1,2],[1,2,2,1],[4,2,1,2],[0,3,2,1],[2,3,2,1]];
 const tatami=mats.map(([a,b,w,h])=>stamp('tatami',[24+a*50,66+b*50,w*50,h*50],1));
 const fixtures=[
  stamp('hermit-tokonoma',[94,24,110,42]),
  stamp('hermit-cushion',[126,71,46,29],1),
  stamp('hermit-tea-tray',[191,81,28,28],1)
 ];
 const raw={room,entry,door,porch:null,fixtures,guards:[[24,24,70,42],[204,24,70,42]],treads:[],floors:tatami,spawn:[149,284],stops:[],window:[0,0]};
 const f=compile('hermit',raw);
 return {...f,title:'仙人の庵',scale,origin:[149,145],bounds:[24,24,250,280],exit:exitLine(entry,scale),
  walls:[[24,66,94,66,'shoji'],[94,24,204,24,'tokonoma-back'],[204,66,274,66,'shoji'],
   [94,24,94,66,'side'],[204,24,204,66,'side'],
   [24,66,24,266,'shoji-side-window'],[274,66,274,266,'shoji-side-window'],
   [24,266,112,266,'low'],[186,266,274,266,'low']],
  sideWindows:[{startCM:66,endCM:266,sillCM:15,topCM:102,columns:8,rows:5}],
  floors:[stamp('base',room),stamp('stone',entry),...tatami],props:fixtures,staff:[],targets:[],
  hermitAnchor:{x:149,z:114,approach:{x:149,z:151}}};
}
export function makePlans(fish,homes={}){
 const f=compile('fish',fish);
 return {
  hermit:hermitPlan(),
  [SAWANE_ROOM]:makeSawanePlan(),
  'woodwork-workshop':woodcraftPlan('woodwork-workshop'),'woodwork-stock':woodcraftPlan('woodwork-stock'),
  inn:{id:'inn',exit:exitLine(inn.entry,.017),title:'湖畔の宿',scale:.017,origin:[419,411],spawn:[inn.spawn.x,inn.spawn.y],bounds:inn.bounds,recoverArrival:inn.recoverArrival,entry:inn.entry,clear:inn.clear,move:inn.move,path:inn.route,level:heightAt,
   floors:[...inn.gardens.map(r=>stamp('garden',r)),stamp('stone',inn.entry),stamp('base',inn.lobby,slab),...inn.halls.map(r=>stamp('base',r,slab)),...inn.rooms.flatMap(r=>[stamp('base',[r.x,r.y,r.w,r.h],slab),stamp('tatami',[r.x+12,r.y+10,r.w-24,r.h-26],slab+1)]),...treads.map(t=>stamp('wood',[t.x,t.y,t.w,t.h],t.z))],
   walls:inn.walls.map(([a,b,c,d,,kind])=>[a,b,c,d,kind]),
   props:[stamp('counter',inn.desk,slab),stamp('shelf',inn.rack,slab),stamp('display',inn.displayStand,slab),...inn.beds.map(r=>stamp('futon',r,slab)),...inn.extraBeds.map(r=>stamp('futon',r,slab)),...inn.tables.map(r=>stamp('table',r,slab)),stamp('screen',inn.screenFootprint,slab),...inn.lanterns.map(l=>['lantern',l.x-4,l.y-4,8,8,l.pedestal?0:slab])],
   stones:inn.pathStones,pond:inn.pond,pondOutline:inn.pondOutline,tree:inn.tree,staff:[{x:inn.staffSpot.x,z:inn.staffSpot.y,atlas:'../inn-study/assets/nakai-c2-reception',name:'宿の仲居'}],
   targets:[['受付',156,342],['桐の間',392,347],['梅の間',541,343],['楓の間',684,359]]},
  tea:{id:'tea',exit:exitLine(tea.entry,.022),title:'湖畔の茶店',scale:.022,origin:[208,170],spawn:[tea.spawn.x,tea.spawn.y],bounds:[24,24,368,292],clear:tea.clear,move:tea.move,path:tea.path,level:tea.elevation,
   floors:[stamp('base',tea.room),stamp('stone',tea.entry),stamp('tatami',tea.platform,tea.riser),
    ...[0,1,2].flatMap(i=>[stamp('wood',[tea.steps[0],tea.steps[1]+i*tea.steps[3]/3,tea.steps[2],tea.steps[3]/3],9-i*3),stamp('wood',[tea.sideStep[0]+i*tea.sideStep[2]/3,tea.sideStep[1],tea.sideStep[2]/3,tea.sideStep[3]],3+i*3)])],
   windows:[{x:283,w:34,y:48,h:44,cols:3,rows:4,kind:'paper'},{x:317,w:62,y:48,h:44,cols:1,rows:1,kind:'garden'}],
   walls:[[24,24,392,24,'window-wall'],[24,24,24,268,'side'],[392,24,392,268,'side'],[24,268,72,268,'low'],[172,268,392,268,'low']],
   props:[stamp('counter',tea.counter),stamp('shelf',tea.cabinet),stamp('grill',tea.grill),...tea.tables.map((r,i)=>stamp('tea-table',r,i?0:tea.riser)),stamp('stove',tea.stove),stamp('pot',tea.pot),...tea.benches.map(r=>stamp('bench',r)),stamp('lantern',tea.lanternFoot)],
   staff:[{x:tea.clerk.x,z:tea.clerk.y,atlas:'../tea-study/assets/tea-hostess-c2',name:'茶店の店員'},{x:tea.grillCook.x,z:tea.grillCook.y,single:'../tea-study/assets/dango-cook.png',name:'焼き場の店員'}],
   targets:[['注文台',tea.service.x,tea.service.y],['小上がり',305,150]]},
  gear:{id:'gear',exit:exitLine(gear.entry,.021),title:'鉄灯の兵具屋',scale:.021,origin:[208,170],spawn:[gear.spawn.x,gear.spawn.y],bounds:[24,23,368,283],clear:gear.clear,move:gear.move,path:gear.path,level:gear.elevation,
   floors:[stamp('base',gear.room),stamp('stone',gear.entry)],
   windows:[{x:164,w:96,y:37,h:54,cols:7,rows:3,kind:'paper'}],
   walls:[[24,23,392,23,'window-wall'],[24,23,24,264,'side'],[392,23,392,264,'side'],[24,264,157,264,'low'],[260,264,392,264,'low']],
   props:[stamp('counter',gear.counter),stamp('armory-armor',gear.armorBay),stamp('armory-swords',gear.swordBay),stamp('armory-fitting',gear.fitting),stamp('chest',gear.chest),stamp('lantern',gear.lamp)],
   staff:[{x:gear.clerk.x,z:gear.clerk.y,counterAtlas:'../gear-study/assets/merchant-counter.png',name:'兵具屋の店主'}],
   targets:[['兵具の受付',gear.service.x,gear.service.y],['胴の見本',...gear.exhibits.armor],['刀の見本',...gear.exhibits.sword],['籠手の見本',...gear.exhibits.fitting]]},
  ...(homes.farm?{'cedar-home':cottagePlan('cedar-home',homes.farm,.019)}:{}),
  ...(homes.weave?{'plaster-home':cottagePlan('plaster-home',homes.weave,.018)}:{}),
  home:{...f,id:'home',exit:exitLine(f.entry,.021),title:'漁師の家',scale:.021,origin:[218,148],bounds:[28,28,384,259],walls:shoreWalls(f),
   floors:[stamp('base',f.room),stamp('stone',f.entry),...f.floors.map(([k,...r])=>[k,...r]),...f.treads.map(r=>stamp('wood',r.slice(0,4),r[4]))],
   windows:[{x:f.window[0],w:f.window[1],y:43,h:29,cols:4,rows:2,kind:'paper'}],
   props:f.fixtures,staff:[],targets:f.stops.map(([name,x,z])=>[name,x,z])}
 };
}
