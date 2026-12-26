// Display-state selection only: never alter the shared battle reducer, clock,
// camera or selected actions. The leader remains in the battle animation
// archive even when a companion acts or is the sole survivor.
export function hizukiBattlePose(skirmish,{heroDodging=false,restingFoe=false,battleAge=0,dodgeStart=0,anticipation=0}={}){
 const s=skirmish.state,down=s.hizuki<=0&&s.mode!=='leave';
 const lethalBlow=['enemy','guard'].includes(s.mode)&&s.enemyTarget==='hizuki';
 if(down&&(skirmish.hizukiDownAt!=null||s.white>0&&!lethalBlow)){
  // A defeated member carried into a later battle is already on the ground.
  skirmish.hizukiDownAt??=['approach','enter'].includes(s.mode)?skirmish.t-1600:skirmish.t;
  return {mode:'lose',elapsed:Math.max(0,skirmish.t-skirmish.hizukiDownAt),acted:false};
 }
 if(!down)delete skirmish.hizukiDownAt;
 const mode=heroDodging?'dodge':restingFoe||['paper','spell','whiteGuard'].includes(s.mode)?'ready':s.mode;
 return {mode,elapsed:heroDodging?Math.max(0,battleAge-dodgeStart):Math.max(0,battleAge-(s.mode==='enemy'?anticipation:0)),acted:s.acted&&!s.dodged};
}
