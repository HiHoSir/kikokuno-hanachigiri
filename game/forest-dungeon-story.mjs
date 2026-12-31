// The two observations can be discovered in either direction; no duplicate flags.
import {FOREST_LOCAL_POINTS as P,FOREST_CACHES,FOREST_LOCAL_GATES,forestLocalTerrain,forestLocalWalkable,walkForestLocal} from './forest-dungeon-layout.mjs?v=forestFallen1';
import {clearEncounterFootprint,encounterRadius} from './encounter-habitats.mjs?v=enemyRegions1';
export const FOREST_CONTRACT_FLAG='forest-contract';
export const FOREST_DISCOVERY_IDS=Object.freeze(['forest-dense-seen','forest-gap-seen']);
export const FOREST_ANGER_FLAG='forest-anger-quelled',FOREST_WOODCUTTER_FLAG='forest-woodcutter-agreed';
export const FOREST_CHAPTER_FLAGS=Object.freeze([FOREST_ANGER_FLAG,FOREST_WOODCUTTER_FLAG,FOREST_CONTRACT_FLAG]);
export const FOREST_WOODCUTTER_MARKER=Object.freeze({id:'forest-reconcile-forester',zone:'forest-sanctum',x:-3.1,z:3.7,r:1.65,asset:'fisher-indigo',wardrobe:'woodwork-forester',yaw:1.6});
export function forestWoodcutterPresent(zone,ids=[]){
 const stage=forestChapterStage(ids),away=stage==='woodcutter'||stage==='contract';
 return zone==='forest-sanctum'?away:zone==='woodwork-village'?!away:false;
}
export function forestConfrontation(ids=[]){
 return forestChapterStage(ids)==='confront'?{id:FOREST_ANGER_FLAG,zone:'forest-sanctum',enemy:'forestWrath',x:0,z:0,center:{x:0,z:0},minGap:5.1,repeatable:false}:null;
}
export const FOREST_AFTER_VICTORY_PAGES=Object.freeze([
 ['御神木の精','……わしは、守ろうとしていた森の小さな命さえ、見失っていたのか。'],['緋月','木を守ることと、森を育てること。その両方ができるはずだよ。'],['木こり','おおい！　無事か！　森の奥で何かが起きたと聞いて、いてもたってもいられなんだ。'],['白妙','木こりさんが来てくれたわ。二人で話を聞きましょう。']
]);
export const FOREST_REWARD_PAGES=Object.freeze([
 ['御神木の精','森に再び、風と光が戻った。これを持ってお行き。'],['御神木の精','枝の響きに、わしらの約束を宿したものだ。'],['','森の木琴を手に入れた！'],['白妙','……あの黒い靄。消えたのではなく、森の外へ流れていったような……。']
]);
const discovered=ids=>FOREST_DISCOVERY_IDS.every(id=>ids.includes(id));
export function forestChapterStage(ids=[]){
 if(!discovered(ids))return 'observe';
 if(!ids.includes(FOREST_ANGER_FLAG))return 'confront';
 if(!ids.includes(FOREST_WOODCUTTER_FLAG))return 'woodcutter';
 if(!ids.includes(FOREST_CONTRACT_FLAG))return 'contract';
 return 'restored';
}
export function advanceForestChapter(ids=[],event){
 const stage=forestChapterStage(ids);
 const id=stage==='confront'&&event==='anger-victory'?FOREST_ANGER_FLAG:stage==='woodcutter'&&event==='woodcutter-agreement'?FOREST_WOODCUTTER_FLAG:stage==='contract'&&event==='contract'?FOREST_CONTRACT_FLAG:null;
 return id&&!ids.includes(id)?[...ids,id]:ids;
}
// The old production saves have only observations. Later flags are accepted
// only in the order the victory, the human vow, and the renewed contract arise.
export function validForestProgress(ids=[],windFlags=0){
 const victory=ids.includes(FOREST_ANGER_FLAG),promise=ids.includes(FOREST_WOODCUTTER_FLAG),contract=ids.includes(FOREST_CONTRACT_FLAG);
 if(!victory&&!promise&&!contract)return true;
 return Boolean(windFlags&16)&&discovered(ids)&&(!promise||victory)&&(!contract||promise&&victory);
}

