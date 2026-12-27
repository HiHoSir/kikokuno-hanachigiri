// Existing shrine-study reunion character. Its later formal recruitment is
// intentionally not a present-day event; unlocking it requires a story beat.
import {TALK_RADIUS} from './valley-interaction.mjs?v=sawaneQuality1';
import {castLayout} from '../prototypes/current/dist/shrine-study/shrine-cast.mjs?v=sanctum1';
const original=castLayout.find(p=>p.id==='shirotae');
// Same place in the shallows as the trial, with a small side offset so the
// single central lane never becomes blocked by an NPC.
export const SHIROTAE_POSITION=Object.freeze({x:original.x-.21,z:original.z*1.6,r:.23,talkRadius:TALK_RADIUS});
export const SHIROTAE_FLAGS=Object.freeze({met:1,petal:2,farTrace:4});
export function validShirotaeFlags(value){return Number.isInteger(value)&&[0,1,3,5,7].includes(value);}
export function shirotaeStage(progress){
 if(!progress?.mizuchiResolved)return 'unavailable';
 const flags=progress.shirotaeFlags??0;
 if(!(flags&SHIROTAE_FLAGS.met))return 'reunion';
 if(progress.stoneSeen&&!(flags&SHIROTAE_FLAGS.petal))return 'petal';
 if(progress.farStoneSeen&&!(flags&SHIROTAE_FLAGS.farTrace))return 'far-trace';
 return 'waiting';
}
export function shirotaeBeat(progress){
 const stage=shirotaeStage(progress),old=progress?.shirotaeFlags??0;
 if(stage==='unavailable')return null;
 if(stage==='reunion')return {stage,flags:old|SHIROTAE_FLAGS.met,join:false,pages:[
  ['白妙','緋月さま……！ ご無事でいらしたのですね。'],
  ['緋月','白妙！ ただいま。向こうで蛟と人々の縁を結び直したら、水鏡の力が戻ったんだ。'],
  ['白妙','そうだったのですね。水上門が再び光り始めてから、こちらでお待ちしておりました。'],
  ['緋月','でも、まだ向こうでやることがあるみたい。'],
  ['白妙','承知いたしました。どうか、お気をつけて。あなたのお話をまた聞かせてくださいませ。']
 ]};
 if(stage==='petal')return {stage,flags:old|SHIROTAE_FLAGS.petal,join:false,pages:[
  ['緋月','そういえば、向こうで花びらが二枚刻まれた石を見つけたんだ。何か心当たりはない？'],
  ['白妙','ふたひらの花びら……。今はまだ、何の印なのか分かりません。'],
  ['白妙','ですが、気に留めておきます。緋月さま、何か分かりましたらまた教えてくださいませ。']
 ]};
 if(stage==='far-trace')return {stage,flags:old|SHIROTAE_FLAGS.farTrace,join:false,pages:[
  ['緋月','湖の向こうでも同じ花の印を見つけたよ。山の向こうへ旅を続けたみたい。'],
  ['白妙','ひとりではなく、ふたりで……。その方々は、同じ印を道しるべとして残していったのでしょうね。'],
  ['白妙','どうか、先の土地でもその印を探してみてくださいませ。']
 ]};
 return {stage,flags:old,join:false,pages:[
  ['白妙','緋月さま。水上門の向こうでの旅は順調でございますか。'],
  ['白妙','どうか、ご無理をなさいませんように。こちらでお帰りをお待ちしております。']
 ]};
}
