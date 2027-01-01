import {loadHermitModel,updateHermitIdle} from '../../hermit-model.mjs?v=hermitV10cIdle1';
import {registerNpcFacing,updateNpcFacing} from '../../npc-conversation.mjs?v=npcShared1';
import {facingTarget} from '../../interaction-range.mjs?v=fieldAudit1';
import {celActor} from '../../character-cel.mjs?v=contactGrade1';
import {loadLakeResidentModel} from '../../lake-residents.mjs?v=walkAssist1';
import {WARDROBES,fitWardrobe} from './wardrobes.mjs?v=villageLife1';
import {toWorld} from './plans.mjs?v=fieldAudit1';
import {roomResidentLine} from '../../npc-narrative.mjs?v=firstAwakening1';
import {roomTemplateFor} from '../../room-entrances.mjs?v=firstAwakening1';

// Room residents are their own people: never duplicate the outdoor cast or
// another room's resident. The wardrobe shares only the accepted base mesh.
const CAST=Object.freeze(Object.fromEntries(Object.entries({
 'woodwork-stock':{id:'woodwork-stockkeeper',x:226,z:148,yaw:.63,r:.21,approach:{x:204,z:148},name:'材木番',line:'今朝も在庫を数えたが、もうほとんど残っとらん。'},
 'woodwork-workshop':{id:'woodwork-master',x:226,z:140,yaw:.55,r:.21,approach:{x:204,z:140},name:'木工の親方',line:'頼まれた仕事があるんだが、木が届かんので困っておる。'},
 'cedar-home':{id:'farm-daughter',x:76,z:141,yaw:1.05,r:.15,approach:{x:106,z:141},name:'農家の娘',line:'畑から大根を抜いてきたよ。お母さんと土を落としたら、びっくりするくらい真っ白になったの。'},
 'plaster-home':{id:'weaver',x:254,z:117,yaw:-.48,r:.21,approach:{x:228,z:144},name:'機織りの職人',line:'この藍の糸、一本ずつ織っていくとね、布に水の筋みたいな模様が出るんだよ。'},
 home:{id:'fisher-son',x:133,z:118,yaw:.75,r:.15,approach:{x:161,z:118},name:'漁師の息子',line:'網は父ちゃんが毎朝広げて干すんだ。今日は舟を出せなかったから、まだ乾いたままだよ。'},
 tea:{id:'tea-guest',x:247,z:130,yaw:-.82,r:.21,approach:{x:223,z:130},name:'茶店の客',line:'今日は舟が出ないから、いつもより静かね。こういう日は団子を食べながら一休みするの。'},
 inn:{id:'inn-traveller',x:226,z:318,yaw:1.2,r:.21,approach:{x:255,z:318},name:'宿の旅人',line:'湖の向こうまで行くつもりだったんだが、舟が出ないって聞いてな。水が戻るまで、ここで待つことにしたよ。'}
}).map(([id,npc])=>[id,Object.freeze([Object.freeze({...npc,asset:WARDROBES[npc.id].asset,wardrobe:npc.id,approach:Object.freeze(npc.approach)})])])));
const WIND_CAST=Object.freeze({
 'earth-tea':{id:'earth-tea-guest',name:'窯元の客',line:'今は粘土が届かなくて、器を焼けないんだ。ここで一息ついているよ。'},
 'earth-inn':{id:'earth-inn-guest',name:'器を買いに来た旅人',line:'土鈴の里の焼き物を買いに来たんだけど、窯の火が止まっているそうだ。'},
 'wind-road-tea':{id:'wind-indoor-guest',name:'茶屋の客',line:'街道を歩いてきたので、ここで一休みしているんだ。'},
 'woodwork-home-a':{id:'woodwork-home-daughter',name:'村の娘',line:'お父さんがお椀を彫るのを手伝っているの。'},
 'woodwork-home-b':{id:'woodwork-home-woman',name:'村人',line:'この座卓も昔、知り合いの木工職人に作ってもらったのよ。'},
 'woodwork-goods':{id:'woodwork-goods-customer',name:'旅の客',line:'森へ入るなら、薬草を用意しておかないとね。'},
 'woodwork-inn':{id:'woodwork-inn-traveller',name:'旅人',line:'雫森の木工品を買いに来たが、今は品が少ないようだ。'},
 'east-port-home-a':{id:'east-port-resident-a',name:'村の娘',line:'凧の紙は一枚ずつ丁寧に貼るの。'},
 'east-port-home-b':{id:'east-port-resident-b',name:'布職人',line:'風を受ける帆は丈夫な布で織るんだ。'},
 'east-port-home-c':{id:'east-port-resident-c',name:'村の織り手',line:'海の向こうにもこの布を届けたいね。'},
 'east-port-home-d':{id:'east-port-resident-d',name:'浜の子',line:'浜で拾った貝を集めているんだ。'},
 'east-port-home-e':{id:'east-port-resident-e',name:'船乗りの息子',line:'祖父さんに風の読み方を教わっているよ。'},
 'east-port-home-f':{id:'east-port-resident-f',name:'村人',line:'船が戻ってくるのを見るのが好きさ。'},
 'east-port-boatwright':{id:'east-port-resident-ship',name:'船大工の弟子',line:'帆と船底を点検しているところさ。'},
 'east-port-shop':{id:'east-port-resident-shop',name:'旅の客',line:'海へ出る前に道具をそろえたいの。'},
 'east-port-inn':{id:'east-port-resident-inn',name:'旅人',line:'海の向こうへ行く日を楽しみにしているよ。'},

 'bridge-keeper-home':{id:'bridge-keeper-son',name:'橋守の息子',line:'父ちゃんは橋の具合を見に行ったよ。風が弱まるといいな。'},
 'bridge-home-a':{id:'bridge-home-a-daughter',name:'村の娘',line:'風車の紙を折るのを手伝っているの。向こうの里にも届けたいな。'},
 'bridge-home-b':{id:'bridge-home-b-weaver',name:'村の織り手',line:'風が強いから洗濯物は家の中で干しているんだ。'},
 'bridge-tool-shop':{id:'bridge-shop-customer',name:'旅の客',line:'橋を渡る前に道具をそろえておかないとね。'},
 'bridge-inn':{id:'bridge-inn-guest',name:'旅人',line:'風が静まるまで、ここで待つことにしたよ。'}
});
// Template-only calls are explicitly the standalone room previews. The live
// game supplies both zone and instance; unknown locations do not borrow cast.
const zoneInstances=Object.freeze({
 'bridge-village':new Set(['bridge-keeper-home','bridge-home-a','bridge-home-b','bridge-tool-shop','bridge-inn']),
 'east-port':new Set(['east-port-home-a','east-port-home-b','east-port-home-c','east-port-home-d','east-port-home-e','east-port-home-f','east-port-boatwright','east-port-shop','east-port-inn']),
 'woodwork-village':new Set(['woodwork-home-a','woodwork-home-b','woodwork-goods','woodwork-inn','woodwork-shop','woodwork-timber'])
});
export const roomResidents=(id,travellerDeparted=false,zone='lake',instanceId=null,progress={})=>{
 if(id==='hermit'){
  if(instanceId!==null&&(zone!=='world'||instanceId!=='fuujin-hermit'))return [];
  return [{id:'fuujin-hermit',name:'仙人',x:149,z:114,yaw:0,r:.24,approach:{x:149,z:151},model:'hermit',palette:'wind',line:'風を読むのじゃ。'}];
 }
 const base=CAST[id]??[];
 if(instanceId!==null&&!['world','windfield'].includes(zone)&&roomTemplateFor(zone,instanceId)!==id)return [];
 let cast=[];
 if(zone==='lake'&&(instanceId===null||instanceId===id&&['tea','inn','home','cedar-home','plaster-home'].includes(id)))cast=base.filter(n=>!travellerDeparted||n.id!=='inn-traveller');
 else if(zone==='earth'&&instanceId===id&&['tea','inn'].includes(id))cast=base.map(n=>({...n,...WIND_CAST['earth-'+id]}));
 else if(zoneInstances[zone]?.has(instanceId)){
  const variant=WIND_CAST[instanceId];
  if(variant)cast=base.map(n=>({...n,...variant}));
  else if(zone==='woodwork-village'&&((instanceId==='woodwork-shop'&&id==='woodwork-workshop')||(instanceId==='woodwork-timber'&&id==='woodwork-stock')))cast=base;
 }else if(id==='tea'&&instanceId==='tea'&&['world','windfield'].includes(zone))cast=base.map(n=>({...n,...WIND_CAST['wind-road-tea']}));
 return cast.map(n=>{const resident={...n,wardrobe:n.id,asset:WARDROBES[n.id].asset,baseLine:n.line};return {...resident,line:roomResidentLine(resident,progress)};});
};

