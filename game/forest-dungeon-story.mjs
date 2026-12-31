// The two observations can be discovered in either direction; no duplicate flags.
import {FOREST_LOCAL_POINTS as P,FOREST_CACHES,FOREST_LOCAL_GATES,forestLocalTerrain,forestLocalWalkable,walkForestLocal} from './forest-dungeon-layout.mjs?v=forestFallen1';
import {clearEncounterFootprint,encounterRadius} from './encounter-habitats.mjs?v=enemyRegions1';
export const FOREST_CONTRACT_FLAG='forest-contract';
export const FOREST_DISCOVERY_IDS=Object.freeze(['forest-dense-seen','forest-gap-seen']);
export const FOREST_ANGER_FLAG='forest-anger-quelled',FOREST_WOODCUTTER_FLAG='forest-woodcutter-agreed';
export const FOREST_CHAPTER_FLAGS=Object.freeze([FOREST_ANGER_FLAG,FOREST_WOODCUTTER_FLAG,FOREST_CONTRACT_FLAG]);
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
 ...FOREST_CACHES.map(c=>({...c,zone:'forest-dungeon'}))
].map(Object.freeze));
const observations={
 'forest-dense-observe':{flag:FOREST_DISCOVERY_IDS[0],first:[['緋月','杉がこんなにたくさん生えているのに、どこか寂しい森だね。'],['白妙','地面に光が届いていないわ。若い木も細くて、草がほとんど育っていない。']],repeat:[['白妙','森は木の数だけでなく、そこに育つ命も大切なのね。']]},
 'forest-gap-observe':{flag:FOREST_DISCOVERY_IDS[1],first:[['緋月','倒れた木の奥から光が差してる。ここだけ草や若木が元気だ！'],['白妙','木が一本なくなったことで、ほかの命が育つ場所ができたのね。']],repeat:[['緋月','木の間から光が入ると、小さな命も育つんだね。']]}
};
export function forestLocalStory(id,handled=[]){
 if(observations[id]){const o=observations[id],seen=handled.includes(o.flag);return {pages:seen?o.repeat:o.first,flag:seen?null:o.flag};}
 if(id==='forest-work-observe')return {pages:[['緋月','昔はここで森の手入れをしていたみたい。']],flag:null};
 if(id==='forest-sacred-observe'){const d=handled.includes(FOREST_DISCOVERY_IDS[0]),g=handled.includes(FOREST_DISCOVERY_IDS[1]);
  if(d&&g)return {pages:[['白妙','木が密集した森と、光の差す森。二つの景色を確かめられたわね。'],['緋月','この御神木にも、見てきたことを伝えたいな。']],flag:null};
  return {pages:[['白妙',d?'沢の近くには、また違う森の姿があるかもしれないわ。':g?'木こりが手入れしていた森の様子も、確かめてみましょう。':'この森で何が起きているのか、もう少し確かめてみましょう。']],flag:null};}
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
