import {SEA_ENEMY_DEFS,SEA_ENEMY_DISPLAY,chooseSeaEnemy} from './sea-enemies.mjs?v=seaBattle1';
import {INNER_SEA_LEVEL,innerHullClear,innerPortAt} from './inner-sea-route.mjs?v=coastalBoat1';
const SIDE=s=>s<0?-1:1;
export function boatLocal(boat,x,z,y){
 const c=Math.cos(boat.yaw),s=Math.sin(boat.yaw);
 return {x:boat.x+x*c+z*s,z:boat.z-x*s+z*c,y};
}
// Both actors stand in the open portions behind/in front of the benches.
// The enemy stays outside the gunwale beyond the physical blade reach, independent of
// the direction the hull was sailing. Shared bob is applied to both feet.
export function seaBattleAnchors(boat,side,time=0,kind=null){
 const s=SIDE(side),y=INNER_SEA_LEVEL+.015+.025*Math.sin(time*1.8)+.16;
 const hero=boatLocal(boat,0,-1.62,y),white=boatLocal(boat,-s*.04,1.65,y),enemy=boatLocal(boat,s*(kind==='waveOctopus'?4.05:kind==='flyingFish'?4.4:kind==='seaJelly'?4.15:3.8),-1.62,INNER_SEA_LEVEL+(SEA_ENEMY_DISPLAY[kind]?.waterOffset??0));
 return {hero,white,enemy};
}
// Fit the crew and the opponent to the unobscured part of the real HUD.
// Look over Hizuki's shoulder along his attack direction, not along the hull.
// Use the optical centre shift instead of physically moving the camera sideways
// to reserve the same HUD area irrespective of which side the foe is on.
const seaCameraCache=new Map();
function fitSeaCamera(side,aspect,kind,tilt=null,along=null){
 const s=SIDE(side),narrow=aspect<.8,fov=narrow?59:43;
 const local={x:0,z:0,yaw:0},anchors=seaBattleAnchors(local,s,0,kind);
 const E=Object.values(anchors).flatMap((p,i)=>{const r=i===2?(kind==='waveOctopus'?.80:.60):.34,h=i===2?1.50:1.64;return [-r,r].flatMap(x=>[-r,r].flatMap(z=>[0,h].map(y=>[p.x+x,p.y+y,p.z+z])));});
 const dot=(a,b)=>a.reduce((n,v,i)=>n+v*b[i],0),add=(a,b,k=1)=>a.map((v,i)=>v+b[i]*k),norm=a=>a.map(v=>v/Math.hypot(...a));
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 // Stern-side oblique view keeps the hero's back central and the foe beyond.
 // The portrait pitch also exposes gunwale and waterline instead of hiding the foe.
 const forward=norm([s*.86,tilt??(narrow?-.54:-.32),along??(narrow?.45:.51)]),right=norm(cross(forward,[0,1,0])),up=norm(cross(right,forward));
 const window=narrow?[-.91,.91,.025,.92]:[-.595,.595,-.86,.91];
 const center=[(window[0]+window[1])/2,(window[2]+window[3])/2],tan=Math.tan(fov*Math.PI/360);
 let focus=[s*.48,INNER_SEA_LEVEL+.80,-.25],distance=narrow?6.5:4.5,eye;
 for(let i=0;i<14;i++){
  eye=add(focus,forward,-distance);
  const p=E.map(v=>{const d=add(v,eye,-1),z=dot(d,forward);return [dot(d,right)/(z*tan*aspect),dot(d,up)/(z*tan)];});
  const bounds=[Math.min(...p.map(v=>v[0])),Math.max(...p.map(v=>v[0])),Math.min(...p.map(v=>v[1])),Math.max(...p.map(v=>v[1]))];
  const mx=(bounds[0]+bounds[1])/2,my=(bounds[2]+bounds[3])/2;
  const ratio=Math.max((bounds[1]-bounds[0])/(window[1]-window[0]),(bounds[3]-bounds[2])/(window[3]-window[2]));
  focus=add(add(focus,right,(mx-center[0])*distance*tan*aspect),up,(my-center[1])*distance*tan);
  if(ratio>.96)distance*=Math.max(1.025,ratio*1.05);
  if(ratio<=.96&&Math.abs(mx-center[0])<.002&&Math.abs(my-center[1])<.002)break;
 }
 eye=add(focus,forward,-distance);
 return {eye,focus,fov,shiftX:narrow?0:-.315};
}
function poseFor(boat,side,aspect,kind,tilt=null,along=null){
 const key=[SIDE(side),aspect.toFixed(4),kind,tilt,along].join(':');
 if(!seaCameraCache.has(key)){if(seaCameraCache.size>=64)seaCameraCache.clear();seaCameraCache.set(key,fitSeaCamera(side,aspect,kind,tilt,along));}
 const pose=seaCameraCache.get(key),world=([x,y,z])=>{const p=boatLocal(boat,x,z,y);return [p.x,p.y,p.z];};
 return {eye:world(pose.eye),focus:world(pose.focus),fov:pose.fov,shiftX:pose.shiftX};
}
export function seaCameraClearance(pose,anchors,height){
 let clearance=Infinity;
 const [ex,ey,ez]=pose.eye;
 for(const a of Object.values(anchors)){
  const n=Math.ceil(Math.hypot(a.x-ex,a.z-ez)/.20);
  // Keep the visible lower body, plus a near-plane margin, clear of actual terrain.
  // The lower portions of sea enemy models are underwater by design.
  const y=Math.max(INNER_SEA_LEVEL+.02,a.y+.1);
  for(let i=0;i<=n;i++){
   const t=i/n,x=ex+(a.x-ex)*t,z=ez+(a.z-ez)*t,Y=ey+(y-ey)*t;
   clearance=Math.min(clearance,Y-height(x,z));
   if(clearance<-.02)return clearance;
  }
 }
 return clearance;
}
export function seaBattleCamera(boat,side,aspect,kind=null,height=null){
 const nominal=poseFor(boat,side,aspect,kind);
 if(!height)return nominal;
 const anchors=seaBattleAnchors(boat,side,0,kind);
 // Use once when entering battle or rotating the display. Nominal shoulder
 // pose wins unless the terrain geometry makes it impossible.
 if(seaCameraClearance(nominal,anchors,height)>=0)return nominal;
 const candidates=[[-.68,.45],[-.72,-.45],[-1,.51],[-1,-.51],[-1.35,.65],[-1.35,-.65],[-1.85,.51],[-1.85,-.51],[-2.5,.45],[-2.5,-.45],[-3.8,.45],[-3.8,-.45]];
 let best=nominal,score=seaCameraClearance(nominal,anchors,height);
 for(const [tilt,along] of candidates){
  const p=poseFor(boat,side,aspect,kind,tilt,along),q=seaCameraClearance(p,anchors,height);
  if(q>=0)return p;
  if(q>score){best=p;score=q;}
 }
 return best;
}

