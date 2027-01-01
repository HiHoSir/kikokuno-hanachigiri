import {WIND_BRIDGE,WIND_VILLAGE,bridgeCoordinates,toWindAtlas,toContinuousWorld} from './wind-field-model.mjs?v=villageLife1';
import {BRIDGE as ATLAS_BRIDGE} from './world-expedition-model.mjs?v=worldAtlasMain1';
import {WIND_FLAGS} from './wind-chapter-story.mjs?v=fieldAudit1';
const dx=WIND_BRIDGE.b.x-WIND_BRIDGE.a.x,dz=WIND_BRIDGE.b.z-WIND_BRIDGE.a.z;
export const WIND_BRIDGE_LENGTH=Math.hypot(dx,dz),WIND_TENGU='wind-tengu';
// Preserve the existing encounter band in world space when the unused
// western deck under the village is shortened. Its original 5.1m separation
// is needed for the approved approach/cinematic; it is not a new encounter.
const originalBand=f=>bridgeCoordinates({x:ATLAS_BRIDGE.a.x+(ATLAS_BRIDGE.b.x-ATLAS_BRIDGE.a.x)*f,z:ATLAS_BRIDGE.a.z+(ATLAS_BRIDGE.b.z-ATLAS_BRIDGE.a.z)*f}).along;
export const WIND_TENGU_TRIGGER=originalBand(.42);
const WIND_TENGU_END=originalBand(.58),WIND_TENGU_MIDDLE=originalBand(.50);
const ux=dx/WIND_BRIDGE_LENGTH,uz=dz/WIND_BRIDGE_LENGTH;
export function windBridgePoint(along,side=0){return {x:WIND_BRIDGE.a.x+ux*along-uz*side,z:WIND_BRIDGE.a.z+uz*along+ux*side};}
// Re-entry after defeat / legacy saves can still meet the boss. Both directions
// cross the same physical deck band; the event cannot trigger on the banks.
export function windTenguEvent(zone,from,to,flags){
 if(!['world','windfield'].includes(zone)||!(flags&WIND_FLAGS.permit)||(flags&WIND_FLAGS.won))return null;
 const atlas=p=>zone==='world'?toWindAtlas(p):p,a=bridgeCoordinates(atlas(from)),b=bridgeCoordinates(atlas(to));
 if(Math.abs(b.side)>WIND_BRIDGE.width-.15)return null;
 const start=WIND_TENGU_TRIGGER,end=WIND_TENGU_END;
 if(!((a.along<start&&b.along>=start)||(a.along>end&&b.along<=end)||(b.along>=start&&b.along<=end)))return null;
 // Face the party from the opposite side, leaving enough room for the model's wings.
 const forward=b.along>=a.along,foe=windBridgePoint(forward?end:start);
 const q=zone==='world'?toContinuousWorld(foe):foe;
 return {id:WIND_TENGU,enemy:'tengu',zone,...q,minGap:5.5};
}
export const WIND_GUARD_PAGES=Object.freeze([['橋守','その装束は……風の巫女さまではありませんか！'],['白妙','はい。橋に吹く風の異変を確かめに来ました。'],['橋守','巫女さまがご一緒ならば、橋をお開けしましょう。どうかお気をつけて。']]);
export const WIND_TENGU_BEFORE=Object.freeze([['天狗','待て！　この橋を渡ることは許さぬ！'],['白妙','お待ちください。なぜ風を荒らすのですか？'],['天狗','人の子らに、風のことなど分かるものか！'],['緋月','……話を聞いてくれそうにない。白妙、行こう！']]);
// A won-but-unbound legacy save can return to the bridge without fighting again.
export function windTenguAftermathEvent(zone,from,to,flags){
 if((flags&(WIND_FLAGS.won|WIND_FLAGS.bond))!==WIND_FLAGS.won)return null;
 const event=windTenguEvent(zone,from,to,flags&~WIND_FLAGS.won);
 if(!event)return null;
 const atlas=zone==='world'?toWindAtlas(to):to,{along}=bridgeCoordinates(atlas);
 // Choose the far side of the player even when a legacy save already
 // stands inside the crossing band. Dialogue must not put the boss on top.
 const target=windBridgePoint(along+(along<=WIND_TENGU_MIDDLE?1:-1)*3.7);
 return {...event,...(zone==='world'?toContinuousWorld(target):target)};

}
export const windTenguSurvivesVictory=(id,outcome,debug)=>id===WIND_TENGU&&outcome==='win'&&!debug;
export const WIND_TENGU_DEPART_SECONDS=3.8;
export function windTenguAftermathPose(at,phase,age,reduced){
 if(phase!=='depart')return {...at,mode:'peace',lift:0,reveal:1,done:false};
 const p=Math.min(1,Math.max(0,age/WIND_TENGU_DEPART_SECONDS));
 return {...at,x:at.x+ux*p*13,z:at.z+uz*p*13,mode:'depart',lift:p*p*(reduced?5:9),reveal:1,done:p===1};
}
export function windChildrenAt(zone){
 const points=[{x:213.25,z:62.0},{x:214.55,z:61.75}];
 return zone==='world'?points.map(toContinuousWorld):points;
}
export function windKitePose(at,age,child=false){
 const p=Math.min(1,Math.max(0,age/2.8));
 return {x:at.x+(child?.25:ux*(1-p)*7)+Math.sin(age*2)*.14,z:at.z+(child?.35:uz*(1-p)*7)-.4*Math.sin(Math.PI*p),y:child?2.2+.22*Math.sin(age*2.1):2.5-.65*p+.2*Math.sin(age*3),yaw:(child?Math.atan2(ux,uz):Math.atan2(-uz,ux)-.25)+.26*Math.sin(age*2)};
}
export const WIND_TENGU_AFTER=Object.freeze([
 ['天狗','……なぜだ。昔は、風と共に笑っていたではないか……。'],
 ['天狗','風の民は帆船に風を受け、海を渡っておった。'],
 ['天狗','橋ができてからは、わしの風を待つ者もいなくなった。'],
 ['白妙','……天狗さま。あれは？']
]);
export const WIND_TENGU_CRANE=Object.freeze([
 ['白妙','凧です。糸が切れて、風に乗ってきたようです。'],
 ['天狗','……凧？']
]);
export const WIND_TENGU_CHILDREN=Object.freeze([
 ['男の子','天狗さま、風をおくれ！'],
 ['女の子','余った風はお返しするよ！'],
 ['男の子','わあ、飛んだ！']
]);
export const WIND_TENGU_RECONCILE=Object.freeze([
 ['天狗','……そうか。風を忘れたわけではなかったのだな。'],
 ['天狗','時代は変わっても、風を追う子らの笑顔は変わらぬ。'],
 ['白妙','昔と同じでなくても、風との縁は続いているのです。'],
 ['天狗','わしも昔に戻そうとばかりしておった。すまなかった。'],
 ['天狗','これからは、あの子らの行く末を見守ろう。'],
 ['緋月','花結び……風と人の縁を、もう一度。','flower-bond']
]);
