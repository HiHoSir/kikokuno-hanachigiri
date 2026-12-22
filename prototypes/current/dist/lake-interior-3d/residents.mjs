import {celActor} from '../../../../game/character-cel.mjs?v=lakeSurface1';
import {loadLakeResidentModel} from '../../../../game/lake-residents.mjs?v=lakeLivedIn1';
import {toWorld} from './plans.mjs?v=lakeCottages1';

// The established village cast can also be met going about their day indoors.
const CAST=Object.freeze(Object.fromEntries(Object.entries({
 'cedar-home':{asset:'shore-boy',x:76,z:141,yaw:1.05,r:.15,approach:{x:106,z:141},name:'湖辺の男の子',line:'畑から大根を抜いてきたよ。土を落とすと、根っこがびっくりするくらい白いんだ。'},
 'plaster-home':{asset:'dyer-rust',x:254,z:117,yaw:-.48,r:.21,approach:{x:228,z:144},name:'布染めの里人',line:'この藍の糸、一本ずつ織っていくとね、布に水の筋みたいな模様が出るんだよ。'},
 home:{asset:'shore-boy',x:133,z:118,yaw:.75,r:.15,approach:{x:161,z:118},name:'湖辺の男の子',line:'網は毎朝広げて干すんだ。今日は舟を出せなかったから、まだ乾いたままだよ。'},
 tea:{asset:'dyer-rust',x:247,z:130,yaw:-.82,r:.21,approach:{x:223,z:130},name:'布染めの里人',line:'染めた布を届けてきたところさ。団子を焼く匂いがすると、つい寄り道しちゃうね。'},
 inn:{asset:'errand-girl',x:229,z:324,yaw:-.76,r:.15,approach:{x:214,z:338},name:'おつかいの女の子',line:'宿のお客さんに、きれいに染まった手ぬぐいを届けたの。喜んでくれたよ。'}
}).map(([id,npc])=>[id,Object.freeze([Object.freeze({...npc,approach:Object.freeze(npc.approach)})])])));
export const roomResidents=id=>CAST[id]??[];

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
export function roomTarget(plan,p,residents){
 let best=null,range=.86;
 for(const [title,x,z,detail] of plan.targets){
  const d=meters(plan,p,{x,z});
  if(d<range){range=d;best={title,label:'調べる',detail};}
 }
 for(const resident of residents){
  const d=meters(plan,p,resident);
  if(d<range&&inSight(plan,p,resident)){range=d;best={title:resident.name,label:'話す',resident};}
 }
 if(best?.title==='受付'||best?.title==='注文台')best.label='話す';
 return best;
}
export async function mountRoomResidents(scene,plan,makeShadow){
 const members=(await Promise.all(roomResidents(plan.id).map(async npc=>{
  try{
   const {geometry,texture}=await loadLakeResidentModel(npc);
   const actor=celActor(geometry,3,false,null,texture),shadow=makeShadow();
   const [x,z]=toWorld(plan,npc.x,npc.z),y=plan.level(npc.x,npc.z)*plan.scale;
   actor.name='room-resident-'+npc.asset;
   actor.position.set(x,y,z);actor.rotation.y=npc.yaw;
   shadow.position.set(x,y+.014,z);shadow.scale.set(npc.r*2.9,npc.r*2.1,1);
   scene.add(shadow,actor);
   return {actor,npc};
  }catch(e){console.warn(e);return null;}
 }))).filter(Boolean);
 return {
  cast:members.map(({npc})=>npc),
  update(p,dt,target){
   for(const {actor,npc} of members){
    const yaw=target?.resident===npc?Math.atan2(p.x-npc.x,p.z-npc.z):npc.yaw;
    const delta=yaw-actor.rotation.y;
    actor.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-7*dt));
   }
  }
 };
}
