import {isGoodsRoomInstance} from './room-service-kind.mjs?v=npcContext1';
// Conversation state is read from the same saved campaign flags as the world.
// Room plans and geometry can be shared, but neither people nor story state is.
import {WIND_FLAGS} from './wind-chapter-story.mjs?v=oldRoadHint1';
import {WIND_ROAD_DIALOGUES} from './wind-field-text.mjs?v=woodworkVillage1';
import {roomPlotFor,roomTemplateFor} from './room-entrances.mjs?v=woodworkVillage1';
import {FOREST_CONTRACT_FLAG} from './forest-dungeon-story.mjs?v=forestMiasmaTrial2';
export {FOREST_CONTRACT_FLAG};
export function npcStoryContext(state={}){
 const handled=Array.isArray(state.handled)?state.handled:[];
 return Object.freeze({mizuchiResolved:Boolean(state.mizuchiResolved),lakeCrossed:Boolean(state.lakeCrossed),earthResolved:Boolean(state.earthResolved),windFlags:Number(state.windFlags)||0,forestRestored:handled.includes(FOREST_CONTRACT_FLAG),warajiRestored:handled.includes('rare-waraji-spirit')});
}
const roomAfter={
 'tea-guest': ['mizuchiResolved','漁師さんたちが舟で戻ってくるようになって、茶店もにぎやかになったわ。'],
 'fisher-son':['mizuchiResolved','父ちゃんが舟を出したよ。今夜は魚が食べられるかな。'],
 'inn-traveller':['mizuchiResolved','湖の水が戻ったそうだね。明日は向こう岸へ向かおうかな。'],
 'earth-tea-guest':['earthResolved','また窯に火が入ったよ。焼き物ができるまで、ここでお茶にしよう。'],
 'earth-inn-guest':['earthResolved','この里の土鈴の音を聞けてよかった。お土産を選びに行こう。'],
 'bridge-keeper-son':['windRestored','父ちゃんが橋を渡る人を見送っていたよ。風車もよく回るんだ。'],
 'bridge-home-b-weaver':['windRestored','今日は外に洗濯物を干せるよ。風がちょうどいいね。'],
 'bridge-inn-guest':['windRestored','ようやく橋を渡れるね。明日は東の海を見に行こうと思う。'],
 'bridge-shop-customer':['windRestored','橋を渡った先で船に乗るんだ。旅の道具を選んでいるよ。'],
 'woodwork-master':['forestRestored','森を育て直す仕事から始めよう。木を大事に使うことも忘れずにな。'],
 'woodwork-stockkeeper':['forestRestored','まだ材木は多くないが、手入れの必要な木から少しずつ運んでくるそうだ。'],
 'woodwork-inn-traveller':['forestRestored','職人さんたちが森の手入れの相談をしていたよ。次に来る時が楽しみだ。'],
};
export function roomResidentLine(npc,progress={}){
 const p=npcStoryContext(progress),after=roomAfter[npc.id];
 return after&&(after[0]==='windRestored'?Boolean(p.windFlags&WIND_FLAGS.bond):p[after[0]])?after[1]:npc.baseLine??npc.line;
}
const windAfter={
 'bridge-rope-worker':[['綱を編む男','橋を渡る人が増えたよ。綱もしっかり編み直して、みんなを迎えないとな。']],
 'bridge-cloth-woman':[['村の女','向こうの里の子たちが風車を持って遊びに来たの。昔みたいね。']],
 'wind-bridge-keeper':[['橋守','橋を渡る人たちの無事が何よりだ。風にも感謝せんとな。']],
 'wind-sea-overlook':[['緋月','穏やかな風が吹いてる。海の向こうへ行ってみたいな。']],
};
const forestAfter={
 'woodwork-forester':[['木こり','森を育てるための手入れを再開するよ。御神木の森には手を付けん。']],
 'woodwork-villager':[['村人','桶はまだできないけれど、職人さんたちがまた仕事を始めるそうだよ。'],['村人','子供たちも森で木の実を拾ってきたの。こんな笑顔、久しぶりだよ。']],
 'woodwork-apprentice':[['木工職人','使える木を大切に選んで、また道具を作ろうと思う。'],['木工職人','新しい苗も用意したよ。今度は俺たちが、次の世代のために森を育てるんだ。']],
};
export function windRoadDialogue(id,progress={}){
 const p=npcStoryContext(progress);
 if(id==='wind-traveler'&&p.warajiRestored)return [['旅人','あんなに元気な草鞋だったんだ。どこかで誰かの旅を支えているといいのう。']];
 return (p.forestRestored?forestAfter[id]:null)??(p.windFlags&WIND_FLAGS.bond?windAfter[id]:null)??WIND_ROAD_DIALOGUES[id]??null;
}
// An actual exterior building determines the service name, even when it
// shares a chain uniform or the interior template of another village.

export function roomServiceIdentity(zone,instanceId,template){
 const plot=roomPlotFor(zone,instanceId);
 if(!plot||roomTemplateFor(zone,instanceId)!==template||!['inn','tea','gear'].includes(template))return null;
 const kind=template==='inn'?'inn':template==='gear'?'gear':isGoodsRoomInstance(instanceId)?'goods':'tea';
 const role=kind==='inn'?'仲居':kind==='gear'?'店主':'店員';
 const region={'lake':'湖畔','earth':'土鈴','bridge-village':'橋守・西','east-port':'橋守・東','woodwork-village':'雫森'}[zone];
 const label=plot.title==='鉄灯の兵具屋'?plot.title+'・'+region+'店':plot.title==='道具屋'&&zone==='bridge-village'?'橋守の道具屋・西':plot.title==='道具屋'&&zone==='east-port'?'橋守の道具屋・東':plot.title.includes(region?.split('・')[0]??'')?plot.title:region+'の'+plot.title;
 return {id:zone+':'+instanceId+':'+role,title:plot.title,label,name:label+'の'+role,kind};
}

// Returning to the opening village is allowed. The elders know only what
// Hizuki has already experienced; avoid sending the player to an old objective.
export function sawaneReturnDialogue(id,progress={}){
 const p=npcStoryContext(progress);
 if(!p.mizuchiResolved||!['farmer','host'].includes(id))return null;
 const lines=p.forestRestored?
  {farmer:['森を育てるには、人の手もいるんじゃな。田も森も、大事に世話をせんとな。'],host:['遠くまで旅をしてきたんだねえ。ここではゆっくり休んでおいき。']}:
 p.windFlags&WIND_FLAGS.bond?
  {farmer:['海の向こうまで旅をするんかい。風と水には気をつけるんじゃぞ。'],host:['白妙さんも一緒なのかい。二人とも、どうか元気でね。']}:
 p.earthResolved?
  {farmer:['土鈴の里まで行ってきたんか。あの里の器は、よく長持ちするんじゃ。'],host:['お帰り。ずいぶん歩いてきたんだねえ。お茶でも飲んでいきなさい。']}:
 {farmer:['湖の水も戻ったそうじゃな。水の恵みは大切にせんとな。'],host:['湖の村の人たちも喜んでいるだろうね。よかったねえ。']};
 return lines[id];
}
