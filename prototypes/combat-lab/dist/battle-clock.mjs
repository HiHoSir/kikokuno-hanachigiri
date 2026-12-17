// One clock for input, state transitions, damage cues, and animation sampling.
const timely=new Set(['enter','attack','spell','guard','whiteGuard','heroCast','paper','prepareGuard','useItem','enemy']);
export function battleRate(mode){return mode==='cinematicPause'?0:timely.has(mode)?1.22:1;}
export function createBattleClock(rate=battleRate){
 let last=null,elapsed=0;
 return (real,mode)=>{
  if(last===null){last=real;return elapsed;}
  if(real>last){elapsed+=(real-last)*rate(mode);last=real;}
  return elapsed;
 };
}
