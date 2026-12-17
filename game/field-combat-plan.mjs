import {bambooView,bambooCameraPull,bambooEnemyReveal} from '../prototypes/current/dist/world-study/springs-encounter.mjs?v=shoulder1';
/**
 * Review-only C2B1 poses. Standalone adapter, no dependency on main-game
 * input/state. Do not concatenate with HZM1: it needs one-shot timing.
 */
export function decodeCombatClip(buffer, expected) {
  const d = new DataView(buffer);
  if (d.byteLength < 12 || d.getUint32(0, false) !== 0x43324231)
    throw new Error('Not a C2B1 motion file');
  const n = d.getUint32(4, true), count = d.getUint16(8, true), bits = d.getUint16(10, true);
  const width = n * 3;
  if (n !== expected || !count || bits !== 13 || d.byteLength !== 12 + 2 * count * width)
    throw new Error('Motion and approved C2 mesh do not correspond');
  return { count, width, scale: 1 / (1 << bits), data: new Int16Array(buffer, 12) };
}

export function sampleCombatClip(bank, clip, elapsed, dst) {
  const { width, scale, data } = bank;
  if (!Number.isFinite(elapsed) || clip.count < 2 || clip.firstFrame < 0 ||
      clip.firstFrame + clip.count > bank.count || clip.seconds <= 0 ||
      dst.length !== width) throw new Error('Invalid motion request');
  let t = elapsed / clip.seconds;
  if (clip.loop && t >= 1) t %= 1;
  const pos = Math.max(0, Math.min(1, t)) * (clip.count - 1);
  const i = Math.floor(pos), j = Math.min(i + 1, clip.count - 1), a = pos - i;
  const b0 = (clip.firstFrame + i) * width, b1 = (clip.firstFrame + j) * width;
  for (let k = 0; k < width; k++)
    dst[k] = (data[b0 + k] * (1 - a) + data[b1 + k] * a) * scale;
  return { previous: i, next: j, blend: a };
}

export const archiveBase='../authoring/hizuki-c2/2026-12-17/';
export const fieldBattleClips=['draw','katana','leap','cast','hit','fall','victory'];
// Field presentation opts into the timings of the archived 3D motion banks.
// Standalone combat-lab keeps its own original timing and presentation.
export const archiveTiming=Object.freeze({
 enter:{length:1480},attack:{pre:790,clip:1540,back:720,length:3050,impact:1640},heroCast:{length:1650,impact:1080},
 guard:{length:920,impact:510},enemy:{length:1200,impact:470},leave:{length:820}
});
export const motionForBattle=(mode,acted)=>({
 enter:'draw',ready:'ready',attack:'katana',heroCast:'cast',prepareGuard:'ready',
 guard:'guard',useItem:'ready',enemy:acted?'hit':'ready',win:'victory',lose:'fall'
})[mode];
const unit=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{const q=unit(x);return q*q*(3-2*q);};
const mix=(a,b,t)=>a+(b-a)*t;


export const fieldCombatWeight=(mode,progress,reduced=false)=>
 mode==='enter'?(reduced?1:bambooCameraPull(progress*archiveTiming.enter.length)):
 mode==='leave'?(reduced?Number(progress<1):bambooCameraPull(progress*archiveTiming.leave.length,true)):1;

export const fieldEnemyReveal=(mode,elapsed,reduced=false)=>reduced?1:mode==='enter'?bambooEnemyReveal(elapsed):1;
export const commandLensWeight=(mode,previous,dt,reduced=false)=>{
 const target=mode==='ready'&&!reduced?1:0;
 // Same ready → action rhythm as the grass trial. Change lens rather than orbit.
 const duration=target?.350:.290;
 return previous+Math.max(-dt/duration,Math.min(dt/duration,target-previous));
};

