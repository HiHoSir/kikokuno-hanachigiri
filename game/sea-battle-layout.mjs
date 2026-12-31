import {SEA_ENEMY_DEFS,SEA_ENEMY_DISPLAY,chooseSeaEnemy} from './sea-enemies.mjs?v=seaBattleTrial1';
import {INNER_SEA_LEVEL,innerHullClear,innerPortAt} from './inner-sea-route.mjs?v=coastalBoat1';
const SIDE=s=>s<0?-1:1;
export function boatLocal(boat,x,z,y){
 const c=Math.cos(boat.yaw),s=Math.sin(boat.yaw);
 return {x:boat.x+x*c+z*s,z:boat.z-x*s+z*c,y};
}
// Both actors stand in the open portions behind/in front of the benches.
// The enemy stays outside the gunwale at striking range, independent of
// the direction the hull was sailing. Shared bob is applied to both feet.
export function seaBattleAnchors(boat,side,time=0,kind=null){
 const s=SIDE(side),y=INNER_SEA_LEVEL+.015+.025*Math.sin(time*1.8)+.16;
 const hero=boatLocal(boat,0,-1.62,y),white=boatLocal(boat,-s*.04,1.65,y),enemy=boatLocal(boat,s*(kind==='waveOctopus'?1.75:kind==='flyingFish'?1.52:1.44),-1.62,INNER_SEA_LEVEL+(SEA_ENEMY_DISPLAY[kind]?.waterOffset??0));
 return {hero,white,enemy};
}
export function seaBattleCamera(boat,side,aspect){
 const s=SIDE(side),narrow=aspect<.8;
 const f=boatLocal(boat,s*(narrow?.48:.22),-.05,INNER_SEA_LEVEL+.94);
 // An oblique view from the opposite side of the attacker with ample
 // vertical space for the same narrow-screen command interface.
 const e=boatLocal(boat,-s*(narrow?3.2:5.1),narrow?-7.2:-3.0,INNER_SEA_LEVEL+(narrow?6.0:4.2));
 return {eye:[e.x,e.y,e.z],focus:[f.x,f.y,f.z],fov:narrow?50:37};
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