const meters=(plan,a,b)=>Math.hypot(a.x-b.x,a.z-b.z)*plan.scale;
export function blocksResident(plan,residents,from,to){
 return residents.some(n=>{
  const d=meters(plan,to,n);
  // Older suspended saves can already have the hero at this position.
  return d<n.r+.145&&d<meters(plan,from,n);
 });
}
function inSight(plan,from,n){
 const steps=Math.ceil(meters(plan,from,n)/.075);
 for(let i=1;i<steps;i++){
  const f=i/steps;
  if(!plan.clear(from.x+(n.x-from.x)*f,from.z+(n.z-from.z)*f))return false;
 }
 return true;
}
export function roomTarget(plan,p,residents,heading,exactTitles=new Set()){
 let best=null,range=.86;
 const facing=(x,z)=>!Number.isFinite(heading)||facingTarget({x:p.x*plan.scale,z:p.z*plan.scale},[Math.sin(heading),Math.cos(heading)],{x:x*plan.scale,z:z*plan.scale});
 for(const [title,x,z,detail] of plan.targets){
  const d=meters(plan,p,{x,z});
  if(d<range&&(facing(x,z)||!exactTitles.has(title)&&inSight(plan,p,{x,z}))){range=d;best={title,label:'調べる',detail,x,z};}
 }
 for(const resident of residents){
  const d=meters(plan,p,resident);
  if(d<(best?range:1.06)&&inSight(plan,p,resident)){range=d;best={title:resident.name,label:'話す',resident,x:resident.x,z:resident.z};}
 }
 if(best?.title==='受付'||best?.title==='注文台'||best?.title==='兵具の受付')best.label='話す';
 return best;
}
export async function mountRoomResidents(scene,plan,makeShadow,travellerDeparted=false,zone='lake',instanceId=null,progress={}){
 const members=(await Promise.all(roomResidents(plan.id,travellerDeparted,zone,instanceId,progress).map(async npc=>{
  try{
   let actor;
   if(npc.model==='hermit')actor=await loadHermitModel(npc.palette);
   else{
    const {geometry,texture}=await loadLakeResidentModel(npc);
    actor=fitWardrobe(celActor(geometry,3,false,null,texture),geometry,npc.wardrobe);
   }
   const shadow=makeShadow();
   const [x,z]=toWorld(plan,npc.x,npc.z),y=plan.level(npc.x,npc.z)*plan.scale;
   actor.name='room-resident-'+npc.id;
   actor.position.set(x,y,z);actor.rotation.y=npc.yaw;
   shadow.position.set(x,y+.014,z);shadow.scale.set(npc.r*2.9,npc.r*2.1,1);
   scene.add(shadow,actor);registerNpcFacing(scene,npc.id,actor,npc.yaw);
   return {actor,npc};
  }catch(e){console.warn(e);return null;}
 }))).filter(Boolean);
 return {
  cast:members.map(({npc})=>npc),
  update(p,dt,target,reduce=false){
   const [x,z]=toWorld(plan,p.x,p.z);
   updateNpcFacing(scene,{x,z},target?.resident?.id,dt,reduce);
   return members.filter(({npc})=>npc.model==='hermit').map(({actor,npc})=>({id:npc.id,...updateHermitIdle(actor,dt,reduce)}));
  }
 };
}

