// The story's knowledge belongs to characters, never an arbitrary map flag.
// Separate new progression from existing Shirotae reunion/petal flags.
import {shirotaeBeat,SHIROTAE_FLAGS} from './tenyo-shirotae-story.mjs?v=inspectReach1';
export const WIND_FLAGS=Object.freeze({clue:1,joined:2,permit:4,won:8,bond:16});
const steps=['hear-clue','recruit','permit','win','bond'];
const required=progress=>Boolean(progress?.earthResolved&&progress?.lakeCrossed&&progress?.mizuchiResolved);
export function validWindFlags(flags,progress){
 return Number.isSafeInteger(flags)&&[0,1,3,7,15,31].includes(flags)&&(!flags||required(progress));
}
export function windChapterStage(progress){
 if(!required(progress))return 'unavailable';
 return ['hear-clue','visit-shrine','return-to-guard','bridge-battle','restore-bond','complete'][Math.log2(1+(progress.windFlags??0))]??'hear-clue';
}
export function advanceWindChapter(progress,event){
 const flags=progress?.windFlags??0,stage=windChapterStage(progress);
 const i=Math.log2(1+flags);
 if(stage==='unavailable'||!validWindFlags(flags,progress)||steps[i]!==event)return {flags,joined:false};
 return {flags:flags|(1<<i),joined:event==='recruit'};
}
export const windCluePages=Object.freeze([
 ['村の女','ここの橋は封鎖されているの。天狗が風を荒らしているという話よ。'],
 ['村の女','昔、風の巫女が橋を守るために来てくれたことがあるの。白い衣に薄紫の装束、髪には金色の飾りをつけていたそうよ。'],
 ['緋月','白い衣に、金色の髪飾り……。もしかして、白妙？'],
 ['緋月','天妖の社に戻って、白妙に聞いてみよう。']
].map(Object.freeze));
export function windRecruitPages(progress){
 const first=!(progress.shirotaeFlags&SHIROTAE_FLAGS.met);
 const prior=first?shirotaeBeat(progress)?.pages?.slice(0,2)??[]:[];
 return [...prior,
 ['緋月','白妙、橋守の村で風の巫女の装束のことを聞いたんだ。白妙と同じ装束だと思って。'],
 ['白妙','はい。わたくしは、風の巫女としての務めも授かっております。'],
 ['緋月','橋は閉ざされているんだ。力を貸してくれる？'],
 ['白妙','もちろんです。緋月さまと共に参りましょう。']
 ];
}
