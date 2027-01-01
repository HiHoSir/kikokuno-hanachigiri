import {markedReach,MARK_REACH} from './interaction-range.mjs?v=fieldAudit1';
// A playable view of the same imported Flower Mist atlas used by the distant
// island shot and the world-study. Local origin is the island's geographic
// center; scale and orientation agree with hanagasuminoPoint().
import {data,targets,center,cellAt,gridAt,tile,openCell,canEdge,stride,DX,DZ,N,X0,Z0} from './runtime/world-study/hanamusubi.mjs?v=canon1';
const MID=[9.17,32.76],S=5;
export const ISLAND_YAW=-.39,ISLAND_SEA=-.32,ISLAND_SCALE=S;
export const ISLAND_DIV=3;
export const ISLAND_GRID=[DX*S/ISLAND_DIV,DZ*S/ISLAND_DIV];
export const ISLAND_ORIGIN=[(X0-MID[0])*S,(Z0-MID[1])*S];
export const islandPoint=(ax,az)=>({x:(ax-MID[0])*S,z:(az-MID[1])*S});
const toAtlas=(x,z)=>[x/S+MID[0],z/S+MID[1]];
export const islandCell=(x,z)=>cellAt(...toAtlas(x,z));
const cellPoint=(i,j)=>islandPoint(...center([i,j]));
const freeze=p=>Object.freeze(p);
export const ISLAND_LANDMARKS=freeze(Object.fromEntries(Object.entries(targets).map(([id,p])=>{
 // Portal arrival uses original reachable touch; the display uses canonical center.
 return [id,freeze({id,name:p.name,cell:freeze([...p.cell]),at:freeze(islandPoint(...p.at)),center:freeze(cellPoint(...p.center)),touch:freeze(p.touch.map(([i,j])=>freeze(cellPoint(i,j))))})];
})));
export const ISLAND_GATE=ISLAND_LANDMARKS.shrine.at;
// North of the gate is blocked water in the source atlas. Leave enough room
// eastward along the existing open strip, without shifting the shrine.
export const ISLAND_START=freeze({x:ISLAND_GATE.x+.76,z:ISLAND_GATE.z,face:freeze([1,0])});
export const ISLAND_BRIDGE=freeze({...cellPoint(...data.bridge[0]),y:.48,rx:DX*S*.5,rz:DZ*S*1.5});
const bridgeAt=(x,z)=>Math.abs(x-ISLAND_BRIDGE.x)<=ISLAND_BRIDGE.rx&&Math.abs(z-ISLAND_BRIDGE.z)<=ISLAND_BRIDGE.rz;
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=(a,b,t)=>{const q=clamp((t-a)/(b-a));return q*q*(3-2*q);};
const mix=(a,b,t)=>a+(b-a)*t;
const dryTile=(i,j)=>!['s','r','b'].includes(tile(i,j));
const heightCell=(i,j)=>data.height[j]?.[i]??0;
const inRange=(i,j)=>i>=0&&j>=0&&i<N&&j<N;
const openAt=(x,z)=>openCell(...islandCell(x,z));
const noise=(x,z)=>.5+.29*Math.sin(x*.44+z*.19)+.21*Math.cos(x*.29-z*.31);
function blendAt(x,z,fn){
 const [a,b]=gridAt(...toAtlas(x,z)),i=Math.floor(a-.5),j=Math.floor(b-.5),u=a-.5-i,v=b-.5-j;
 return mix(mix(fn(i,j),fn(i+1,j),u),mix(fn(i,j+1),fn(i+1,j+1),u),v);
}
const isRoad=new Set(data.roads.flat().map(([i,j])=>j*N+i));
const roadSegments=data.roads.flatMap(road=>road.slice(1).map((p,i)=>[cellPoint(...road[i]),cellPoint(...p)]));
const segDistance=(x,z,[a,b])=>{
 const dx=b.x-a.x,dz=b.z-a.z,t=clamp(((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1));
 return Math.hypot(x-a.x-t*dx,z-a.z-t*dz);
};
const pathBins=new Map(),key=(i,j)=>i+':'+j,BS=3;
for(const line of roadSegments){
 const [a,b]=line;
 for(let i=Math.floor((Math.min(a.x,b.x)-2)/BS);i<=Math.floor((Math.max(a.x,b.x)+2)/BS);i++)
 for(let j=Math.floor((Math.min(a.z,b.z)-2)/BS);j<=Math.floor((Math.max(a.z,b.z)+2)/BS);j++){
  const k=key(i,j);if(!pathBins.has(k))pathBins.set(k,[]);pathBins.get(k).push(line);
 }
}
export function islandRoadDistance(x,z){
 return (pathBins.get(key(Math.floor(x/BS),Math.floor(z/BS)))??[]).reduce((d,line)=>Math.min(d,segDistance(x,z,line)),10);
}
function rawSample(x,z){
 let land=blendAt(x,z,(i,j)=>Number(dryTile(i,j)));
 if(land>.01&&land<.99){const dd=.14;land=.60*land+.10*(blendAt(x-dd,z,(i,j)=>Number(dryTile(i,j)))+blendAt(x+dd,z,(i,j)=>Number(dryTile(i,j)))+blendAt(x,z-dd,(i,j)=>Number(dryTile(i,j)))+blendAt(x,z+dd,(i,j)=>Number(dryTile(i,j))));}
 const forest=blendAt(x,z,(i,j)=>Number(tile(i,j)==='f'));
 const rock=blendAt(x,z,(i,j)=>Number(tile(i,j)==='m'));
 const sand=blendAt(x,z,(i,j)=>Number(tile(i,j)==='d'));
 const level=blendAt(x,z,(i,j)=>dryTile(i,j)?heightCell(i,j):0);
 const shore=blendAt(x,z,(i,j)=>Number(tile(i,j)==='r'));
 const path=islandRoadDistance(x,z);
 const rough=(noise(x,z)-.5)*.48*(1-(1-smooth(.15,1.05,path))*.92);
 const hills=.5+Math.pow(Math.max(0,level)/3,1.45)*7.2+rock*(.28+.4*noise(x,z))+rough;
 // A continuous contour sculpted from the original dry-cell mask. Open
 // centers stand above sea level; the former square edges become banks.
 const y=mix(ISLAND_SEA-.35,hills,smooth(.25,.84,land));
 return {land,forest,rock,sand,shore,level,path,y};
}
// Imported ladder tiles form contiguous north/south flights. Widen the
// grade transition only around those flights; all their original directed
// connections remain intact. Each flight runs right across its full span.
const groups=[];
for(const [i,j] of [...data.cleared.ladder].sort((a,b)=>a[0]-b[0]||a[1]-b[1])){
 const tail=groups.at(-1);
 if(tail&&tail.i===i&&tail.end+1===j)tail.end=j;
 else groups.push({i,start:j,end:j});
}
export const ISLAND_STAIRS=Object.freeze(groups.map(({i,start,end})=>{
 const first=cellPoint(i,start),last=cellPoint(i,end),x=first.x,z0=first.z-DZ*S*.65,z1=last.z+DZ*S*.65;
 const high=rawSample(x,z0).y,low=rawSample(x,z1).y,n=Math.max(6,Math.ceil((z1-z0)/.18),Math.ceil(Math.abs(high-low)/.21));
 return Object.freeze({x,z0,z1,high,low,n,half:.40});
}));
const stairAt=(x,z)=>ISLAND_STAIRS.find(s=>Math.abs(x-s.x)<=s.half&&z>=s.z0&&z<s.z1);
export function stairTread(s,i){
 const t=(Math.max(0,Math.min(s.n-1,i))+.5)/s.n;
 return mix(s.high,s.low,t)+.014;
}
export function islandSample(x,z){
 const t=rawSample(x,z);
 for(const s of ISLAND_STAIRS){
  if(Math.abs(x-s.x)>s.half+.48||z<s.z0||z>s.z1)continue;
  const along=clamp((z-s.z0)/(s.z1-s.z0)),cross=1-smooth(s.half*.91,s.half+.48,Math.abs(x-s.x));
  const ends=smooth(0,.10,along)*smooth(1,.90,along);
  t.y=mix(t.y,mix(s.high,s.low,along)-.15*ends,cross);
 }
 return t;
}
// Exact interpolation over the drawn triangles (including the bank); actor
// contact does not use an independent smoother that would float over slopes.
export function islandHeight(x,z){
 if(bridgeAt(x,z))return ISLAND_BRIDGE.y;
 const stair=stairAt(x,z);if(stair)return stairTread(stair,Math.floor((z-stair.z0)/(stair.z1-stair.z0)*stair.n));
 const [ox,oz]=ISLAND_ORIGIN,[sx,sz]=ISLAND_GRID;
 const i=Math.floor((x-ox)/sx),j=Math.floor((z-oz)/sz),a=ox+i*sx,b=oz+j*sz,u=(x-a)/sx,v=(z-b)/sz;
 const A=islandSample(a,b).y,C=islandSample(a+sx,b+sz).y;
 return u>=v?A*(1-u)+islandSample(a+sx,b).y*(u-v)+C*v:A*(1-v)+islandSample(a,b+sz).y*(v-u)+C*u;
}
export const islandIsBridge=bridgeAt;
function stepAllowed(ax,az,x,z,r=.16){
 if(!islandWalkable(x,z,r))return false;
 return stride(...toAtlas(ax,az),...toAtlas(x,z));
}
export function islandWalkable(x,z,r=.16){
 if(!Number.isFinite(x)||!Number.isFinite(z)||!Number.isFinite(r))return false;
 if(!openAt(x,z))return false;
 // The initial atlas uses a special one-cell bridge. Its original touch
 // mask is kept, and the visible deck handles its genuine horizontal area.
 const a=toAtlas(x,z);
 for(const [dx,dz] of [[r,0],[-r,0],[0,r],[0,-r]]){
  if(!openAt(x+dx,z+dz)||!stride(...a,...toAtlas(x+dx,z+dz)))return false;
 }
 return true;
}
export function stepIsland(p,dx,dz,len,obstacles){
 if(![p.x,p.z,dx,dz,len].every(Number.isFinite)||len<=0)return 0;
 const n=Math.max(1,Math.ceil(len/.065)),u=dx*len/n,v=dz*len/n;
 const ok=(x,z)=>stepAllowed(p.x,p.z,x,z)&&!obstacles?.blocks(p.x,p.z,x,z,.16);
 let d=0;
 for(let i=0;i<n;i++){
  let x=p.x+u,z=p.z+v;
  if(!ok(x,z)){if(u&&ok(x,p.z))z=p.z;else if(v&&ok(p.x,z))x=p.x;else break;}
  d+=Math.hypot(x-p.x,z-p.z);p.x=x;p.z=z;
 }
 return d;
}
const notes={
 home:'鬼灯村。懐かしい家並みが見える。',homePort:'海の入り江。穏やかな波が浜を洗っている。',
 shiomachi:'潮待村。潮の香りが風に混じっている。',kozuene:'梢音村。木々の葉がささやいている。',
 originalForest:'忘れの森。静かな緑が奥まで続いている。',falls:'龍神の滝。山から水が勢いよく流れ落ちている。',
 cave:'社西の洞窟。冷たい風が吹き出している。',hotspring:'月見の湯。湯けむりがほのかに漂う。',
 fox:'九尾の祠。はるか昔から祈りの場所だった。'
};
export function islandAction(p,face,clear){
 if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.z))return null;
 const dist=q=>Math.hypot(p.x-q.x,p.z-q.z);
 const candidates=Object.values(ISLAND_LANDMARKS).map(s=>[s,Math.min(...s.touch.map(dist),dist(s.at))])
 .filter(([s,d])=>face?markedReach(p,s.at,MARK_REACH.island,face,undefined,undefined,clear):d<(s.id==='shrine'?1.38:.72)).sort((a,b)=>a[1]-b[1]);
 const s=candidates[0]?.[0];if(!s)return null;
 if(s.id==='shrine')return {id:'island-mirror',label:'天妖の社へ',title:s.name,markerId:s.id,at:s.at};
 if(s.id==='tunnelEast'||s.id==='tunnelWest'){
  const other=s.id==='tunnelEast'?'tunnelWest':'tunnelEast';
  return {id:'island-tunnel',label:'山越えの洞窟を通る',title:s.name,markerId:s.id,at:s.at,destination:ISLAND_LANDMARKS[other].at,face:s.id==='tunnelEast'?[-1,0]:[0,1]};
 }
 return {id:'island-landmark',label:s.name,title:s.name,markerId:s.id,at:s.at,text:notes[s.id]};
}
export function islandPose(hero,ground,aspect){
 const narrow=aspect<.82,d=narrow?13.7:12.9,H=narrow?13.8:12.3,u=Math.sin(ISLAND_YAW),v=-Math.cos(ISLAND_YAW);
 return {eye:[hero.x-u*d,ground+H,hero.z-v*d],focus:[hero.x+u*3.0,ground-.28,hero.z+v*3.0],fov:narrow?43:41};
}
