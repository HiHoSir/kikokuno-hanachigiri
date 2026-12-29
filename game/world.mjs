import {gardenRidgeBlocked} from './sawane-garden.mjs?v=sawaneGarden1';
import {EXIT_PATH} from './valley-trail.mjs?v=valley20';
import {valleyRise} from './valley-relief.mjs';
import {SLUICE,onSluiceDeck,hitsSluiceFrame} from './sluice.mjs';
import {inkCast,toonCast,castRadius} from './valley-placements.mjs';
export const route=[[-8,15],[-7,12],[-4,9],[-1,7],[2.3,4],[2,1],[4,-2],[5.4,-4.2],[7.5,-6.3],[8,-7.9]];
export const spawn={x:-8,z:15};
export const sites=[{id:'mirror',x:-9.3,z:15.2,r:1.75},{id:'house',x:8,z:-7.9,r:1.45},{id:'sluice',x:9.3,z:-3,r:1.23}];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=t=>(t=clamp(t,0,1),t*t*(3-2*t));
// The working yard has a real dry bank between its footing and the brook.
export const streamX=z=>13.2+1.42*Math.sin(z*.205)+.65*Math.sin(z*.46)
 +2.48*smooth((z+16.05)/2.76)*(1-smooth((z+8.04)/3.6));
