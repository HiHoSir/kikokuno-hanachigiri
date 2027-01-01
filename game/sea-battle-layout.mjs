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
// Camera is viewed nearly along the hull so Hizuki cannot cover the foe.
// Use identical framing on either bearing (including the screen-right HUD).
const seaCameraCache=new Map();
function fitSeaCamera(side,aspect,kind){
 const s=SIDE(side),narrow=aspect<.8,fov=narrow?46:37;
 const local={x:0,z:0,yaw:0},anchors=seaBattleAnchors(local,s,0,kind);
 const E=Object.values(anchors).flatMap((p,i)=>{const r=i===2?(kind==='waveOctopus'?.80:.60):.34,h=i===2?1.50:1.64;return [-r,r].flatMap(x=>[-r,r].flatMap(z=>[0,h].map(y=>[p.x+x,p.y+y,p.z+z])));});
 const dot=(a,b)=>a.reduce((n,v,i)=>n+v*b[i],0),add=(a,b,k=1)=>a.map((v,i)=>v+b[i]*k),norm=a=>a.map(v=>v/Math.hypot(...a));
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 // The slightly oblique bow view separates the two opponents horizontally,
 // and the higher viewpoint keeps Shirotae in her own patch of screen.
 const forward=norm([s*.18,-.48,1]),right=norm(cross(forward,[0,1,0])),up=norm(cross(right,forward));
 const window=narrow?[-.91,.91,.025,.92]:[-.91,.28,-.86,.91];
 const center=[(window[0]+window[1])/2,(window[2]+window[3])/2],tan=Math.tan(fov*Math.PI/360);
 let focus=[s*.48,INNER_SEA_LEVEL+.80,-.25],distance=narrow?8.5:6.9,eye;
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
 return {eye,focus,fov};
}
export function seaBattleCamera(boat,side,aspect,kind=null){
 const key=[SIDE(side),aspect.toFixed(4),kind].join(':');
 if(!seaCameraCache.has(key)){if(seaCameraCache.size>=32)seaCameraCache.clear();seaCameraCache.set(key,fitSeaCamera(side,aspect,kind));}
 const pose=seaCameraCache.get(key),world=([x,y,z])=>{const p=boatLocal(boat,x,z,y);return [p.x,p.y,p.z];};
 return {eye:world(pose.eye),focus:world(pose.focus),fov:pose.fov};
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
