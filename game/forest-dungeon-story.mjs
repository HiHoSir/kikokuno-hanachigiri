// The three observations can be discovered in either direction; no duplicate flags.
import {FOREST_LOCAL_POINTS as P,FOREST_CACHES,FOREST_LOCAL_GATES,forestLocalTerrain,forestLocalStream,forestLocalWalkable,walkForestLocal} from './forest-dungeon-layout.mjs?v=fieldAudit1';
import {clearEncounterFootprint,encounterRadius,chooseHabitatEnemy,waterEnemyCandidate} from './encounter-habitats.mjs?v=hermitCoastEncounter1';
export const FOREST_CONTRACT_FLAG='forest-contract';
export const FOREST_DISCOVERY_IDS=Object.freeze(['forest-dense-seen','forest-gap-seen','forest-history-seen']);
export const FOREST_TESTIMONY_FLAG='forest-testimony';
export const FOREST_ANGER_FLAG='forest-anger-quelled',FOREST_WOODCUTTER_FLAG='forest-woodcutter-agreed',FOREST_BOUNDARY_FLAG='forest-boundary-renewed';
export const FOREST_CHAPTER_FLAGS=Object.freeze([FOREST_TESTIMONY_FLAG,FOREST_ANGER_FLAG,FOREST_WOODCUTTER_FLAG,FOREST_BOUNDARY_FLAG,FOREST_CONTRACT_FLAG]);
export const FOREST_WOODCUTTER_MARKER=Object.freeze({id:'forest-reconcile-forester',zone:'forest-sanctum',x:-3.1,z:3.7,r:1.65,asset:'fisher-indigo',wardrobe:'woodwork-forester',yaw:1.6});
export const FOREST_BOUNDARY_MARKER=Object.freeze({id:'forest-boundary-renew',zone:'forest-sanctum',x:-5.0,z:1.8,r:1.65});
export function forestWoodcutterPresent(zone,ids=[]){
 const stage=forestChapterStage(ids),away=stage==='woodcutter'||stage==='boundary'||stage==='contract';
 return zone==='forest-sanctum'?away:zone==='woodwork-village'?!away:false;
}
export function forestConfrontation(ids=[]){
 return forestChapterStage(ids)==='confront'?{id:FOREST_ANGER_FLAG,zone:'forest-sanctum',enemy:'forestWrath',x:0,z:0,center:{x:0,z:0},minGap:5.1,repeatable:false}:null;
}
export const FOREST_AFTER_VICTORY_PAGES=Object.freeze([
 ['御神木の精','……わしは、守ろうとしていた森の小さな命さえ、見失っていたのか。'],['緋月','木を守ることと、森を育てること。その両方ができるはずだよ。'],['木こり','おおい！　無事か！　森の奥で何かが起きたと聞いて、いてもたってもいられなんだ。'],['白妙','木こりさんが来てくれたわ。二人で話を聞きましょう。']
]);
export const FOREST_TESTIMONY_PAGES=Object.freeze([
 ['緋月','森の奥で、昔の仕事小屋を見つけたよ。木を植えた数と、切った数が記されていた。'],
 ['木こり','あれは、ずっと昔から受け継いだ仕事帳だ。先代は、一年に切る木の数より、新しく植える木の数を大切にしていた。'],
 ['白妙','境を示す木札のことも書いてありました。ある年から、切る木の数だけが増えています。'],
 ['木こり','……大雨で橋や家が壊れた年があってな。村の暮らしを立て直そうと急ぐうち、約束の境を越えてしまった。'],
 ['木こり','切ってはならない森に斧を入れたのは、わしら人間だ。誰かのせいにしてはならん。'],
 ['緋月','御神木が怒るのも無理はないね。でも、全部の木を切らなければいいわけでもなかった。'],
 ['白妙','自然に育った森を守り、人が植えた林は手入れを続ける。私たちが見てきたこと、この話と一緒に御神木に伝えましょう。'],
 ['木こり','……わしにはまだ、御神木の前へ出る勇気がない。けれど、森を育て直す覚悟はある。どうか、わしらの言葉を届けてくれ。'],
 ['','木こりから、古い約束の証言を聞いた。']
]);
export function forestVillageTestimony(ids=[]){return forestChapterStage(ids)==='testimony'?{pages:FOREST_TESTIMONY_PAGES,action:'woodcutter-testimony'}:null;}
export const FOREST_REWARD_PAGES=Object.freeze([
 ['御神木の精','森に再び、風と光が戻った。これを持ってお行き。'],['御神木の精','枝の響きに、わしらの約束を宿したものだ。'],['','森の木琴を手に入れた！'],
 ['緋月','……あれ？　刀が震えてる。今まで出会ったみんなの声が聞こえるような……。'],
 ['白妙','水、大地、風、そして木。あなたが結んできた四つの縁が、今の花契りに応えたのね。'],
 ['','四つの縁の光が、緋月の刀に宿った。','forest-awakening'],
 ['緋月','みんなの力を借りて、もっと強くなれるんだね。'],
 ['','緋月は、水の剣戟・大地の剣戟・風の剣戟・木の剣戟を特技として覚えた！'],
 ['','……約束を、いつまで守れる。','forest-black-thread'],['緋月','今のは……御神木の声じゃない！'],['白妙','あの黒い靄。消えたのではなく、一筋だけ森の外へ流れていったような……。']
]);
const discovered=ids=>FOREST_DISCOVERY_IDS.every(id=>ids.includes(id));
export function forestChapterStage(ids=[]){
 if(!discovered(ids))return 'observe';
 if(!ids.includes(FOREST_ANGER_FLAG)&&!ids.includes(FOREST_TESTIMONY_FLAG))return 'testimony';
 if(!ids.includes(FOREST_ANGER_FLAG))return 'confront';
 if(!ids.includes(FOREST_WOODCUTTER_FLAG))return 'woodcutter';
 if(!ids.includes(FOREST_BOUNDARY_FLAG))return 'boundary';
 if(!ids.includes(FOREST_CONTRACT_FLAG))return 'contract';
 return 'restored';
}
export function advanceForestChapter(ids=[],event){
 const stage=forestChapterStage(ids);
 const id=stage==='testimony'&&event==='woodcutter-testimony'?FOREST_TESTIMONY_FLAG:stage==='confront'&&event==='anger-victory'?FOREST_ANGER_FLAG:stage==='woodcutter'&&event==='woodcutter-agreement'?FOREST_WOODCUTTER_FLAG:stage==='boundary'&&event==='boundary-renewed'?FOREST_BOUNDARY_FLAG:stage==='contract'&&event==='contract'?FOREST_CONTRACT_FLAG:null;
 return id&&!ids.includes(id)?[...ids,id]:ids;
}
// The old production saves have only observations. Later flags are accepted
// only in the order the victory, the human vow, and the renewed contract arise.
export function validForestProgress(ids=[],windFlags=0){
 const testimony=ids.includes(FOREST_TESTIMONY_FLAG),victory=ids.includes(FOREST_ANGER_FLAG),promise=ids.includes(FOREST_WOODCUTTER_FLAG),boundary=ids.includes(FOREST_BOUNDARY_FLAG),contract=ids.includes(FOREST_CONTRACT_FLAG);
 if(!testimony&&!victory&&!promise&&!boundary&&!contract)return true;
 return Boolean(windFlags&16)&&discovered(ids)&&(!promise||victory)&&(!boundary||promise)&&(!contract||boundary);
}

