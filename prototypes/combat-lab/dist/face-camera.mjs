import {drawBreathTile} from './command-breath.mjs';
// Selection-only shot. No enemy or enemy HUD is composited into this pass.
export const commandPortraitActor=(enabled,biome,mode,picker)=>enabled&&['grass','badlands','snow'].includes(biome)&&mode==='ready'&&['hizuki','white'].includes(picker)?picker:'';
export function createFaceCamera(assets){
 let previous='',start=0;
 const ease=x=>{const p=Math.max(0,Math.min(1,x));return p*p*(3-2*p);};
 return {reset(){previous='';},
  paint(ctx,actor,now,reduced,w,h,breathFrame=null){
   if(actor!==previous){previous=actor;start=now;}
   const ms=now-start,push=reduced?0:ease(ms/850),entrance=reduced?1:ease(ms/170);
   const {person,background,breath}=assets[actor];
   const animated=breath&&breathFrame!==null;
   const isWhite=actor==='white',bx=isWhite?.56:.44;
   const z=1.035+.028*push;
   ctx.drawImage(background,-w*(z-1)/2,-h*(z-1)/2,w*z,h*z);
   const rim=ctx.createRadialGradient(w*bx,h*.39,h*.12,w*bx,h*.44,w*.69);
   rim.addColorStop(0,'rgba(17,25,30,0)');
   rim.addColorStop(.65,'rgba(17,25,30,.11)');
   rim.addColorStop(1,'rgba(17,25,30,.44)');
   ctx.fillStyle=rim;ctx.fillRect(0,0,w,h);
   // Deliberate bust crop: all hair and eyes remain in frame, robe fills the lower edge.
   const oh=h*(isWhite?1.04:1.10)*(1+.016*push),ow=oh*(animated?breath.tileW/breath.tileH:person.width/person.height);
   const x=w*bx-ow/2,y=h*(isWhite?.118:.088)-h*.009*push;
   if(animated)drawBreathTile(ctx,breath,breathFrame,x,y,ow,oh);else ctx.drawImage(person,x,y,ow,oh);
   if(entrance<1){ctx.fillStyle='rgba(15,20,26,'+(.14*(1-entrance))+')';ctx.fillRect(0,0,w,h);}
  }
 };
}
