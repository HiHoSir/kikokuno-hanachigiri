import {BODY_RADIUS,diskHits,supportsDisk} from '../contact.mjs';
export const UPPER=1.96, TURN=.91, R=BODY_RADIUS;
export const ranges={
 ground:{x0:-6.35,x1:6.28,z0:-5.05,z1:5.42},
 terrace:{x0:-6.07,x1:6.04,z0:-4.68,z1:.17},
 apron:{x0:-.83,x1:6.04,z0:.17,z1:2.22},
 flightA:{x0:-5.13,x1:-3.88,z0:2.11,z1:4.32},
 landing:{x0:-5.13,x1:-4.2,z0:1,z1:2.11},
 flightB:{x0:-4.2,x1:-.83,z0:1,z1:2.18}
};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const inside=(r,x,z)=>x>=r.x0-1e-7&&x<=r.x1+1e-7&&z>=r.z0-1e-7&&z<=r.z1+1e-7;
const rect=(x0,x1,z0,z1)=>({x0,x1,z0,z1});
function house(x,z,w,l,opts){
  const body=rect(x-w/2,x+w/2,z-l/2,z+l/2);
  const {x0,x1,z1}=body;
  const eaves=opts.awning?rect(x0-.09,x1+.17,z1+.03,z1+.93):null;
  const posts=eaves?[x0+.20,x1-.21].map(px=>rect(px-.064,px+.064,z1+.72,z1+.858)):[];
  // Visible beams and door trim protrude beyond the wall's underlying plaster.
  const wall=rect(body.x0-.037,body.x1+.037,body.z0,body.z1+.075);
  const solid=[wall,...posts].map(box=>({...box,y0:UPPER,y1:UPPER+1.58}));
  return {...opts,x,z,w,l,body,eaves,posts,solid,y:UPPER};
}
export function layout(shifted=false){
 const shop=house(-.51+(shifted?.5:0),-.87,3.42,2.82,{style:0,awning:true});
 const right=house(4.26,-.87,3.52,2.64,{style:1,awning:false});
 const ridge=house(-4.47,-2.50,2.13,1.89,{style:1,awning:false});
 const houses=[shop,right,ridge];
 const solids=houses.flatMap(h=>h.solid);
 const alley=rect(shop.body.x1,right.body.x0,-2.18,.48);
 const aisle=(alley.x0+alley.x1)*.5;
 const lamps=[{x:-5.59,z:2.53,y:0},{x:-3.46,z:3.76,y:0},{x:5.47,z:1.58,y:UPPER},{x:4.62,z:1.94,y:UPPER},{x:5.47,z:-3.76,y:UPPER}];
 for(const l of lamps)solids.push({...rect(l.x-.12,l.x+.12,l.z-.11,l.z+.11),y0:l.y,y1:l.y+.8});
 return {shifted,houses,shop,solids,lamps,alley,aisle,width:alley.x1-alley.x0};
}
export function support(x,z){
 const a=ranges.flightA,b=ranges.flightB;
 if(inside(ranges.terrace,x,z)||inside(ranges.apron,x,z))return {y:UPPER,foot:UPPER,part:'upper'};
 if(inside(a,x,z)){
  const f=clamp((a.z1-z)/(a.z1-a.z0),0,1);
  return {y:f*TURN,foot:Math.min(7,Math.max(1,Math.ceil(f*7-1e-6)))*TURN/7,part:'stairs-a'};
 }
 if(inside(ranges.landing,x,z))return {y:TURN,foot:TURN,part:'landing'};
 if(inside(b,x,z)){
  const f=clamp((x-b.x0)/(b.x1-b.x0),0,1);
  return {y:TURN+(UPPER-TURN)*f,foot:TURN+Math.min(10,Math.max(1,Math.ceil(f*10-1e-6)))*(UPPER-TURN)/10,part:'stairs-b'};
 }
 if(inside(ranges.ground,x,z))return {y:0,foot:0,part:'lower'};
 return null;
}
export const intersects=diskHits;
export function blocked(world,x,z,y){
 return world.solids.some(s=>y+.92>s.y0 && y<s.y1 && diskHits(s,x,z));
}
export function supportedFootprint(x,z,center=support(x,z)){
 if(!center)return false;
 // At an exposed lip all edges of the capsule remain supported; neighbouring
 // stair treads may differ by one riser, but a wall or drop cannot support it.
 return supportsDisk(R+.035,(dx,dz)=>{
  const next=support(x+dx,z+dz);
  return next&&Math.abs(next.y-center.y)<=.167;
 });
}
export function makePlayer(x=-4.52,z=4.84){
 const s=support(x,z);
 if(!s)throw new Error('Missing walkable spawn');
 return {x,z,...s,dist:0,dir:0,moving:false,hit:null};
}
export function step(world,p,dx,dz){
 const move=(a,b)=>{
  if(Math.hypot(a,b)<1e-8)return false;
  const x=p.x+a,z=p.z+b,s=support(x,z);
  if(!s||Math.abs(s.y-p.y)>.145||!supportedFootprint(x,z,s)){p.hit='edge';return false;}
  if(blocked(world,x,z,s.y)){p.hit='wall';return false;}
  Object.assign(p,{x,z,...s,dist:p.dist+Math.hypot(a,b),dir:(Math.round(Math.atan2(a,b)/(Math.PI/4))+8)%8,moving:true});
  return true;
 };
 const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.024));
 for(let i=0;i<n;i++)if(!move(dx/n,dz/n)&&dx&&dz){move(dx/n,0);move(0,dz/n);}
}
export function zone(world,p){
 if(p.part==='stairs-a')return 'first';
 if(p.part==='stairs-b')return 'second';
 if(p.part==='landing')return 'turn';
 if(p.part==='lower')return 'lane';
 if(inside(world.alley,p.x,p.z))return 'alley';
 if(world.shop.eaves&&inside(world.shop.eaves,p.x,p.z))return 'eave';
 if(p.z<-2.52&&p.x<world.shop.body.x1&&p.x>world.shop.body.x0)return 'behind';
 return 'street';
}
export function tour(world){
 const eave=world.shop.x+.55;
 return [[-4.52,4.84],[-4.52,1.67],[-.72,1.67],[eave,1.74],[eave,1.04],[eave,1.72],[world.aisle,1.72],[world.aisle,-3.35],[world.shop.x,-3.35]];
}
export const wallStart=world=>[-3.47,-.38];
export const wallTarget=world=>[world.shop.x,-.38];
export const frontSpot=world=>[world.shop.x+.55,1.86];
export const rearSpot=world=>[world.shop.x,-2.82];
export const eaveSpot=world=>[world.shop.x+.55,1.04];

export const alleySpot=world=>[world.alley.x1-R-.042,-.98];