export const FOREST_LOCAL_MARKERS=Object.freeze([
 {id:'forest-dense-observe',zone:'forest-dungeon',...P.dense,r:1.65},
 {id:'forest-gap-observe',zone:'forest-dungeon',...P.gap,r:1.65},
 {id:'forest-work-observe',zone:'forest-dungeon',...P.hut,r:1.5},
 {id:'forest-sacred-observe',zone:'forest-sanctum',...P.contract,r:1.9},
 FOREST_WOODCUTTER_MARKER,
 ...FOREST_CACHES.map(c=>({...c,zone:'forest-dungeon'}))
].map(Object.freeze));
const observations={
 'forest-dense-observe':{flag:FOREST_DISCOVERY_IDS[0],first:[['緋月','杉がこんなにたくさん生えているのに、どこか寂しい森だね。'],['白妙','地面に光が届いていないわ。若い木も細くて、草がほとんど育っていない。']],repeat:[['白妙','森は木の数だけでなく、そこに育つ命も大切なのね。']]},
 'forest-gap-observe':{flag:FOREST_DISCOVERY_IDS[1],first:[['緋月','倒れた木の奥から光が差してる。ここだけ草や若木が元気だ！'],['白妙','木が一本なくなったことで、ほかの命が育つ場所ができたのね。']],repeat:[['緋月','木の間から光が入ると、小さな命も育つんだね。']]}
};
export function forestLocalStory(id,handled=[]){
 if(observations[id]){const o=observations[id],seen=handled.includes(o.flag);return {pages:seen?o.repeat:o.first,flag:seen?null:o.flag};}
 if(id==='forest-work-observe')return {pages:[['緋月','昔はここで森の手入れをしていたみたい。']],flag:null};
 if(id===FOREST_WOODCUTTER_MARKER.id){
  if(!forestWoodcutterPresent('forest-sanctum',handled))return null;
  if(forestChapterStage(handled)==='contract')return {pages:[['木こり','神域は守る。植えた林は育てる。今度こそ、守り抜くよ。']],flag:null};
  return {pages:[['木こり','木の恵みを、もらうことばかり考えていた。それではいかんかったな。'],['白妙','木が密になりすぎた植林では、地面に光が届かず、小さな命が育たなくなっています。'],['木こり','人が植えた林は、ちゃんと間伐して世話をする。必要な分だけ使い、新たな木も育てる。神域の自然な森には手を出さない。'],['御神木の精','……人の手で育った森は、人が育て続けるのか。ならば、その約束を信じてみよう。']],flag:null,action:'woodcutter-agreement'};
 }
 if(id==='forest-sacred-observe'){
  const d=handled.includes(FOREST_DISCOVERY_IDS[0]),g=handled.includes(FOREST_DISCOVERY_IDS[1]),stage=forestChapterStage(handled);
  if(stage==='restored')return {pages:[['御神木の精','静かに耳を澄ませてみよ。小さな命の声が聞こえるじゃろう。']],flag:null};
  if(stage==='contract')return {pages:[['木こり','森の恵みに感謝して、これからも大切に手を入れていく。'],['御神木の精','わしも、森を育む人を見守ろう。今度は共に、この森を守るのだ。'],['緋月','じゃあ、花契りを交わそう。'],['白妙','結ばれた縁に、新しい約束を。','flower-bond']],flag:null,action:'contract'};
  if(stage==='woodcutter')return {pages:[['御神木の精','お前たちの言葉は分かった。だが、木を育てる者自身の声も聞きたい。'],['白妙','あそこに木こりさんが来ているわ。']],flag:null};
  if(stage==='confront')return {pages:[['御神木の精','幾度も、必要以上に木を奪われた。幼い命までも。人の斧など、二度と入れさせぬ！'],['緋月','でも、木が密集して地面に光が届かない林もあったよ。'],['白妙','自然に育った神域と、人が植えた林は違うのです。植えた林は、育てるための手入れが必要なのです。'],['御神木の精','人間の言葉など、もう信じぬ……！'],['','黒い靄が根や枝を巻き上げ、怒りが姿を得た。']],flag:null,action:'confront'};
  return {pages:[['白妙',d?'沢の近くには、また違う森の姿があるかもしれないわ。':g?'木こりが手入れしていた森の様子も、確かめてみましょう。':'この森で何が起きているのか、もう少し確かめてみましょう。']],flag:null};
 }
 return null;
}
export function forestEncounterSafe(p){return FOREST_LOCAL_GATES.some(g=>g.zone==='forest-dungeon'&&Math.hypot(p.x-g.inside.x,p.z-g.inside.z)<3.8)||FOREST_LOCAL_MARKERS.some(m=>m.zone==='forest-dungeon'&&Math.hypot(p.x-m.x,p.z-m.z)<3.0)||forestLocalTerrain('forest-dungeon',p.x,p.z).bridge||!forestLocalWalkable('forest-dungeon',p.x,p.z,.24);}
export function forestEncounterSite(p,heading,{height,obstacles,spawnObstacles,random=Math.random}){
 if(forestEncounterSafe(p))return null;
 const L=Math.hypot(...heading);if(L<.001)return null;const [u,v]=heading.map(n=>n/L),zone='forest-dungeon',walkable=(x,z,r)=>forestLocalWalkable(zone,x,z,r);
 for(const a of [0,.30,-.30,.55,-.55]){const dx=u*Math.cos(a)-v*Math.sin(a),dz=u*Math.sin(a)+v*Math.cos(a);
  for(const gap of [3.6,3.25,3]){const q={x:p.x+dx*gap,z:p.z+dz*gap},t=forestLocalTerrain(zone,q.x,q.z),pool=t.road>1.6?['kodama','tanuki','weasel']:['weasel','susuki','tanuki'],enemy=pool[Math.min(pool.length-1,Math.floor(random()*pool.length))];
   if(forestEncounterSafe(q)||Math.abs(height(q.x,q.z)-height(p.x,p.z))>.55||!clearEncounterFootprint(q,{height,walkable,obstacles,spawnObstacles,radius:encounterRadius(enemy),safe:forestEncounterSafe}))continue;
   const end={...p};if(walkForestLocal(zone,end,dx,dz,gap,obstacles)<gap-.02||Math.hypot(end.x-q.x,end.z-q.z)>.03)continue;
   return {id:'forest-random-'+enemy,enemy,zone,...q,repeatable:true};
  }}
 return null;
}
