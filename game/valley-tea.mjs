// Shared anchors: the visible props and interaction use the same world positions.
export const TEA=Object.freeze({x:8.56,z:-7.92,r:.79});
export const TRAIL_STONE=Object.freeze({x:4.93,z:-4.90,r:.91});
const beat=(next,...dialogue)=>({next,dialogue});
const oldRoadHint=['おばあさん','山道へ出るなら、祠の鏡まで戻らず、手前で枝分かれする小径を行くといい。'];
const roadWarning=['おばあさん','山道の水たまりには、いたずらな蛙がおるよ。山裾まで下りたら、草むらと沢べりにも気をつけてね。'];
export function teaBeat(id,state){
 if(id==='host'){
  if(state==='ready')return beat('invited',['おばあさん','下の田まで水が来たよ。ありがとうね。'],['おばあさん','縁側に湯呑みを出してあるよ。冷める前にお飲み。']);
  if(state==='invited')return beat(state,['おばあさん','縁側の、白い湯呑みがあんたのだよ。']);
  if(state==='heard')return beat(state,['おばあさん','庭先まで下りたところに、苔むした石があるよ。ふたりが刻んだ印は、その石に残ってる。'],oldRoadHint,roadWarning);
  if(state==='examined')return beat(state,['おばあさん','印の石なら、庭先の苔むした石だよ。山道へ出るなら、祠の鏡まで戻らず、手前で枝分かれする小径を行くといい。'],roadWarning);
 }
 if(id==='tea'&&state==='invited')return beat('heard',
  ['緋月','……あったかい。'],
  ['おばあさん','昔もね、旅のふたりがあの水路を直してくれてね。人と鬼で、泥だらけになって帰ってきたよ。'],
  ['緋月','人と鬼が、一緒に旅を？'],
  ['おばあさん','ああ。次の朝、山道を越えていった。庭先の苔むした石に、ふたりで刻んだ印がまだあるよ。'],
  oldRoadHint,
  roadWarning,
  ['緋月','……わたしも、その印を見てみたい。']);
 if(id==='trail-stone'&&(state==='heard'||state==='examined'))return beat('examined',
  ['緋月','苔の下に、花びらが二つ。片方だけ、先が欠けてる。'],
  ['緋月','同じ印が、山の向こうにも残ってるかもしれない。']);
}

export const TEA_SEAT=Object.freeze({x:8.05,z:-7.79,angle:0,duration:5.8});
