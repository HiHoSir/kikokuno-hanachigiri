import {BODY_RADIUS,diskHits,supportsDisk} from '../contact.mjs';
export const heights=Object.freeze({standard:2.2,high:3.1});
export const specs={height:heights.standard,west:-2.27,east:2.27,bridge:[-2.47,2.47,.12,1.91],stair:[1.68,4.38,3.19,4.55]};
export const houses=[[-4.72,-1.66,2.82,2.0,0],[4.88,-1.50,2.80,2.09,1]];
export const postCenters=[[-2.04,.18],[-2.04,1.88],[2.04,.18],[2.04,1.88]];
export const railCenters=[.24,1.78];
const rect=(x0,x1,z0,z1)=>({x0,x1,z0,z1});
const low=postCenters.map(([x,z])=>rect(x-.195,x+.195,z-.17,z+.17));
const topWalls=[
 ...houses.map(([x,z,w,l])=>rect(x-w/2-.064,x+w/2+.064,z-l/2-.051,z+l/2+.094)),
 ...railCenters.map(z=>rect(-2.57,2.57,z-.077,z+.081))
];
export const bridgeSolidBounds={low,topWalls};
export function setDeck(key){specs.height=heights[key]??heights.standard;}
export const route=[[0,-2.65],[0,3.87],[4.88,3.87],[4.88,1.02],[-4.7,1.02]];
export const makePlayer=()=>({x:0,z:-2.65,y:0,floor:'lane',distance:0,dir:0,moving:false,hit:''});
const is=(x,min,max)=>x>=min&&x<=max;
const surface=(x,z)=>{
 const out=[];
 if(is(x,-2.214,(z>3.19&&z<4.55)?1.69:2.214)&&is(z,-4.45,5.28))out.push({floor:'lane',y:0});
 if(is(x,1.67,4.4)&&is(z,3.19,4.55))out.push({floor:'stair',y:specs.height*Math.max(0,Math.min(1,(x-1.68)/2.70))});
 if(is(x,-6.68,-2.27)&&is(z,-4.45,2.68))out.push({floor:'west',y:specs.height});
 if(is(x,2.27,6.68)&&is(z,-4.45,3.18))out.push({floor:'east',y:specs.height});
 if(is(x,4.36,6.68)&&is(z,3.17,5.01))out.push({floor:'east',y:specs.height});
 if(is(x,-2.53,2.53)&&is(z,.12,1.91))out.push({floor:'bridge',y:specs.height});
 return out;
};
export const layerAt=(x,z,floor)=>surface(x,z).find(p=>p.floor===floor);
export function bridgeBlocked(x,z,y){
 if(y<specs.height-.24&&low.some(o=>diskHits(o,x,z)))return true;
 if(y>specs.height-.78&&topWalls.some(o=>diskHits(o,x,z)))return true;
 return false;
}
export function bridgeSupported(x,z,level){
 return supportsDisk(BODY_RADIUS,(dx,dz)=>{
  // A small rise across the player's footprint is allowed on the ramp,
  // not a drop to the level below the bridge.
  return surface(x+dx,z+dz).some(s=>Math.abs(s.y-level.y)<=.145+((level.floor==='stair'||s.floor==='stair')?Math.abs(dx)*specs.height/2.70:0));
 });
}
export function step(p,dx,dz){
 const x=p.x+dx,z=p.z+dz;
 const choices=surface(x,z).filter(c=>Math.abs(c.y-p.y)<=.15);
 choices.sort((a,b)=>Math.abs(a.y-p.y)-Math.abs(b.y-p.y));
 const c=choices[0];
 if(!c||!bridgeSupported(x,z,c)){p.hit='edge';return false;}
 if(bridgeBlocked(x,z,c.y)){p.hit='wall';return false;}
 p.x=x;p.z=z;p.y=c.y;p.floor=c.floor;p.distance+=Math.hypot(dx,dz);
 if(Math.hypot(dx,dz)>1e-6)p.dir=((Math.round(Math.atan2(dx,dz)/(Math.PI/4))%8)+8)%8;
 p.moving=true;return true;
}
