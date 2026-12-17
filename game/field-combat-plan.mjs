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
export const fieldBattleClips=['draw','ready','katana','cast','guard','hit','fall','victory'];
// Field presentation opts into the timings of the archived 3D motion banks.
// Standalone combat-lab keeps its own original timing and presentation.
export const archiveTiming=Object.freeze({
 enter:{length:1480},attack:{pre:790,clip:1540,back:720,length:3050,impact:1640},heroCast:{length:1650,impact:1080},
 guard:{length:920,impact:510},enemy:{length:1200,impact:470},leave:{length:820}
});
export const motionForBattle=(mode,acted)=>({
 enter:'draw',ready:'ready',attack:'katana',heroCast:'cast',prepareGuard:'ready',
 guard:'guard',enemy:acted?'hit':'ready',win:'victory',lose:'fall'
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

export function fieldCombatShot({base,hero,foe,aspect,mode,progress,height,reduced=false,command=0,blocked=()=>false}){
 const share=fieldCombatWeight(mode,progress,reduced);
 if(share===0)return base;
 const portrait=aspect<.8,dx=foe.x-hero.x,dz=foe.z-hero.z,d=Math.hypot(dx,dz)||1,ux=dx/d,uz=dz/d;
 const sideX=-uz,sideZ=ux;
 const stableSide=((base.eye[0]-hero.x)*sideX+(base.eye[2]-hero.z)*sideZ)>=0?1:-1;
 const back=portrait?3.22:2.77,bias=portrait?1.93:1.49;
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
 const [ex,ez]=at(side),fov=portrait?54:43;
 const frame=bambooView({eye:base.eye,target:base.focus,focal:base.fov},{...hero,foot:hero.y},foe,share,{
  back,side:bias*side,eyeY:Math.max(portrait?1.86:1.70,height(ex,ez)-hero.y+1.20),
  aim:Math.max(.44,Math.min(d*.61,1.68)),aimSide:(portrait?-.22:-.075)*side,aimY:portrait?.49:.83,focal:fov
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
export function meleeApproach(mode,ms,gap){
 if(mode!=='attack')return 0;
 const cue=archiveTiming.attack.impact;
 return Math.min(.67,Math.max(0,gap-1.46)*.28)*smooth((ms-(cue-360))/360)*(1-smooth((ms-cue)/330));
}
export function heroMeleeAdvance(mode,ms,gap,clearance=Infinity){
 if(mode!=='attack')return 0;
 const a=archiveTiming.attack;
 return Math.min(clearance,1.65,Math.max(0,gap-1.46)*.72)*smooth(ms/a.pre)*(1-smooth((ms-a.pre-a.clip)/a.back));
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
