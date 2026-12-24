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
export const fieldBattleClips=['draw','katana','leap','cast','hit','dodge','fall','victory'];
// Field presentation opts into the timings of the archived 3D motion banks.
// Standalone combat-lab keeps its own original timing and presentation.
export const archiveTiming=Object.freeze({
 enter:{length:1480},attack:{pre:790,clip:1540,back:720,length:3050,impact:1640},heroCast:{length:1650,impact:1080},
 guard:{length:920,impact:510},enemy:{length:1200,impact:470},leave:{length:820}
});
export const motionForBattle=(mode,acted)=>({
 enter:'draw',ready:'ready',attack:'katana',heroCast:'cast',prepareGuard:'ready',
 guard:'guard',useItem:'ready',dodge:'dodge',enemy:acted?'hit':'ready',win:'victory',lose:'fall'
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

// One cut table for all combatants. A persistent boss still uses the same
// command, technique, victory and wide action cuts as ordinary opponents.
export const fieldBattleCut=mode=>['ready','heroCast','useItem','win'].includes(mode)?'hero':'wide';
const sub=(a,b)=>a.map((v,i)=>v-b[i]);
const add=(a,b)=>a.map((v,i)=>v+b[i]);
const mul=(a,s)=>a.map(v=>v*s);
const dot=(a,b)=>a.reduce((n,v,i)=>n+v*b[i],0);
const norm=v=>mul(v,1/(Math.hypot(...v)||1));
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
// Fit the variable-sized silhouettes along the same shoulder-shot bearing.
// Only an oversized 3D actor supplies world-space silhouette corners; small
// enemies keep the reviewed shot without any adjustment.
function fitCombatSubjects(frame,hero,corners,aspect,height,fov){
 const all=[...corners,...[-.32,.32].flatMap(x=>[0,1.68].flatMap(y=>[-.32,.32].map(z=>[hero.x+x,hero.y+y,hero.z+z])))];
 let focus=frame.target.slice(),eye=frame.eye.slice(),dir=norm(sub(eye,focus));
 const originalDistance=Math.hypot(...sub(eye,focus));
 const center=corners.reduce((p,q)=>add(p,mul(q,1/corners.length)),[0,0,0]);
 const targets=[[hero.x,hero.y+.10,hero.z],[center[0],Math.min(...corners.map(p=>p[1]))+.30,center[2]]];
 const tan=Math.tan(fov*Math.PI/360),tx=tan*Math.max(.35,aspect)*.88,ty=tan*.83;
 for(let i=0;i<4;i++){
  const right=norm([dir[2],0,-dir[0]]),up=cross(dir,right);
  if(i===0){
   const xy=all.map(pt=>{const v=sub(pt,focus);return [dot(v,right),dot(v,up)];});
   const xs=xy.map(p=>p[0]),ys=xy.map(p=>p[1]),lo=Math.min(...ys),hi=Math.max(...ys);
   const xlo=Math.min(...xs),xhi=Math.max(...xs),landscape=aspect>=.8;
   // The landscape battle notification occupies the lower right. The same
   // framing fit reserves that HUD space for both combatants.
   focus=add(focus,add(mul(right,(xlo+xhi)*.5+(landscape?(xhi-xlo)*.19:0)),mul(up,(lo+hi)*.5-(hi-lo)*(landscape?.16:.05))));
  }
  let distance=Math.max(2.1,originalDistance);
  for(const point of all){const p=sub(point,focus);distance=Math.max(distance,dot(p,dir)+Math.max(Math.abs(dot(p,right))/tx,Math.abs(dot(p,up))/ty)+.12);}
  eye=add(focus,mul(dir,distance));
  let floor=height(eye[0],eye[2])+1.04;
  // A centered opponent can still have its feet hidden behind a foreground
  // hill. Raise only enough to clear the actual near-ground sightlines.
  for(const pt of targets)for(let j=1;j<16;j++){const a=j/17,x=mix(eye[0],pt[0],a),z=mix(eye[2],pt[2],a);
   floor=Math.max(floor,(height(x,z)+.04-pt[1]*a)/(1-a));
  }
  if(eye[1]>=floor-.015)break;
  eye[1]=floor;dir=norm(sub(eye,focus));
 }
 return {eye,focus,fov};
}

// Back up from a large encounter anchor using the same swept map movement as
// exploration. Do not teleport or push a player off a narrow bank.
export function encounterRetreat(hero,center,minGap,walk){
 const start={x:hero.x,z:hero.z},dx=hero.x-center.x,dz=hero.z-center.z,dist=Math.hypot(dx,dz);
 if(dist>=minGap||dist<.001)return start;
 let best=start,bestGap=dist;
 for(const angle of [0,-.23,.23,-.43,.43]){
  const u=(dx*Math.cos(angle)-dz*Math.sin(angle))/dist,v=(dx*Math.sin(angle)+dz*Math.cos(angle))/dist;
  const p={...start};
  for(let i=0;i<48&&Math.hypot(p.x-center.x,p.z-center.z)<minGap-.025;i++){
   if(walk(p,u,v,Math.min(.075,minGap-Math.hypot(p.x-center.x,p.z-center.z)))<.001)break;
  }
  const gap=Math.hypot(p.x-center.x,p.z-center.z);
  if(gap>bestGap){best=p;bestGap=gap;}
  if(gap>=minGap-.025)break;
 }
 return best;
}
const largeShotCache=new WeakMap();
export function fieldCombatShot({base,hero,foe,aspect,mode,progress,height,reduced=false,command=0,leap=false,blocked=()=>false,foeFraming=null,billboardFit=false}){
 const share=fieldCombatWeight(mode,progress,reduced);
 if(share===0)return base;
 const portrait=aspect<.8,dx=foe.x-hero.x,dz=foe.z-hero.z,d=Math.hypot(dx,dz)||1,ux=dx/d,uz=dz/d;
 const sideX=-uz,sideZ=ux;
 const stableSide=((base.eye[0]-hero.x)*sideX+(base.eye[2]-hero.z)*sideZ)>=0?1:-1;
 // Large painted figures need the same shared wide shot with less exaggerated
 // foreground perspective. Keep the original boss and small-foe compositions.
 const back=billboardFit?(portrait?.85:.25):leap?(portrait?3.36:-d*.49):portrait?3.22:2.77,
  bias=billboardFit?(portrait?4.15:4.8):leap?(portrait?3.65:4.03):portrait?1.93:1.49;
 const lineCost=(x,z)=>{
  let n=0;
  for(const point of [hero,foe]){
   for(let i=1;i<10;i++){
    const a=i/10;
    if(blocked(mix(x,point.x,a),mix(z,point.z,a)))n++;
   }
  }
  return n+Number(Boolean(blocked(x,z)))*10;
 };
 const at=side=>[hero.x-ux*back+sideX*bias*side,hero.z-uz*back+sideZ*bias*side];
 const sides=[stableSide,-stableSide];
 const side=lineCost(...at(sides[1]))<lineCost(...at(sides[0]))?sides[1]:sides[0];
 const fov=leap&&portrait?61:portrait?54:43;
 const frameFor=(direction,b,weight)=>{
  const ex=hero.x-ux*back+sideX*b*direction,ez=hero.z-uz*back+sideZ*b*direction;
  return bambooView({eye:base.eye,target:base.focus,focal:base.fov},{...hero,foot:hero.y},foe,weight,{
   back,side:b*direction,eyeY:Math.max(portrait?1.86:1.70,height(ex,ez)-hero.y+1.20),
   aim:billboardFit?d*.50:leap?d*(portrait?.425:.52):Math.max(.44,Math.min(d*.61,1.68)),aimSide:billboardFit||leap?0:(portrait?-.22:-.075)*direction,aimY:billboardFit?.92:leap?(portrait?.83:1.01):portrait?.49:.83,focal:fov
  });
 };
 const push=(portrait?3.2:5)*smooth(command);
 if(!foeFraming?.length){const frame=frameFor(side,bias,share);return {eye:frame.eye,focus:frame.target,fov:frame.focal-push};}
 // The actor and encounter anchors do not move during this cut. Cache its
 // fitted wide shot; the normal enter/leave blend is still evaluated per frame.
 let cache=largeShotCache.get(foeFraming);
 if(!cache){cache=new Map();largeShotCache.set(foeFraming,cache);}
 const key=[aspect,leap,billboardFit,base.fov,...base.eye,...base.focus,hero.x,hero.y,hero.z,foe.x,foe.z,push].join(',');
 const cached=cache.get(key);
 const blend=best=>({eye:base.eye.map((v,i)=>mix(v,best.eye[i],share)),focus:base.focus.map((v,i)=>mix(v,best.focus[i],share)),fov:mix(base.fov,best.fov,share)});
 if(cached)return blend(cached);
 const center=foeFraming.reduce((p,q)=>add(p,mul(q,1/foeFraming.length)),[0,0,0]);
 const destinations=[[hero.x,hero.y+.12,hero.z],[hero.x,hero.y+1,hero.z],center,[center[0],Math.min(...foeFraming.map(p=>p[1]))+.30,center[2]]];
 const obstruction=eye=>{
  let cost=Number(Boolean(blocked(eye[0],eye[2])))*20;
  for(const point of destinations)for(let i=1;i<12;i++){const a=i/12,x=mix(eye[0],point[0],a),y=mix(eye[1],point[1],a),z=mix(eye[2],point[2],a);
   if(blocked(x,z))cost++;
   if(height(x,z)>y-.12)cost+=3;
  }return cost;
 };
 let best=null,bestScore=Infinity;
 // Use both existing sides, checking the actual fitted camera position. A
 // narrower shoulder offset is available for every large model in dense terrain.
 for(const direction of [side,-side])for(const factor of billboardFit?[1,.8,.60,.42]:[1,.54,.18,.06]){
  const wideFov=portrait?Math.max(fov,64):fov;
  const candidate=fitCombatSubjects(frameFor(direction,bias*factor,1),hero,foeFraming,aspect,height,wideFov-push);
  const distance=Math.hypot(...sub(candidate.eye,candidate.focus));
  const heroDepth=Math.hypot(candidate.eye[0]-hero.x,candidate.eye[2]-hero.z);
  const foeDepth=Math.hypot(candidate.eye[0]-foe.x,candidate.eye[2]-foe.z);
  const depthPenalty=billboardFit?Math.max(0,foeDepth/(heroDepth||1)-1.14)*8+(1-factor)*2:0;
  const score=obstruction(candidate.eye)*3+distance*.90+(direction!==side?.15:0)+(1-factor)*.40+depthPenalty;
  if(score<bestScore){bestScore=score;best=candidate;}
 }
 cache.set(key,best);return blend(best);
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
  let cost=Number(Boolean(blocked(x,z)))*20;
  for(let i=1;i<10;i++)cost+=Number(Boolean(blocked(mix(x,hero.x,i/10),mix(z,hero.z,i/10))));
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