export function fieldCombatShot({base,hero,foe,aspect,mode,progress,height,reduced=false,command=0,leap=false,blocked=()=>false}){
 const share=fieldCombatWeight(mode,progress,reduced);
 if(share===0)return base;
 const portrait=aspect<.8,dx=foe.x-hero.x,dz=foe.z-hero.z,d=Math.hypot(dx,dz)||1,ux=dx/d,uz=dz/d;
 const sideX=-uz,sideZ=ux;
 const stableSide=((base.eye[0]-hero.x)*sideX+(base.eye[2]-hero.z)*sideZ)>=0?1:-1;
 const back=leap?(portrait?3.36:-d*.49):portrait?3.22:2.77,bias=leap?(portrait?3.65:4.03):portrait?1.93:1.49;
 const lineCost=(x,z)=>{
  let n=0;
  for(const point of [hero,foe]){
   for(let i=1;i<10;i++){
    const a=i/10;
    if(blocked(mix(x,point.x,a),mix(z,point.z,a)))n++;
   }
  }
  return n+Number(blocked(x,z))*10;
 };
 const at=side=>[hero.x-ux*back+sideX*bias*side,hero.z-uz*back+sideZ*bias*side];
 const sides=[stableSide,-stableSide];
 const side=lineCost(...at(sides[1]))<lineCost(...at(sides[0]))?sides[1]:sides[0];
 const [ex,ez]=at(side),fov=leap&&portrait?61:portrait?54:43;
 const frame=bambooView({eye:base.eye,target:base.focus,focal:base.fov},{...hero,foot:hero.y},foe,share,{
  back,side:bias*side,eyeY:Math.max(portrait?1.86:1.70,height(ex,ez)-hero.y+1.20),
  aim:leap?d*(portrait?.425:.52):Math.max(.44,Math.min(d*.61,1.68)),aimSide:leap?0:(portrait?-.22:-.075)*side,aimY:leap?(portrait?.83:1.01):portrait?.49:.83,focal:fov
 });
 const push=(portrait?3.2:5)*smooth(command);
 return {eye:frame.eye,focus:frame.target,fov:frame.focal-push};
}

export function fieldFoeOpacity(state,progress,elapsed,reduced=false){
 if(state.mode==='leave')return state.exitResult==='win'?0:1-progress;
 if(state.mode==='win')return Math.max(0,1-elapsed/540);
 return fieldEnemyReveal(state.mode,elapsed,reduced);
}

export function battleStepKind(mode,ms){
 if(mode!=='attack')return '';
 const a=archiveTiming.attack;
 return ms<a.pre?'advance':ms>=a.pre+a.clip?'retreat':'';
}
// The hit hue and damage and the victim's displacement are deliberately separate cues.
const recoilAge=(elapsed,timing)=>elapsed-timing.attack.impact-(timing.attack.recoilDelay??0);
export function fieldEnemyHitHop({mode,elapsed,acted,reduced=false,timing=archiveTiming}){
 if(mode!=='attack'||!acted||reduced)return 0;
 if(!timing.attack.recoilDelay)return .14*(1-unit((elapsed-timing.attack.impact)/235));
 return .14*Math.sin(Math.PI*unit(recoilAge(elapsed,timing)/235));
}
// Offsets are positive only when the foe moves away from the fixed encounter origin.
export function fieldEnemyReaction({mode,elapsed,acted,hero,foe,clearance=Infinity,reduced=false,timing=archiveTiming}){
 const delay=timing.attack.recoilDelay??0,age=recoilAge(elapsed,timing);
 // Keep peak amplitude and direction but finish the residual easing on the original battle beat.
 const kick=mode==='attack'&&acted&&!reduced&&age>0
  ?Math.min(.59,clearance)*(1-(1-unit(age/185))**3)*(1-smooth((age-280)/(610-delay))):0;
 const fade=mode==='win'&&!reduced?Math.min(.30,clearance)*smooth(elapsed/540):0;
 const offset=kick+fade;
 const dx=foe.x-hero.x,dz=foe.z-hero.z,gap=Math.hypot(dx,dz)||1;
 return {x:foe.x+dx/gap*offset,z:foe.z+dz/gap*offset,offset};
}
export function expressiveAttackTime(elapsed,duration){
 const t=Math.max(0,Math.min(duration,elapsed));
 const cue=(archiveTiming.attack.impact-archiveTiming.attack.pre)/1000;
 if(t<=cue)return cue*(t/cue)**1.65;
 const tail=duration-cue,n=(t-cue)/tail;
 return cue+tail*(1-(1-n)**1.7);
}
export function windupDrop(elapsed){
 const cue=(archiveTiming.attack.impact-archiveTiming.attack.pre)/1000;
 return -.081*smooth(elapsed/.37)*(1-smooth((elapsed-.50)/(cue-.50)));
}
export function heroMeleeAdvance(mode,ms,gap,clearance=Infinity){
 if(mode!=='attack')return 0;
 const a=archiveTiming.attack;
 return Math.min(clearance,2.30,Math.max(0,gap-1.22)*.93)*smooth(ms/a.pre)*(1-smooth((ms-a.pre-a.clip)/a.back));
}

