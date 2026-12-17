import {fieldBrook} from './northeast-field.mjs';

export const OPENING_HERO=Object.freeze({hp:42,mp:15,atk:14,def:9,speed:13});
export const ENEMIES=Object.freeze({
 frog:{name:'いたずら蛙',hp:10,atk:11,def:2,speed:10,approach:'水たまりから、いたずら蛙が跳ね出した。',hit:'蛙が水をはねかけた。'},
 mouse:{name:'笹ねずみ',hp:10,atk:12,def:2,speed:15,approach:'笹が揺れ、笹ねずみが飛び出した。',hit:'笹ねずみが足元に飛びかかった。'},
 crab:{shell:true,name:'石背がに',hp:14,atk:13,def:4,speed:7,approach:'沢の石が動いた。石背がにだ。',hit:'石背がにがはさみを振った。'}
});
export const ENCOUNTERS=Object.freeze([
 {id:'old-road-frog',zone:'valley',enemy:'frog',x:-4.08,z:17.14,r:3.78},
 {id:'foothill-crab',zone:'field',enemy:'crab',x:-3.20,z:1.72,r:3.75},
 {id:'foothill-mouse',zone:'field',enemy:'mouse',x:7.2,z:-.8,r:3.78},
 {id:'foothill-pass-mouse',zone:'field',enemy:'mouse',x:15.9,z:-5.8,r:3.75}
]);
export function findEncounter(zone,pos,travel,dx,dz,handled){
 if(travel<=.001)return null;
 return ENCOUNTERS.find(e=>{
  if(e.zone!==zone||handled.includes(e.id))return false;
  // Keep the crab on the far bank and let the crossing finish before combat.
  if(e.enemy==='crab'){
   const brook=fieldBrook(pos.x,pos.z);
   if(brook.wet||pos.x<=brook.center+brook.width+.02)return false;
  }
  const x=e.x-pos.x,z=e.z-pos.z,d=Math.hypot(x,z);
  return d<e.r&&(d<.04||x*dx+z*dz>d*.21);
 })??null;
}
