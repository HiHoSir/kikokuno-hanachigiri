// One coordinate contract for the adopted world field. The established local
// maps retain their own coordinates, story flags and directed contact lines.
import * as M from './world-expedition-model.mjs?v=worldAtlasMain1';
import {walkingRoutes} from './map-transitions.mjs?v=eastHarborShell1';
import {crossedRoute} from './contact-line.mjs?v=contactLine1';
const l=id=>{const {x,z}=M.LANDMARKS.find(q=>q.id===id);return {x,z};};
const gate=(at,through,halfWidth,min)=>Object.freeze({at:Object.freeze(at),through:Object.freeze(through),halfWidth,min,back:Object.freeze({x:at.x-through[0]*2.05,z:at.z-through[1]*2.05})});
export const GATES=Object.freeze({
 'overland-return':gate(l('sawane'),[0,1],.80,0),
 'village-enter':gate(l('lake'),[0,-1],1.25,0),
 'far-bank':gate(M.DOCKS.lakeEast,[-1,0],1.0,1),
 'earth-enter':gate(l('earth'),[0,-1],1.25,1),
 'clay-enter':gate(l('clay'),[0,-1],.92,1),
 // Historical save anchor only: no production or prototype transition.
 'earth-north-enter':gate(M.artPoint(429,530),[0,1],.80,2),
 'earth-next':gate(M.artPoint(500,403),[0,-1],1.2,2),
});
export const ATLAS_START=GATES['overland-return'].back;
export const ATLAS_FAR_BANK=GATES['far-bank'].at;
export const ATLAS_CRACK=Object.freeze({...M.artPoint(480,462),r:1.4});
export const ATLAS_VISTA=Object.freeze({...M.artPoint(105,610),r:1.24});
export const ATLAS_HOME=l('homeShrine');
export const ATLAS_REPAIR_FOCUS=M.artPoint(464,446);
const toGate={'ridge-enter':'overland-return','village-exit':'village-enter','far-field':'far-bank','earth-return':'earth-enter','clay-return':'clay-enter','earthland-return':'earth-next'};
export function atlasRoutes(zone,progress={}){
 const routes=walkingRoutes(zone,progress).filter(r=>!['earth-east','earth-north-enter'].includes(r.id));
 // Historical atlas prototype only; production broad exploration never uses this gate.
 if(zone==='world'&&progress.lakeCrossed&&progress.earthResolved)routes.push({id:'earth-next',map:'windfield',position:{x:148.05,z:165},forward:[1,0],caption:'風鳴き橋への道',label:'風鳴き橋への道'});
 const title=s=>s?.replace('北東の大陸・フィールド','西の大地・フィールド').replace('北東の大陸・東の道','西の大地・湖の対岸');
 if(zone==='world')return Object.keys(GATES).flatMap(id=>{
  const r=routes.find(r=>r.id===id);if(!r)return [];
  const g=GATES[id];return [{...r,at:g.at,line:g.at,through:g.through,halfWidth:g.halfWidth,caption:title(r.caption)}];
 });
 return routes.map(r=>{
  if(r.id==='windfield-enter')return {...r,map:'windfield',position:{x:164,z:165}};
  if(r.map!=='world')return r;
  const g=GATES[toGate[r.id]];if(!g)return r;
  return {...r,position:g.back,forward:g.through.map(n=>-n),caption:title(r.caption)};
 });
}
export const atlasTransition=(zone,from,to,progress)=>crossedRoute(atlasRoutes(zone,progress),from,to);
export function atlasWalkable(x,z,r=.16,resolved=false){
 if(!Number.isFinite(x)||!Number.isFinite(z)||x<0||x>=M.WORLD_WIDTH||z<0||z>=M.WORLD_HEIGHT)return false;
 const stage=resolved?2:0;
 return [[0,0],[r,0],[-r,0],[0,r],[0,-r]].every(([a,b])=>M.canOccupy('foot',{x:x+a,z:z+b},stage));
}
export function walkAtlas(p,u,v,length,obstacles,resolved=false){
 const n=Math.max(1,Math.ceil(length/.12)),dx=u*length/n,dz=v*length/n;let moved=0;
 const ok=(x,z)=>atlasWalkable(x,z,.16,resolved)&&!obstacles?.blocks(p.x,p.z,x,z);
 for(let i=0;i<n;i++){let x=p.x+dx,z=p.z+dz;if(!ok(x,z)){if(dx&&ok(x,p.z))z=p.z;else if(dz&&ok(p.x,z))x=p.x;else break;}moved+=Math.hypot(x-p.x,z-p.z);Object.assign(p,{x,z});}
 return moved;
}
// Old saves are already validated in their own coordinate system. Translate
// via the closest known route rather than reusing incompatible metres.
const anchors=[
 [7.25,15.25,'overland-return',false],[8.46,17.15,'overland-return',false],[-2.2,-16.15,'village-enter',false],[-10.62,2.68,'vista',false],
 [16.35,-10.45,'far-bank',true],[43.4,-2.33,'earth-enter',true],[38,-13.45,'clay-enter',true],[47.65,-12.1,'earth-north-enter',true],[48.8,-8.15,'crack',true],[59.95,-10,'earth-next',true],
];
export function migrateWorldPosition(p,crossed=false,resolved=false){
 const far=crossed&&p.x>=11;
 const candidates=anchors.filter(([x,z,id,side])=>side===far&&(resolved||!['earth-next','earth-north-enter'].includes(id)));
 const [x,z,id]=candidates.sort((a,b)=>Math.hypot(p.x-a[0],p.z-a[1])-Math.hypot(p.x-b[0],p.z-b[1]))[0];
 const base=id==='vista'?ATLAS_VISTA:id==='crack'?ATLAS_CRACK:GATES[id].back;
 const q={x:base.x+Math.max(-4,Math.min(4,p.x-x)),z:base.z+Math.max(-4,Math.min(4,p.z-z))};
 return atlasWalkable(q.x,q.z,.16,resolved)?q:{x:base.x,z:base.z};
}