export function seaBattleSite(boat,terrain,{landing=false,random=Math.random,kind=null,partySize=2}={}){
 if(landing||!innerHullClear(boat,terrain,partySize)||innerPortAt(boat,terrain,partySize))return null;
 const enemy=kind&&SEA_ENEMY_DEFS[kind]?kind:chooseSeaEnemy(boat,random);
 const sides=random()<.5?[-1,1]:[1,-1],r=SEA_ENEMY_DEFS[enemy].radius;
 for(const side of sides){
  const a=seaBattleAnchors(boat,side,0,enemy),p=a.enemy;
  if(![[0,0],[r,0],[-r,0],[0,r],[0,-r]].every(([dx,dz])=>{
   const t=terrain({x:p.x+dx,z:p.z+dz});return t?.kind==='sea'&&!t.bridge&&!t.blockedRock&&!t.reef&&t.y<INNER_SEA_LEVEL-.15;
  }))continue;
  return {id:'sea-random-'+enemy,enemy,zone:'world',x:p.x,z:p.z,waterY:p.y,sea:true,side,repeatable:true};
 }
 return null;
}
// Actual archived in-place slash has a small step. Center its complete
// foot envelope on the aft deck rather than scaling or warping a character.
export function katanaFootCenter(bank,frame){
 let y=Infinity,min=Infinity,max=-Infinity,base=frame*bank.width;
 for(let i=1;i<bank.width;i+=3)y=Math.min(y,bank.data[base+i]*bank.scale);
 for(let i=0;i<bank.width;i+=3)if(bank.data[base+i+1]*bank.scale<y+.12){const z=bank.data[base+i+2]*bank.scale;min=Math.min(min,z);max=Math.max(max,z);}
 return {min,max};
}
export const seaKatanaOffset=({min,max})=>-(min+max)/2;
// Preserve the existing battle impact beat; map that beat exactly to the
// short sword clip's contact pose instead of the aerial attack pose.
export function seaMeleeClock(elapsed,impact=755,length=1720){
 const t=Math.max(0,Math.min(length,elapsed));
 return t<=impact?850*t/impact:850+(1540-850)*(t-impact)/(length-impact);
}
