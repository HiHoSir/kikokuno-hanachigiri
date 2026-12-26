import {WIND_BRIDGE,bridgeCoordinates,toWindAtlas,toContinuousWorld} from './wind-field-model.mjs?v=bridgeVillageSeparate1';
import {WIND_FLAGS} from './wind-chapter-story.mjs?v=bridgeVillageSeparate1';
const dx=WIND_BRIDGE.b.x-WIND_BRIDGE.a.x,dz=WIND_BRIDGE.b.z-WIND_BRIDGE.a.z;
export const WIND_BRIDGE_LENGTH=Math.hypot(dx,dz),WIND_TENGU='wind-tengu',WIND_TENGU_TRIGGER=WIND_BRIDGE_LENGTH*.42;
const ux=dx/WIND_BRIDGE_LENGTH,uz=dz/WIND_BRIDGE_LENGTH;
export function windBridgePoint(along,side=0){return {x:WIND_BRIDGE.a.x+ux*along-uz*side,z:WIND_BRIDGE.a.z+uz*along+ux*side};}
// Re-entry after defeat / legacy saves can still meet the boss. Both directions
// cross the same physical deck band; the event cannot trigger on the banks.
export function windTenguEvent(zone,from,to,flags){
 if(!['world','windfield'].includes(zone)||!(flags&WIND_FLAGS.permit)||(flags&WIND_FLAGS.won))return null;
 const atlas=p=>zone==='world'?toWindAtlas(p):p,a=bridgeCoordinates(atlas(from)),b=bridgeCoordinates(atlas(to));
 if(Math.abs(b.side)>WIND_BRIDGE.width-.15)return null;
 const start=WIND_TENGU_TRIGGER,end=WIND_BRIDGE_LENGTH*.58;
 if(!((a.along<start&&b.along>=start)||(a.along>end&&b.along<=end)||(b.along>=start&&b.along<=end)))return null;
 // Face the party from the opposite side, leaving enough room for the model's wings.
 const forward=b.along>=a.along,foe=windBridgePoint(forward?end:start);
 const q=zone==='world'?toContinuousWorld(foe):foe;
 return {id:WIND_TENGU,enemy:'tengu',zone,...q,minGap:5.5};
}
export const WIND_GUARD_PAGES=Object.freeze([['橋守','その装束は……風の巫女さまではありませんか！'],['白妙','はい。橋に吹く風の異変を確かめに来ました。'],['橋守','巫女さまがご一緒ならば、橋をお開けしましょう。どうかお気をつけて。']]);
export const WIND_TENGU_BEFORE=Object.freeze([['天狗','待て！　この橋を渡ることは許さぬ！'],['白妙','お待ちください。なぜ風を荒らすのですか？'],['天狗','人の子らに、風のことなど分かるものか！'],['緋月','……話を聞いてくれそうにない。白妙、行こう！']]);
export const WIND_TENGU_AFTER=Object.freeze([['天狗','……なぜだ。昔は、風と共に笑っていたではないか……。'],['白妙','何があったのでしょう……。向こうの村で、話を聞いてみましょう。']]);
