// Two independent observations. Neither gates exploration or the old trail stone.
export const LAKE_CLUE=Object.freeze({heard:1,mill:2});
const both=LAKE_CLUE.heard|LAKE_CLUE.mill;
export const validLakeClues=state=>Number.isInteger(state)&&state>=0&&state<=both;
export function lakeClueBeat(id,state,{shared=false,stoneSeen=false,restored=false}={}){
 if(restored&&id==='upstream')return {next:state|LAKE_CLUE.mill,who:'緋月',lines:['葉が沢を下っていく。水車も元の向きに回ってる。']};
 if(restored&&id==='hamlet')return {next:state|LAKE_CLUE.heard,who:'湖畔の漁師',lines:[...(shared?['うちの粥でよければ、ひと椀どうぞ。']:[]),'湖の水が戻ったぞ！ これなら舟も出せるなあ。','桟橋の舟を使っていきな。対岸にも古い道がある。あの二人連れも、舟で渡っていったよ。','淵の主に水を分けてもらっていたこと、忘れちゃいけないな。']};
 if(id==='upstream'){
  const next=state|LAKE_CLUE.mill,first=!(state&LAKE_CLUE.mill),heard=Boolean(state&LAKE_CLUE.heard);
  return {next,who:'緋月',lines:[
   first?'橋の方では下っていた葉が、水車の前だけ沢をのぼっていく。':'水車の前では、まだ葉が上手へ流れている。',
   ...(heard?['流れが逆なら、沢の水が湖に届かない。舟が出せないわけだ。','蛟の話に出てきた淵も、沢の上手にあるんだよね。']:['……流れが途切れてるんじゃない。ここだけ逆なんだ。'])
  ]};
 }
 if(id!=='hamlet')return null;
 const next=state|LAKE_CLUE.heard,first=!(state&LAKE_CLUE.heard),seen=Boolean(state&LAKE_CLUE.mill);
 return {next,who:'湖畔の漁師',lines:[
  ...(shared?['おや、顔色がよくないね。うちの粥でよければ、ひと椀どうだい。','温かい粥をいただいた。体力と技が少し戻った。']:[]),
  ...(first?[
   '湖に水はあるんだが、沖へ出るまでが浅い。舟を出せば、すぐ底をこするよ。',
   seen?'水車の前で葉が沢をのぼってたって？ それじゃ水が湖に届かんわけだ。':'水車の前じゃ、葉っぱが流れに逆らって沢をのぼる。歯車は壊れちゃいないのにな。',
   '沢の上手に深い淵があってな。昔から蛟（みずち）が水の番をするっていう。わしも姿は見たことがないがね。',
   '昔、沢の向こうの谷から人と鬼の二人連れが来てな。村の手前から西の小さな橋に向かい、渡らずに沢沿いの古道を上ったんだ。',
   stoneSeen?'二枚花の石を見たかい。あの二人が刻んだんだ。「二枚でひとつだ」って、よく笑っとったよ。':'古道の道端には、あの二人が花を刻んだ石がある。'
  ]:[
   '蛟の淵は沢の上手だ。村の手前から西の小さな橋の方へ行き、橋を渡らずに沢沿いを上るといい。',
   ...(stoneSeen?['あの花の印は「二枚でひとつ」。あの二人がよう言っとった。']:[])
  ])
 ]};
}