export const FOREST_LOCAL_MARKERS=Object.freeze([
 {id:'forest-dense-observe',zone:'forest-dungeon',...P.dense,r:1.65},
 {id:'forest-gap-observe',zone:'forest-dungeon',...P.gap,r:1.65},
 {id:'forest-work-observe',zone:'forest-dungeon',...P.hut,r:1.5},
 {id:'forest-sacred-observe',zone:'forest-sanctum',...P.contract,r:1.9},
 FOREST_WOODCUTTER_MARKER,FOREST_BOUNDARY_MARKER,
 ...FOREST_CACHES.map(c=>({...c,zone:'forest-dungeon'}))
].map(Object.freeze));
const observations={
 'forest-dense-observe':{flag:FOREST_DISCOVERY_IDS[0],first:[['緋月','杉がこんなにたくさん生えているのに、どこか寂しい森だね。'],['白妙','地面に光が届いていないわ。若い木も細くて、草がほとんど育っていない。']],repeat:[['白妙','森は木の数だけでなく、そこに育つ命も大切なのね。']]},
 'forest-gap-observe':{flag:FOREST_DISCOVERY_IDS[1],first:[['緋月','倒れた木の奥から光が差してる。ここだけ草や若木が元気だ！'],['白妙','木が一本なくなったことで、ほかの命が育つ場所ができたのね。']],repeat:[['緋月','木の間から光が入ると、小さな命も育つんだね。']]}
};
const withNextObjective=(beat,handled)=>beat.flag&&discovered([...handled,beat.flag])?{...beat,pages:[...(beat.flag===FOREST_DISCOVERY_IDS[2]?beat.pages.slice(0,-1):beat.pages),['白妙','森の様子は三つとも確かめられたわ。集落へ戻って、木こりさんに昔の約束を聞きましょう。']]}:beat;
export function forestLocalStory(id,handled=[]){
 if(observations[id]){const o=observations[id],seen=handled.includes(o.flag);return withNextObjective({pages:seen?o.repeat:o.first,flag:seen?null:o.flag},handled);}
 if(id==='forest-work-observe'){
  const seen=handled.includes(FOREST_DISCOVERY_IDS[2]);return withNextObjective({pages:seen?[['白妙','神域を守りながら、木を植え育ててきた記録ね。']]:[['緋月','昔の作業小屋だ。こんなところに、木を植えた数まで書いてある。'],['白妙','必要な分だけ木を切って、若い木を育てていたのね。森を育てるのも、木こりたちの務めだったんだわ。'],['緋月','……この後の記録だけ、急に木を切った数が増えている。'],['白妙','神域との境を示す木札まで倒されている。御神木が怒ったのには、理由があったのね。'],['緋月','木こりさんなら、この帳面を知っているかもしれない。森の様子を確かめ終えたら、集落へ戻って詳しく聞こう。']],flag:seen?null:FOREST_DISCOVERY_IDS[2]},handled);}
 if(id===FOREST_BOUNDARY_MARKER.id){
  if(forestChapterStage(handled)!=='boundary')return null;
  return {pages:[['緋月','この古い木札が、森と植林の境だったんだ。'],['木こり','先代たちの約束を、俺たちが違えてしまった。言葉だけでは、もう信じてもらえん。','forest-boundary-approach'],['木こり','この先は神域。人の植えた林は責任を持って手入れする。もう一度ここに境を立てよう。'],['','木こりは古い境の木札を立て直した。','forest-boundary-raise'],['御神木の精','……今度は、その木札が倒れぬよう。共に守っていこう。']],flag:null,action:'boundary-renewed'};
 }
 if(id===FOREST_WOODCUTTER_MARKER.id){
  if(!forestWoodcutterPresent('forest-sanctum',handled))return null;
  if(forestChapterStage(handled)==='boundary')return {pages:[['木こり','神域との境に古い木札がある。まずはあれを立て直そう。']],flag:null};
  if(forestChapterStage(handled)==='contract')return {pages:[['木こり','神域は守る。植えた林は育てる。今度こそ、守り抜くよ。']],flag:null};
  return {pages:[['木こり','木の恵みを、もらうことばかり考えていた。それではいかんかったな。'],['白妙','木が密になりすぎた植林では、地面に光が届かず、小さな命が育たなくなっています。'],['木こり','人が植えた林は、ちゃんと間伐して世話をする。必要な分だけ使い、新たな木も育てる。神域の自然な森には手を出さない。'],['御神木の精','……人の手で育った森は、人が育て続けるのか。'],['木こり','まずは守れなかった境を立て直す。あの古い木札のところへ行こう。']],flag:null,action:'woodcutter-agreement'};
 }
 if(id==='forest-sacred-observe'){
  const d=handled.includes(FOREST_DISCOVERY_IDS[0]),g=handled.includes(FOREST_DISCOVERY_IDS[1]),stage=forestChapterStage(handled);
  if(stage==='testimony')return {pages:[['御神木の精','人の手で育てる森だと？　ならば、森を育てるという人の声を聞かせよ。'],['白妙','昔の仕事帳のことを、集落の木こりさんに聞いてみましょう。']],flag:null};
  if(stage==='restored')return {pages:[['御神木の精','静かに耳を澄ませてみよ。小さな命の声が聞こえるじゃろう。']],flag:null};
  if(stage==='boundary')return {pages:[['白妙','言葉だけでなく、二人の約束を形にしましょう。西側の古い境の木札へ行きましょう。']],flag:null};
  if(stage==='contract')return {pages:[['白妙','花結びは、離れた縁を結び直すもの。でも結ばれた縁がこれからどう続くのかは、二人に委ねられているのね。'],['緋月','それなら、これからのことを約束しよう。'],['木こり','神域は守る。人が植えた林は、光が届き、新しい命が育つように手を入れる。もらった恵みを次の世代へ返す。'],['御神木の精','わしも、森と共に生きる人を守ろう。人の言葉を聞き、森の声を伝えよう。'],['緋月','結ばれた縁に、これからの約束を。'],['白妙','……花契り。','flower-bond'],['','二つの言葉は、同じ花から伸びる二本の糸となり、森に結ばれた。'],['御神木の精','この契りは一度結べば終わりではない。毎年、木の数と森の命を共に確かめよう。'],['木こり','ああ。その約束を子や孫にも伝えよう。']],flag:null,action:'contract'};
  if(stage==='woodcutter')return {pages:[['御神木の精','お前たちの言葉は分かった。だが、木を育てる者自身の声も聞きたい。'],['白妙','あそこに木こりさんが来ているわ。']],flag:null};
  if(stage==='confront')return {pages:[['御神木の精','人の手が森を整えていた頃は、その音を好んでおった。'],['御神木の精','子供は木の実を拾い、木こりは苗を植えた。森も人も、同じ水と光を分け合っておった。','forest-memory'],['緋月','木こりさんから、昔の約束のことを聞いてきたよ。大雨のあとに村を救おうとして、境を越えてしまったんだって。'],['御神木の精','いつからか育てる音ではなく、奪う音ばかりになった。境の木札を越え、幼い命まで奪われた。人の斧など二度と入れさせぬ！'],['緋月','昔の小屋で、木を植えた記録と、倒された境の木札のことを読んだよ。'],['緋月','でも、木が密集して地面に光が届かない林もあったよ。'],['白妙','自然に育った神域と、人が植えた林は違うのです。植えた林は、育てるための手入れが必要なのです。'],['','……また、約束を破られるぞ。','forest-black-thread'],['白妙','今の声……？'],['御神木の精','人間の言葉など、もう信じぬ……！'],['','黒い靄が根や枝を巻き上げ、怒りが姿を得た。']],flag:null,action:'confront'};
  return {pages:[['白妙',d&&g?'古い作業小屋には、昔の森の手入れについて何か残されているかもしれないわ。':d?'沢の近くには、また違う森の姿があるかもしれないわ。':g?'木こりが手入れしていた森の様子も、確かめてみましょう。':'この森で何が起きているのか、もう少し確かめてみましょう。']],flag:null};
 }
 return null;
}
// Only post-victory reconciliation is automatic; the forest discoveries,
// human testimony and deliberate boss confrontation stay player-led.
const CONTINUATION=Object.freeze({
 woodcutter:Object.freeze({id:FOREST_WOODCUTTER_MARKER.id,target:{x:-3.1,z:4.35}}),
 boundary:Object.freeze({id:FOREST_BOUNDARY_MARKER.id,target:{x:-5.5,z:2.45}}),
 contract:Object.freeze({id:'forest-sacred-observe',target:{x:0,z:3.5}})
});
export function forestContinuationStep(handled=[]){
 const stage=forestChapterStage(handled),next=CONTINUATION[stage];
 return next?{stage,...next,beat:forestLocalStory(next.id,handled)}:null;
}
// Authored shrine paths from the original manual chapter QA (around the
// standing forester). Find the shortest collision-tested route, not a
// teleport or straight line through the NPC.
const STORY_WAYPOINTS=Object.freeze([
 {x:0,z:4.2},{x:-1,z:4.9},{x:-3.1,z:5.0},{x:-5.4,z:4.9},{x:-5.6,z:3.15},{x:0,z:8},{x:-.9,z:5},{x:-5.5,z:2.6},{x:-6.2,z:-3},{x:4,z:2.3},{x:5.4,z:-.7},{x:8,z:-1}
]);
export function planForestStoryWalk(from,to,walk){
 const points=[from,to,...STORY_WAYPOINTS],dist=points.map(()=>Infinity),prev=[],pending=new Set(points.map((_,i)=>i));dist[0]=0;
 while(pending.size){
  const i=[...pending].sort((a,b)=>dist[a]-dist[b])[0];if(!Number.isFinite(dist[i]))break;
  pending.delete(i);if(i===1)break;
  for(const j of pending){
   const a=points[i],b=points[j],len=Math.hypot(b.x-a.x,b.z-a.z);
   if(dist[i]+len>=dist[j])continue;
   const p={x:a.x,z:a.z};
   if(len>.001&&(walk(p,(b.x-a.x)/len,(b.z-a.z)/len,len)<len-.02||Math.hypot(p.x-b.x,p.z-b.z)>.025))continue;
   dist[j]=dist[i]+len;prev[j]=i;
  }
 }
 if(!Number.isFinite(dist[1]))return null;
 const route=[];for(let i=1;i!==0;i=prev[i])route.unshift({...points[i]});
 return route;
}
function forestEncounterProtected(p){return FOREST_LOCAL_GATES.some(g=>g.zone==='forest-dungeon'&&Math.hypot(p.x-g.inside.x,p.z-g.inside.z)<3.8)||FOREST_LOCAL_MARKERS.some(m=>m.zone==='forest-dungeon'&&Math.hypot(p.x-m.x,p.z-m.z)<3.0)||forestLocalTerrain('forest-dungeon',p.x,p.z).bridge;}
export function forestEncounterSafe(p){return forestEncounterProtected(p)||!forestLocalWalkable('forest-dungeon',p.x,p.z,.24);}
export function forestEncounterSite(p,heading,{height,obstacles,spawnObstacles,waterObstacles,random=Math.random}){
 if(forestEncounterSafe(p))return null;
 const L=Math.hypot(...heading);if(L<.001)return null;const [u,v]=heading.map(n=>n/L),zone='forest-dungeon',walkable=(x,z,r)=>forestLocalWalkable(zone,x,z,r);
 for(const a of [0,.30,-.30,.55,-.55]){const dx=u*Math.cos(a)-v*Math.sin(a),dz=u*Math.sin(a)+v*Math.cos(a);
  for(const gap of [3.6,3.25,3]){const q={x:p.x+dx*gap,z:p.z+dz*gap},t=forestLocalTerrain(zone,q.x,q.z),pool=forestLocalStream(q.x,q.z).d<2.4?'water':[[1.5,0],[-1.5,0],[0,1.5],[0,-1.5]].some(([x,z])=>height(q.x+x,q.z+z)>height(q.x,q.z)+.9)?'cliff':t.plantation>.45||t.road>1.6?'wood':t.gap>.45?'grass':'wood',enemy=chooseHabitatEnemy('forest',pool,random);
   const aquatic=waterEnemyCandidate('forest',zone,p,q,null,{height,waterAt:(x,z)=>{const a=forestLocalTerrain(zone,x,z);return a.water&&!a.bridge?{kind:'fresh',y:a.waterLevel}:null;},obstacles:waterObstacles,spawnObstacles:waterObstacles,safe:forestEncounterProtected,random});
   if(aquatic)return aquatic;
   if(forestEncounterSafe(q)||Math.abs(height(q.x,q.z)-height(p.x,p.z))>.55||!clearEncounterFootprint(q,{height,walkable,obstacles,spawnObstacles,radius:encounterRadius(enemy),safe:forestEncounterSafe}))continue;
   const end={...p};if(walkForestLocal(zone,end,dx,dz,gap,obstacles)<gap-.02||Math.hypot(end.x-q.x,end.z-q.z)>.03)continue;
   return {id:'forest-random-'+enemy,enemy,zone,...q,repeatable:true};
  }}
 return null;
}
