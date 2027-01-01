// A learned physical reach technique, not an art or consumable.
export const FUUJIN_LEARNED='fuujin-learned';
export const fuujinLearned=handled=>Array.isArray(handled)&&handled.includes(FUUJIN_LEARNED);
export function fuujinAttackMode({sea=false,enemy,learned=false}={}){
 if(!sea&&!enemy?.highAirborne)return 'melee';
 return learned?'wind-blade':'unreachable';
}
export function fuujinFlight({mode,elapsed,impact,source,target,dodged=false}){
 if(mode!=='wind-blade'||!source||!target||elapsed<impact-245||elapsed>=impact+140)return null;
 const progress=Math.min(1,Math.max(0,(elapsed-impact+245)/245));
 const position=Object.fromEntries(['x','y','z'].map(k=>[k,progress===1?target[k]:source[k]+(target[k]-source[k])*progress]));
 return {position,source,target,progress,opacity:elapsed<=impact?1:Math.max(0,1-(elapsed-impact)/140),hit:!dodged&&elapsed>=impact};
}

export const grantFuujin=handled=>[...new Set([...(Array.isArray(handled)?handled:[]),FUUJIN_LEARNED])];
export function hermitTeaching(handled){return fuujinLearned(handled)?[['仙人','風を読むように、刃の届く先を見定めるのじゃ。']]:[['仙人','よう来たな。海を渡る妖には、刀を振っても届かぬことがある。'],['仙人','風に刃を乗せるのじゃ。技を使わずとも、遠くの敵や空高く浮かぶ妖に斬撃を届けられる。'],['仙人','これが風刃じゃ。浜から海へ、風はどこまでも続いておる。'],['緋月','風刃を会得した！']];}

// A teaching conversation belongs to one ready live room, never a field marker.
// Each room instance creates a fresh closure; stale frames cannot grant mastery.
export function hermitRoomTeaching(location,ready,readHandled,writeHandled){
 if(location?.zone!=='world'||location.instanceId!=='fuujin-hermit'||location.template!=='hermit')return null;
 let pending=false;
 return {
  pages(){
   if(!ready()){pending=false;return null;}
   const handled=readHandled();pending=!fuujinLearned(handled);
   return hermitTeaching(handled);
  },
  complete(){
   const began=pending;pending=false;
   if(!began||!ready())return false;
   const handled=readHandled();if(fuujinLearned(handled))return false;
   writeHandled(grantFuujin(handled));return true;
  }
 };
}
