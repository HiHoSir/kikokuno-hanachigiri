import {KYUBI_POSITION,kyubiFootBlocked} from './kyubi-shell-event.mjs?v=fieldAudit1';
import {markedReach,markerNear,MARK_REACH} from './interaction-range.mjs?v=fieldAudit1';
import {crossesLine} from './contact-line.mjs?v=contactLine1';
import {SHIROTAE_POSITION} from './tenyo-shirotae-story.mjs?v=fieldAudit1';
// Canonical route from shrine-study/layout.json: X unchanged; original Z *1.6.
// Returning from the water gate, the camera looks SOUTH, opposite Hanamusubi.
import {ISLAND_GATE} from './hanagasumino-return.mjs?v=fieldAudit1';
const freeze=Object.freeze;
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
export const SHRINE_YAW=Math.PI;
export const SHRINE_WATER=0;
export const SHRINE_GATES=freeze([
 freeze({id:'water',x:0,z:-4.71*1.6,post:1.57,r:.26,y:.43,height:4.13,span:2.8}),
 freeze({id:'outer',x:0,z:5.27*1.6,post:1.16,r:.199,y:.25,height:2.84,span:2.08})
]);
export const SHRINE_START=freeze({x:0,z:-6.32,face:freeze([0,1])});
export const SHRINE_ENTRY=freeze({x:0,z:11.27,face:freeze([0,-1])});
export const SHRINE_EXIT=freeze({x:0,z:12.25});
export const SHRINE_LIGHTS=freeze([
 [-2.42,5.40,1.03],[2.44,5.35,1.04],[-1.93,1.39,.88],[1.95,1.43,.88],
 [-1.81,-.75,.78],[1.83,-.72,.78],[-1.46,-4.12,.72],[1.46,-4.12,.72],
 [-2.19,-5.01,.53],[2.18,-4.99,.53],[-3.94,-5.47,.82],[3.84,-5.64,.84],
 [-6.22,-8.68,.79],[5.94,-9.31,.88],[-2.16,-.12,.89],[2.14,-.14,.89],
 [-2.24,-2.38,.83],[2.23,-2.4,.83]
].map(([x,z,k])=>freeze({x,z:z*1.6,k})));
export const SHRINE_FALLS=freeze([
 [-5.48,-6.52,3.38,.61],[-3.89,-9.91,5.1,.55],[.40,-13.24,5.35,1.26],
 [5.41,-7.66,3.87,.66],[3.72,-11.68,4.62,.45]
].map(([x,z,y,w])=>freeze({x,z:z*1.6,y,w})));
// The five original waterfalls remain behind the water gate. Two smaller
// side springs reveal the enclosing ravine from the reverse (southward) view.
export const SHRINE_SIDE_SPRINGS=freeze([
 freeze({x:-4.35,z:.2,y:3.64,w:.92,side:-1}),
 freeze({x:4.48,z:2.75,y:4.25,w:1.12,side:1})
]);
export const SHRINE_SACRED_TREES=freeze([
 freeze({x:-4.30,z:6.95,sy:10.8,angle:.28}),
 freeze({x:4.50,z:9.6,sy:11.3,angle:2.92})
]);
// Restored original trial's wide shallow court (logical Z before 1.6x stretch).
export function shrineShallowHalf(z){const q=z/1.6;return 1.22+.46*Math.exp(-((q-1.6)**2)*.095)+.24*smooth(3.45,5.2,q)-.24*smooth(2.0,3.65,-q)+.06*Math.sin(q*1.28)+.77*Math.exp(-((q+.95)**2)/.94);}
export const shrineShallowWidth=z=>Math.max(2.12*smooth(3.2,4.4,z),1.02+.32*(1-smooth(2.0,4.7,Math.abs(z+5.2))),shrineShallowHalf(z));
export const shrineShore=x=>(5.01-.51*smooth(1.7,3.9,Math.abs(x))+.16*Math.sin(x*2.1))*1.6;
export const shrinePathWidth=z=>1.04+.12*Math.sin(z*.59)+.31*(1-smooth(2.0,4.7,Math.abs(z+5.2)))+.36*Math.exp(-(((z+1.52)/1.65)**2));
const shoreWidth=(x,z)=>5.3+.52*Math.sin(z*.40)+.25*Math.cos(z*.69)+.32*Math.sin(z*.29+(x<0?.3:2.4));
export function shrineTerrain(x,z){
 const side=Math.abs(x),shore=shoreWidth(x,z),south=Math.max(smooth(shrineShore(x)-.65,shrineShore(x)+.48,z),smooth(3.5,5.2,z)*smooth(2.42,3.72,side));
 const noise=.105*Math.sin(x*1.23+z*.52)+.065*Math.cos(x*2.05-z*.51);
 const bank=smooth(shore-.7,shore+1.6,side);
 const cliff=smooth(shore+.15,shore+2.7,side);
 const rockBelt=(2.5+.85*Math.sin(z*.34+(x<0?.4:1.8))**2+.6*Math.cos(z*.64+side*.83)**2);
 const ridge=bank*(1.15+1.35*smooth(shore+1,shore+5,side)+.55*Math.sin(z*.53+side*.8)**2)
   +cliff*rockBelt+smooth(shore+3.0,shore+9,side)*(2.4+1.45*Math.cos(z*.17+x*.2)**2);
 // An irregular, shallow stone causeway, with a broad paved plaza at the inner gate.
 const pathWidth=shrinePathWidth(z);
 const path=1-smooth(pathWidth,pathWidth+.58,side);
 const deep=-.46+noise*.32-1.10*smooth(1.65,4.6,side);
 const bed=mix(deep,-.125+noise*.08,1-smooth(shrineShallowWidth(z),shrineShallowWidth(z)+.54,side));
 const ground=mix(bed,.44+noise*.48,south);
 const stone=mix(-.115,.42,south)+.013*Math.sin(z*.90);
 let y=mix(ground,stone,path)+ridge;
 // The visible forest continues past the field exit into a raised, irregular saddle.
 const southRidge=smooth(13,26,z);
 y+=southRidge*(2.25+2.5*Math.sin(x*.24+.65)**2+.85*Math.cos(x*.31-z*.18));
 const north=smooth(-13,-20,z);
 y+=north*(.44+1.9*smooth(4,9,side));
 const wet=1-smooth(-.16,.32,y);
 return {y,path,bank,cliff,wet,south};
}
// The bottom mesh is sampled on this exact grid. Contact matches visible triangles.
export const SHRINE_GRID=.25,SHRINE_BOUNDS=freeze({x0:-18,x1:18,z0:-25,z1:31});
export function shrineHeight(x,z){
 const {x0,z0}=SHRINE_BOUNDS,s=SHRINE_GRID,i=Math.floor((x-x0)/s),j=Math.floor((z-z0)/s);
 const a=x0+i*s,b=z0+j*s,u=(x-a)/s,v=(z-b)/s;
 const A=shrineTerrain(a,b).y,C=shrineTerrain(a+s,b+s).y;
 return u>=v?A*(1-u)+shrineTerrain(a+s,b).y*(u-v)+C*v:A*(1-v)+shrineTerrain(a,b+s).y*(v-u)+C*u;
}
export function shrineWalkable(x,z,r=.16,includeShirotae=true,includeKyubi=false){
 if(![x,z,r].every(Number.isFinite)||z < -8.54+r||z>12.75-r)return false;
 const width=z<shrineShore(x)-.2?shrineShallowWidth(z):2.12;
 if(Math.abs(x)>width-r)return false;
 if(includeKyubi&&kyubiFootBlocked(x,z,r))return false;
 if(includeShirotae&&Math.hypot(x-SHIROTAE_POSITION.x,z-SHIROTAE_POSITION.z)<SHIROTAE_POSITION.r+r)return false;
 for(const g of SHRINE_GATES)for(const side of [-1,1]){
  if(Math.hypot(x-side*g.post,z-g.z)<g.r+.14+r)return false;
 }
 for(const l of SHRINE_LIGHTS)if(Math.hypot(x-l.x,z-l.z)<.24*l.k+r)return false;
 return true;
}
export function stepShrine(p,dx,dz,len,obstacles,includeShirotae=true){
 if(![p.x,p.z,dx,dz,len].every(Number.isFinite)||len<=0)return 0;
 const n=Math.max(1,Math.ceil(len/.065)),u=dx*len/n,v=dz*len/n;
 const ok=(x,z)=>shrineWalkable(x,z,.16,includeShirotae)&&!obstacles?.blocks(p.x,p.z,x,z,.16);
 let d=0;
 for(let i=0;i<n;i++){
  let x=p.x+u,z=p.z+v;
  if(!ok(x,z)){if(u&&ok(x,p.z))z=p.z;else if(v&&ok(p.x,z))x=p.x;else break;}
  d+=Math.hypot(x-p.x,z-p.z);p.x=x;p.z=z;
 }
 return d;
}
export function shrinePose(p,ground,aspect,fov=44){
 const narrow=aspect<.75,d=narrow?5.9:5.15;
 // South-facing follow, not a rotating or fixed overview camera. The center
 // line gives the gate posts space on both sides and keeps the route ahead.
 const x=p.x*.74-.24,z=p.z-d,y=ground+(narrow?3.45:3.12);
 return {eye:[x,y,z],focus:[x*.68,ground+.48,p.z+3.45],fov:narrow?Math.max(fov,49):fov};
}
export const shrineMarkers=(p,includeShirotae=true,includeKyubi=false)=>[...(includeKyubi&&markerNear(p,KYUBI_POSITION,KYUBI_POSITION.talkRadius)?['kyubi']:[]),...(markerNear(p,SHRINE_GATES[0],MARK_REACH.shrine)?['water-gate']:[]),...(includeShirotae&&markerNear(p,SHIROTAE_POSITION,SHIROTAE_POSITION.talkRadius)?['shirotae']:[])];
export function shrineAction(p,face,includeShirotae=true,includeKyubi=false,clear){
 if(includeKyubi&&markerNear(p,KYUBI_POSITION,KYUBI_POSITION.talkRadius))return {id:'tenyo-kyubi',label:'九尾と話す',title:'九尾'};
 if(includeShirotae&&Math.hypot(p.x-SHIROTAE_POSITION.x,p.z-SHIROTAE_POSITION.z)<=SHIROTAE_POSITION.talkRadius)return {id:'tenyo-shirotae',label:'白妙と話す',title:'白妙'};
 if(markedReach(p,SHRINE_GATES[0],MARK_REACH.shrine,face,1.65,{x:0,z:SHRINE_GATES[0].z+.12},clear))return {id:'tenyo-mirror',label:'水上門',title:'水上門'};
 return null;
}
// The island is still authored for a later chapter. At this point of the
// journey, returning to the mainland through the water gate is the only exit.
export const SHRINE_TURN_BACK_LINE='……まだやることが残ってる。今は帰るわけにはいかない。';
export function shrineCrossing(a,b){
 if(crossesLine(a,b,SHRINE_EXIT,[0,1],2.12))
  return {id:'tenyo-turn-back',target:{x:Math.max(-1.12,Math.min(1.12,b.x)),z:SHRINE_EXIT.z-1.65},dialogue:[['緋月',SHRINE_TURN_BACK_LINE]]};
 return null;
}

export function islandShrineCrossing(a,b){
 if(crossesLine(a,b,ISLAND_GATE,[-1,0],.43))
  return {map:'tenyo',position:SHRINE_ENTRY,forward:SHRINE_ENTRY.face,caption:'天妖の社'};
 return null;
}