export const streamWidth=z=>1.78+.18*Math.cos(z*.4);
export function pathDistance(x,z){
 let d=Infinity;
 for(const trail of [route,EXIT_PATH]) for(let i=1;i<trail.length;i++){
  const [a,b]=trail[i-1],[c,e]=trail[i],u=c-a,v=e-b,t=clamp(((x-a)*u+(z-b)*v)/(u*u+v*v),0,1);
  d=Math.min(d,Math.hypot(x-a-t*u,z-b-t*v));
 }
 // side path to the wooden water gate
 d=Math.min(d,Math.hypot(x-clamp(x,4.65,10.65),z-(-3.1+.09*Math.sin(x))));
 return d;
}
const steps=[
 {x:-7.5,z:-5,w:9.25,h:1.92,y:2.35,lean:.030},
 {x:-8.7,z:-.5,w:8.85,h:1.96,y:1.72,lean:-.018},
 {x:-9.3,z:4,w:7.96,h:2.04,y:1.09,lean:.033},
 {x:-8.3,z:9.1,w:6.65,h:1.89,y:.53,lean:.020},
 {x:-6.8,z:13,w:5.15,h:1.37,y:.19,lean:-.039}
];
export const bands=steps;
const paddyOffset=(b,x)=>b.lean*(x-b.x)+.10*Math.sin((x-b.x)*.31);
export function paddyGauge(b,x,z){
 const u=Math.abs(x-b.x)/b.w,v=Math.abs(z-b.z-paddyOffset(b,x))/b.h;
 return Math.max(u,v,(u+v)/1.74);
}
// Downhill wall follows the same chamfered plan as the water and earthen bund.
export function paddyLip(b,u,scale=.982){
 const x=b.x+u*b.w*scale;
 return [x,b.z+paddyOffset(b,x)+Math.min(1,1.74-Math.abs(u))*b.h*scale];
}
export {SAWANE_HOUSE as house} from './sawane-house-layout.mjs?v=sawaneQuality1';
import {SAWANE_HOUSE as house,SAWANE_PORCH,sawaneDomaDatum,sawaneSupportLevel} from './sawane-house-layout.mjs?v=sawaneQuality1';
export const shrine={x:-10.55,z:15.6,w:2.45,d:1.35};
export const inside=(x,z,b,p=0)=>Math.abs(x-b.x)<b.w*.5+p&&Math.abs(z-b.z)<b.d*.5+p;
const noise=(x,z)=>.5*Math.sin(x*.26+z*.35)+.5*Math.sin(z*.53-x*.33);
export const base=(x,z)=> Math.max(-.56,1.83-z*.139)+.15*noise(x,z)+.04*Math.sin(z*1.9+x);
export const sluiceDeckTop=base(SLUICE.x,SLUICE.z)+SLUICE.topOffset;
export function terrain(x,z){
 const rise=valleyRise(x,z,streamX(z),streamWidth(z)),y=base(x,z)+rise;
 const rd=Math.abs(x-streamX(z)),sw=streamWidth(z);
 if(rd<sw)return {y:y-.62,type:'stream',wet:y-.26};
 if(rd<sw+.65)return {y:y-.55*(1-(rd-sw)/.65),type:'bank'};
 const d=pathDistance(x,z),yard=(Math.abs(x-7.85)<4.8&&z<-5.1&&z>-13.7);
 if(d<1.19+.12*noise(x,z)||yard)return {y,type:'path'};
 if(x<3.1&&x>-6.5&&z<-8.7&&z>-14.6)return {y:y+.07,type:'garden'};
 for(const b of steps){
   const s=paddyGauge(b,x,z)**2;
   if(s<1.18){
    if(s>.74){
      const blend=smooth((d-1.20)/.75), terrace=s<.94?mix(b.y-.16,b.y+.105,smooth((s-.74)/.20)):mix(b.y+.105,y,smooth((s-.94)/.24));
      return {y:mix(y,terrace,blend),type:s<1.06?'berm':'grass'};
    }
    return {y:b.y-.17+.012*noise(x,z),type:'paddy',wet:b.y-.025,i:steps.indexOf(b)};
   }
 }
 return {y,type:rise>1.25?'hillside':'grass',rise};
}
export function canWalk(x,z,r=.16,garden=false){
 if(x<-19.1+r||x>18.7-r||z<-14.3+r||z>19-r||inside(x,z,house,r)||inside(x,z,shrine,r+.21))return false;
 // The buried footing is wider than the walls on the sides and rear only.
 if(z<=house.z+house.d*.5&&inside(x,z,house,r+.14))return false;
 if(hitsSluiceFrame(x,z,r)||garden&&gardenRidgeBlocked(x,z,r))return false;
 for(const [u,v] of [[0,0],[-r,0],[r,0],[0,r],[0,-r]]){
  if(onSluiceDeck(x+u,z+v))continue;
  const ty=terrain(x+u,z+v).type;
  if(ty==='paddy'||ty==='stream'||(!garden&&ty==='garden')||ty==='berm'||ty==='hillside')return false;
 }
 return true;
}
export function step(p,dx,dz,length,variant='ink',obstacles=null,humans=variant==='toon'?toonCast:inkCast,garden=false,policy=null){
 const walk=(a,b,x,z)=>{
  if(!canWalk(x,z,.16,garden)||obstacles?.blocks(a,b,x,z,.16,policy))return false;
  const onPorch=(x,z)=>x>=SAWANE_PORCH.left&&x<=SAWANE_PORCH.right&&z>=SAWANE_PORCH.far&&z<=SAWANE_PORCH.near;
  if(onPorch(a,b)!==onPorch(x,z)){
   // Only the actual stone treads lead to the raised deck.
   if(Math.abs(x-SAWANE_PORCH.stairX)>SAWANE_PORCH.stairHalf-.16||Math.max(b,z)<SAWANE_PORCH.near-.05)return false;
  }
  // Stair side walls are vertical, not extra ramps. Low treads can
  // still be approached from adjacent terrain; a high side is solid.
  const fromLevel=sawaneSupportLevel(a,b),toLevel=sawaneSupportLevel(x,z);
  if(fromLevel!==toLevel&&(fromLevel!==null||toLevel!==null)){
   const datum=sawaneDomaDatum(terrain);
   const support=(px,pz,level)=>Math.max(terrain(px,pz).y,level===null?-Infinity:datum+level*.01);
   if(Math.abs(support(x,z,toLevel)-support(a,b,fromLevel))>.235)return false;
  }
  const fromDeck=onSluiceDeck(a,b),toDeck=onSluiceDeck(x,z);
  if(fromDeck!==toDeck){
   const bank=toDeck?terrain(a,b).y:terrain(x,z).y;
   if(sluiceDeckTop-bank>.235)return false;
  }
  for(const [cx,cz,,role] of humans){
   const r2=(castRadius(role)-(policy?Math.max(0,.16-policy.footRadius):0))**2,d0=(a-cx)**2+(b-cz)**2,d1=(x-cx)**2+(z-cz)**2;
   // When the comparison mode moves an NPC onto the player, allow walking out.
   if(d0<r2){if(d1<=d0&&!policy?.npcContact?.(role))return false;continue;}
   const u=x-a,v=z-b,t=clamp(((cx-a)*u+(cz-b)*v)/(u*u+v*v||1),0,1);
   if((a+u*t-cx)**2+(b+v*t-cz)**2<r2&&!policy?.npcContact?.(role))return false;
  }
  return true;
 };
 const count=Math.max(1,Math.ceil(length/.047)), u=dx*length/count,v=dz*length/count;
 let total=0;
 for(let i=0;i<count;i++){
  const a=p.x,b=p.z;
  if(walk(a,b,a+u,b+v)){p.x+=u;p.z+=v;}
  else {if(walk(a,b,a+u,b))p.x+=u;if(walk(p.x,b,p.x,b+v))p.z+=v;}
  total+=Math.hypot(p.x-a,p.z-b);
 }
 return total;
}
export function interact(p){return sites.find(s=>Math.hypot(p.x-s.x,p.z-s.z)<s.r);}
