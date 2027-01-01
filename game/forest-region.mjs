import {FOREST_TIDE_COVE} from './inner-detours.mjs?v=coastShoulder1';
import {FOREST_ACCESS,forestAccessNear,sacredFieldScale} from './forest-local-field-site.mjs?v=forestDungeon1';
// Shizukumori — approved geography and route sheet, atlas metres only.
// Keep the original coast. Interior relief, road grades, stream and footbridge
// are sampled by rendering and walking, not painted onto a different island.
import {futureIslandTerrain} from './world-island-outlines.mjs?v=woodworkVillage1';
const pt=(x,z,y)=>Object.freeze({x,z,y}),route=rows=>Object.freeze(rows.map(q=>pt(...q)));
export const FOREST_ROUTES=Object.freeze([
 route([[261.36,55.03,1.02],[267,57,1.35],[270,64,1.70],[276,71,2.4],[283,80,2.8],[292,84,2.1],[298,82,1.8],[306.80,82.98,1.3]]),
 route([[267,57,1.35],[273,51,2.3],[281,45,3.5],[288,48,3.1],[286,55,2.8],[281,61,2.2],[270,64,1.7]]),
 route([[281,45,3.5],[286,40,4.4],[293,39,4.7]]),
 route([[286,55,2.8],[288.8,53.8,2.4],[291,52.7,2.0],[292.3,52.4,1.95]])
]);
export const FOREST_SITES=Object.freeze({
 village:pt(267,57,1.35),falls:pt(281,45,3.5),hermit:pt(293,39,4.7),junction:pt(270,64,1.70),
 clearing:pt(292,84,2.1),eastPort:pt(306.8,82.98,1.3)
});
export const FOREST_WARAJI=Object.freeze({
 id:'rare-waraji-spirit',rumor:'waraji-rumor',shrine:pt(293.4,50.6,2.0),basin:pt(294.7,51.5,1.9),
 trigger:pt(289.3,53.65,2.3),enemy:pt(292.3,52.4,1.95),
 torii:Object.freeze([{x:290.55,z:52.0},{x:290.97,z:54.35}])
});
export function warajiEncounter(p,handled=[]){
 const s=FOREST_WARAJI;
 if(!handled.includes(s.rumor)||handled.includes(s.id)||Math.hypot(p.x-s.trigger.x,p.z-s.trigger.z)>1.0)return null;
 return {id:s.id,enemy:'warajiSpirit',zone:'world',x:s.enemy.x,z:s.enemy.z,repeatable:false};
}
export const FOREST_STREAM=Object.freeze({width:1.03,fallIndex:2,points:route([[284,34.5,6.2],[283.5,39,5.8],[283.5,40.7,5.1],[283.5,41.1,3.2],[285,44.5,2.9],[288.5,46.2,2.7],[295,48.3,1.3],[299,50,.1],[303,50.5,-.3]])});
const clamp=v=>Math.max(0,Math.min(1,v)),smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t);};
const dist=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z);
function closest(p,a,b){const dx=b.x-a.x,dz=b.z-a.z,t=clamp(((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz||1));return {d:Math.hypot(p.x-a.x-dx*t,p.z-a.z-dz*t),t,level:a.y+(b.y-a.y)*t};}
const roads=[...FOREST_ROUTES.flatMap(path=>path.slice(1).map((b,i)=>[path[i],b])),...FOREST_ACCESS.map(g=>[{...g.from,y:g.level},{...g.field,y:g.level}])];
export function forestRoadAt(x,z){let best={d:Infinity,level:0};for(const [a,b] of roads){const q=closest({x,z},a,b);if(q.d<best.d)best=q;}return best;}
export const FOREST_BRIDGE=Object.freeze({at:pt(283.92857142857144,42.07142857142857,4.027142857142857),ux:Math.SQRT1_2,uz:-Math.SQRT1_2,halfLength:2.85,halfWidth:1.18,slope:.9/Math.hypot(5,5)});
export function forestBridgeCoordinates(p){const b=FOREST_BRIDGE,dx=p.x-b.at.x,dz=p.z-b.at.z;return {along:dx*b.ux+dz*b.uz,side:-dx*b.uz+dz*b.ux};}
export function forestBridgeAt(p,r=0){const b=FOREST_BRIDGE,q=forestBridgeCoordinates(p);return Math.abs(q.along)<=b.halfLength-r&&Math.abs(q.side)<=b.halfWidth-r;}
export const forestBridgeHeight=p=>FOREST_BRIDGE.at.y+FOREST_BRIDGE.slope*forestBridgeCoordinates(p).along;
export function forestStreamAt(x,z){
 let best={d:Infinity,level:0,index:0};
 const ps=FOREST_STREAM.points;
 for(let i=1;i<ps.length;i++){const q=closest({x,z},ps[i-1],ps[i]);if(q.d<best.d)best={...q,index:i-1};}
 return best;
}
const hills=[[283.5,36.6,6.0,7,6],[295,40,4.6,8,9],[273,63,4.0,7,11],[279,84,5.1,10,9],[297,91,3.6,8,7]];
const gauss=(x,z,[a,b,h,u,v])=>h*Math.exp(-((x-a)**2/u**2+(z-b)**2/v**2));
// Clear the actual line of sight at the two authored inspection points
// from the existing fixed world camera; do not adjust its pose or FOV.
export function forestScenicClearance(p){
 if(forestAccessNear(p.x,p.z))return true;
 // Let the small beach treasure be found from its actual approach. Keep the
 // inland canopy rather than widening a production road to the detour.
 const c=FOREST_TIDE_COVE.chest,dx=p.x-c.x,dz=p.z-c.z,along=dx*.38+dz*.924,side=-dx*.924+dz*.38;
 if(dist(p,c)<1.55||along>-.5&&along<4.1&&Math.abs(side)<.9+along*.23)return true;
 if(dist(p,FOREST_WARAJI.shrine)<2.6||dist(p,FOREST_WARAJI.trigger)<2.05)return true;
 if(dist(p,FOREST_SACRED.tree)<5.6*sacredFieldScale||dist(p,FOREST_SACRED.shrine)<1.8)return true;
 return [FOREST_SITES.falls,FOREST_SITES.clearing,FOREST_SITES.junction,FOREST_SITES.village,FOREST_SITES.eastPort].some(a=>{
  const dx=p.x-a.x,dz=p.z-a.z,along=dx*.38+dz*.924,side=-dx*.924+dz*.38;
  const sacred=a===FOREST_SITES.clearing;return along>-.5&&along<(sacred?9.2:6.6)&&Math.abs(side)<(sacred?3.3:1.35)+along*.23;
 });
}
export const FOREST_SACRED=Object.freeze({tree:pt(292.3,79.8,0),shrine:pt(296.85,79.9,0),trunkRadius:2.65,shrineWidth:1.05,shrineDepth:.80,
 roots:Object.freeze(Array.from({length:10},(_,i)=>{const angle=i*Math.PI/5+.12+.08*Math.sin(i*2.7),south=Math.sin(angle)>.4;return Object.freeze({angle,length:south?2.72:3.38+.32*Math.sin(i*1.8)**2,width:.44+.12*Math.sin(i*2.8)**2});}))
});
// Shared authored geometry for the spring and water-side rocks: the
// renderer and walking collision both consume these same sites.
export const FOREST_WATER_ROCKS=Object.freeze((()=>{
 const rocks=[],stream=FOREST_STREAM.points;
 for(let i=0;i<14;i++){
  const a=stream[Math.min(stream.length-2,1+Math.floor(i/2))],b=stream[Math.min(stream.length-1,2+Math.floor(i/2))],dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz)||1,side=i%2?1:-1,x=a.x+(b.x-a.x)*.48+side*dz/L*1.25,z=a.z+(b.z-a.z)*.48-side*dx/L*1.25;
  if(forestRoadAt(x,z).d<1.85)continue;
  const r=.45+.30*Math.sin(i*1.8)**2;rocks.push({x,z,sx:r,sy:r*.68,sz:r*.82,kind:'moss',angle:i*.8,tone:.89,sink:.07});
 }
 const src=stream[0];
 for(const [dx,dz,r] of [[-1.05,-.25,.95],[1.06,-.10,.82],[.15,-1.15,.82]])rocks.push({x:src.x+dx,z:src.z+dz,sx:r,sy:r*.80,sz:r*.86,kind:'moss',angle:r*4,tone:.91,sink:.08});
 return rocks.map(Object.freeze);
})());
export const FOREST_SHRINE_LANTERN=Object.freeze({x:FOREST_SACRED.shrine.x+1.42,z:FOREST_SACRED.shrine.z+.69,width:.49,depth:.47});
export function forestLandmarkBlocks(p,r=0){
 const w=FOREST_WARAJI;
 if(Math.abs(p.x-w.shrine.x)<.87+r&&Math.abs(p.z-w.shrine.z)<.67+r||dist(p,w.basin)<.52+r||w.torii.some(q=>dist(p,q)<.17+r))return true;
 const l=FOREST_SHRINE_LANTERN;
 if(Math.abs(p.x-l.x)<l.width*.5+r&&Math.abs(p.z-l.z)<l.depth*.5+r)return true;
 for(const rock of FOREST_WATER_ROCKS){
  const dx=p.x-rock.x,dz=p.z-rock.z;
  if(Math.abs(dx)>1.2*rock.sx+r||Math.abs(dz)>1.2*rock.sx+r)continue;
  const c=Math.cos(rock.angle),s=Math.sin(rock.angle);
  if(Math.hypot((dx*c-dz*s)/(rock.sx*.83+r),(dx*s+dz*c)/(rock.sz*.73+r))<1)return true;
 }
 const q=FOREST_SACRED;if(dist(p,q.tree)<q.trunkRadius*sacredFieldScale+r||Math.abs(p.x-q.shrine.x)<q.shrineWidth+r&&Math.abs(p.z-q.shrine.z)<q.shrineDepth+r)return true;
 return q.roots.some(k=>{const a={x:q.tree.x+Math.cos(k.angle)*1.9*sacredFieldScale,z:q.tree.z+Math.sin(k.angle)*1.9*sacredFieldScale},b={x:q.tree.x+Math.cos(k.angle)*k.length*sacredFieldScale,z:q.tree.z+Math.sin(k.angle)*k.length*sacredFieldScale};const hit=closest(p,{...a,y:0},{...b,y:0});return hit.d<k.width*sacredFieldScale*(.79-.42*hit.t)+r;});
}
export function forestRegionTerrain(x,z,o=futureIslandTerrain(x,z)){
 if(o?.outlineIsland!=='forest')return null;
 if(o.kind==='sea')return {...o,region:'forest'};
 const p={x,z},r=forestRoadAt(x,z),stream=forestStreamAt(x,z);
 const clearing=Math.min(dist(p,FOREST_SITES.village)/1.35,dist(p,FOREST_SITES.clearing)/1.15,dist(p,FOREST_SITES.hermit));
 const path=Math.max(1-smooth(1.35,4.5,r.d),1-smooth(1.9,4.5,clearing));
 const height=.8+.35*Math.sin(x*.27+z*.08)+.24*Math.cos(z*.33-x*.15)+hills.reduce((sum,h)=>sum+gauss(x,z,h),0);
 let y=-.3+(height+.3)*smooth(0,4,o.shore);
 y=y*(1-path)+r.level*path;
 // Cut the actual stream bed into the same terrain mesh. Adjacent banks
 // meet the surface; the short drop is a real steep rock face.
 const w=FOREST_STREAM.width;
 if(stream.d<w+2.0){
  const d=stream.d,blend=1-smooth(w*.72,w+2.0,d),bed=stream.level-.38+.22*smooth(w*.5,w,d);
  const bank=stream.level+.18+.32*smooth(w,w+1.25,d);
  y=y*(1-blend)+bed*blend;if(d>w*.95&&d<w+1.1)y=Math.max(y,bank);
 }
 const water=stream.d<w*.90,road=Math.min(r.d,Math.max(0,clearing-.9));
 const pressed=1-smooth(.85,2.45,r.d),clearance=1-smooth(2.0,4.1,clearing);
 const forest=(.87+.12*Math.sin(x*.19+z*.23)**2)*(1-Math.max(pressed,clearance))*smooth(.75,3.5,o.shore)*smooth(w+.1,w+2.0,stream.d);
 return {...o,region:'forest',kind:water?'river':'land',water:water?stream.level:undefined,y,road,forest,bridge:forestBridgeAt(p),crack:0,ridge:0,ravine:0};
}