// The original ready and guard banks predate the accepted two-hand motion.
export const battleGripAnchor=Object.freeze({clip:'katana',seconds:0});
export function battleGripLift(clip,t,reduced=false){
 if(reduced)return 0;
 if(clip==='guard')return -.058*Math.sin(Math.PI*unit(t/.92))**2;
 return clip==='ready'?.010*Math.sin(2*Math.PI*t/1.8):0;
}
export function displaceBattleGrip(positions,lift){
 if(!lift)return;
 for(let i=1;i<positions.length;i+=3)positions[i]+=lift*smooth((positions[i]-.12)/.45);
}

// The locomotion clip only contributes motion below the hips. The composed
// pose follows the authored combat silhouettes, not the exploration arm swing.
export function composeGuardedStep(out,from,to,walk,mean,pose,stride){
 const blend=smooth(pose);
 let floor=Infinity;
 for(let i=0;i<out.length;i+=3){
  const w=stride*(1-smooth((mean[i+1]-.28)/.34));
  for(let j=i;j<i+3;j++)out[j]=mix(from[j],to[j],blend)+(walk[j]-mean[j])*w;
  floor=Math.min(floor,out[i+1]);
 }
 const correction=Math.max(0,-floor-.003);
 if(stride&&correction)for(let i=1;i<out.length;i+=3)out[i]+=correction*(1-smooth(out[i]/.32));
}

// The original trial cut to a front-quarter close-up only for command selection.
// Use the live actor and terrain, not the old pre-rendered portrait.
export function fieldCommandShot({hero,foe,wide,aspect,height,blocked=()=>false,progress=0,reduced=false}){
 const dx=foe.x-hero.x,dz=foe.z-hero.z,d=Math.hypot(dx,dz)||1,u=dx/d,v=dz/d;
 const portrait=aspect<.8;
 const distance=(portrait?2.58:2.89)-(reduced?0:.14*smooth(progress));
 const sideX=-v,sideZ=u,prefer=(wide.eye[0]-hero.x)*sideX+(wide.eye[2]-hero.z)*sideZ>=0?1:-1;
 const camera=side=>[hero.x+u*distance+sideX*1.40*side,hero.z+v*distance+sideZ*1.40*side];
 const obstruction=([x,z])=>{
  let cost=Number(blocked(x,z))*20;
  for(let i=1;i<10;i++)cost+=Number(blocked(mix(x,hero.x,i/10),mix(z,hero.z,i/10)));
  return cost;
 };
 const a=camera(prefer),b=camera(-prefer);
 const scoreA=obstruction(a),scoreB=obstruction(b);
 const [x,z]=scoreB<scoreA?b:a, best=Math.min(scoreA,scoreB);
 const y=Math.max(hero.y+1.41,height(x,z)+(best>=20?2.30:.90));
 const rx=(hero.z-z)/Math.hypot(x-hero.x,z-hero.z),rz=(x-hero.x)/Math.hypot(x-hero.x,z-hero.z);
 const offset=portrait?0:.39;
 return {eye:[x,y,z],focus:[hero.x-rx*offset,hero.y+(portrait?.99:1.02),hero.z-rz*offset],fov:portrait?39:35};
}
