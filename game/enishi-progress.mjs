// Only physical visits and the completed story can open a destination.
export const ENISHI_LEARNED='enishi-warp-learned';
export const ENISHI_COST=5;
export const ENISHI_NAME='縁渡りの術';
export const ENISHI_HERMIT=Object.freeze({id:'enishi-hermit',name:'縁の仙人',x:-3.4,z:1.25,r:1.65,yaw:0,model:'hermit',palette:'spirit',height:1.58,radius:.26});
export const ENISHI_VILLAGES=Object.freeze([
 {zone:'lake',name:'湖畔の村',inn:'lakeside'}, {zone:'earth',name:'土鈴の里',inn:'earth-inn'},
 {zone:'bridge-village',name:'橋守の村・西側',inn:'bridge-inn'}, {zone:'east-port',name:'橋守の村・東側',inn:'east-port-inn'},
 {zone:'woodwork-village',name:'木工の集落',inn:'woodwork-inn'}
].map(Object.freeze));
export const ENISHI_VISIT_FLAGS=Object.freeze(ENISHI_VILLAGES.map(v=>'enishi-visited:'+v.zone));
export const enishiHermitPresent=ids=>ids.includes('forest-contract');
export const enishiLearned=ids=>ids.includes(ENISHI_LEARNED)&&enishiHermitPresent(ids);
export const validEnishiProgress=ids=>!ids.includes(ENISHI_LEARNED)||enishiHermitPresent(ids);
export function learnEnishi(ids){return enishiHermitPresent(ids)&&!enishiLearned(ids)?[...ids,ENISHI_LEARNED]:ids;}
export function enishiVisit(ids,zone){
 const flag='enishi-visited:'+zone;return ENISHI_VISIT_FLAGS.includes(flag)&&!ids.includes(flag)?[...ids,flag]:ids;
}
// Old saves lacked a visitation ledger. These completed stories require the
// corresponding physical village routes; optional locations are never inferred.
export function enishiVisited(progress,zone){
 const ids=progress.handled??[];
 if(ids.includes('enishi-visited:'+zone)||progress.zone===zone)return true;
 if(zone==='lake')return Boolean(progress.mizuchiResolved);
 if(zone==='earth')return Boolean(progress.earthResolved);
 if(zone==='bridge-village')return Boolean(progress.windFlags&1);
 if(zone==='east-port'||zone==='woodwork-village')return enishiHermitPresent(ids);
 return false;
}
export const ENISHI_TEACH_PAGES=Object.freeze([
 ['縁の仙人','森に光が戻ったのう。おぬしたちが結んだ縁は、遠くにあっても消えはせん。'],
 ['緋月','遠くにいても、つながっている……？'],
 ['縁の仙人','そうじゃ。心を澄ませて、かつて訪れた村を思い浮かべてみるがよい。'],
 ['白妙','縁をたどり、離れた場所を結ぶ術ですね。'],
 ['縁の仙人','その名は縁渡り。旅の途中で困ったときに使うのじゃ。'],
 ['緋月','縁渡りの術を覚えた！']
].map(Object.freeze));
export const ENISHI_REPEAT_PAGES=Object.freeze([['縁の仙人','縁渡りは、訪れた村や里への道を結び直す術じゃ。技を五つ使う。']]);
