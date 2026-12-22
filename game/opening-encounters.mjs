export const OPENING_HERO=Object.freeze({hp:42,mp:15,atk:14,def:9,speed:13,spellPower:10});
export const ENEMIES=Object.freeze({
 frog:{name:'いたずら蛙',hp:10,atk:11,def:2,speed:10,approach:'水たまりから、いたずら蛙が跳ね出した。',hit:'蛙が水をはねかけた。'},
 mouse:{name:'笹ねずみ',hp:13,atk:14,def:2,speed:15,approach:'笹が揺れ、笹ねずみが飛び出した。',hit:'笹ねずみが足元に飛びかかった。'},
 susuki:{name:'すすきかぶり',hp:23,atk:18,def:4,speed:16,approach:'草の穂が揺れ、すすきかぶりが跳ね出した。',hit:'すすきかぶりが身をひねって飛びかかった。'},
 crab:{shell:true,name:'石背がに',hp:17,atk:17,def:4,speed:7,approach:'水辺の石が動いた。石背がにだ。',hit:'石背がにがはさみを振った。'},
 guardian:{boss:true,name:'石鈴の番人',hp:64,atk:31,def:13,speed:12,anticipation:'が胸の鈴を揺らした……',attackName:'地鳴り',approach:'石鈴の番人が重い足を踏み出した。',hit:'大地が揺れ、緋月は衝撃を受けた。'},
 mizuchi:{boss:true,name:'蛟',hp:48,atk:30,def:12,speed:15,approach:'蛟が渦を巻き、緋月に向かってくる。',hit:'蛟の水撃が緋月を襲った。'}
});
export const ENCOUNTERS=Object.freeze([
 {id:'old-road-frog',zone:'valley',enemy:'frog',x:-4.08,z:17.14,r:3.78}
]);
// Prior versions stored wins on now-retired fixed mountain encounters.
export const SAVED_ENCOUNTER_IDS=Object.freeze([
 ...ENCOUNTERS.map(e=>e.id),'foothill-crab','foothill-mouse','foothill-pass-mouse','mizuchi-boss','earth-guardian','clay-money','clay-dumpling'
]);
export function findEncounter(zone,pos,travel,dx,dz,handled){
 if(travel<=.001)return null;
 return ENCOUNTERS.find(e=>{
  if(e.zone!==zone||handled.includes(e.id))return false;
  const x=e.x-pos.x,z=e.z-pos.z,d=Math.hypot(x,z);
  return d<e.r&&(d<.04||x*dx+z*dz>d*.21);
 })??null;
}
