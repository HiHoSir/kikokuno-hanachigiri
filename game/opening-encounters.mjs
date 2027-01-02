import {ENISHI_LEARNED,ENISHI_VISIT_FLAGS} from './enishi-progress.mjs?v=enishiWarp1';
import {FUUJIN_LEARNED} from './fuujin.mjs?v=fuujin1';
import {SEA_ENEMY_DEFS} from './sea-enemies.mjs?v=seaBattle1';
import {FOREST_ENEMY_DEFS} from './forest-enemies.mjs';
import {FOREST_DISCOVERY_IDS,FOREST_CHAPTER_FLAGS} from './forest-dungeon-story.mjs?v=firstAwakening1';
import {KYUBI_HANDLED_IDS} from './kyubi-shell-event.mjs?v=fieldAudit1';
import {WIND_ENEMY_DEFS,WIND_BELL_SITE} from './wind-enemies.mjs?v=enemyRegions1';
import {LOOT_IDS} from './loot-locations.mjs?v=gearIdentity1';
import {enemyArts} from './combat-arts.mjs?v=seaBattle1';
export const OPENING_HERO=Object.freeze({hp:42,mp:15,atk:14,def:9,speed:13,spellPower:10});
export const ENEMIES=Object.freeze({
 ...Object.fromEntries(Object.entries({...WIND_ENEMY_DEFS,...FOREST_ENEMY_DEFS,...SEA_ENEMY_DEFS}).map(([id,{radius,heart,money,...enemy}])=>[id,Object.freeze(enemy)])),
 frog:{...enemyArts('frog'),name:'いたずら蛙',hp:10,atk:11,def:2,speed:10,approach:'水たまりから、いたずら蛙が跳ね出した。',hit:'蛙が水をはねかけた。'},
 mouse:{...enemyArts('mouse'),name:'笹ねずみ',hp:16,atk:19,def:2,speed:15,approach:'笹が揺れ、笹ねずみが飛び出した。',hit:'笹ねずみが足元に飛びかかった。'},
 susuki:{...enemyArts('susuki'),name:'すすきかぶり',hp:29,atk:23,def:4,speed:16,approach:'草の穂が揺れ、すすきかぶりが跳ね出した。',hit:'すすきかぶりが身をひねって飛びかかった。'},
 crab:{...enemyArts('crab'),shell:true,name:'石背がに',hp:21,atk:22,def:4,speed:7,approach:'水辺の石が動いた。石背がにだ。',hit:'石背がにがはさみを振った。'},
 redCrab:{...enemyArts('redCrab'),shell:true,element:'earth',name:'赤背がに',hp:44,atk:33,def:13,speed:8,approach:'泉の赤い石が動いた。赤背がにだ。',hit:'赤背がにがはさみを振った。'},
 kodama:{...enemyArts('kodama'),element:'wood',name:'木霊',hp:24,atk:21,def:4,speed:10,approach:'葉が揺れ、木霊が姿を現した。',anticipation:'が枝をしならせた……',attackName:'枝打ち',hit:'枝が緋月を打った。'},
 kawahime:{...enemyArts('kawahime'),element:'water',name:'川姫',hp:29,atk:23,def:4,speed:15,approach:'川面から川姫が現れた。',anticipation:'が水をすくい上げた……',attackName:'水しぶき',hit:'水しぶきが緋月を襲った。'},
 tanuki:{...enemyArts('tanuki'),name:'化け狸',hp:34,atk:26,def:5,speed:16,approach:'化け狸が道に現れた。',anticipation:'が葉っぱを手に取った……',attackName:'葉っぱ投げ',hit:'葉っぱが緋月に飛んできた。'},
 nurikabe:{...enemyArts('nurikabe'),element:'earth',name:'ぬりかべ',hp:42,atk:32,def:13,speed:7,approach:'岩陰からぬりかべが現れた。',anticipation:'が大きく身を起こした……',attackName:'岩押し',hit:'ぬりかべが体当たりした。'},
 moguri:{...enemyArts('moguri'),element:'earth',name:'土もぐり',hp:48,atk:34,def:10,speed:12,approach:'土の中から土もぐりが顔を出した。',anticipation:'が土をかき集めた……',attackName:'土かけ',hit:'土が緋月に飛び散った。'},
 mirrorSpirit:{...enemyArts('mirrorSpirit'),element:'water',name:'水鏡の精',hp:33,atk:24,def:6,speed:17,approach:'水面の影が揺れ、水鏡の精が現れた。',anticipation:'が鏡をかざした……',attackName:'水鏡の波',hit:'鏡から波が広がった。'},
 stonePrincess:{...enemyArts('stonePrincess'),element:'earth',name:'石花姫',hp:59,atk:38,def:12,speed:15,approach:'岩の花が光り、石花姫が姿を現した。',anticipation:'が石の花を掲げた……',attackName:'石花の舞',hit:'光の花びらが緋月を襲った。'},
 forestWrath:{...enemyArts('forestWrath'),element:'wood',corrupted:true,boss:true,name:'樹の荒魂',hp:405,atk:95,def:32,spellPower:50,speed:22,anticipation:'が根を振り上げた……',attackName:'根打ち',approach:'黒い靄から、樹の荒魂が姿を現した。',hit:'太い根が振り下ろされた。'},
 tengu:{...enemyArts('tengu'),element:'wind',boss:true,name:'天狗',hp:280,atk:80,def:25,spellPower:42,speed:24,anticipation:'が羽団扇を振り上げた……',attackName:'烈風',approach:'強い風と共に、天狗が舞い降りた。',hit:'激しい風が吹き荒れた。'},
 guardian:{...enemyArts('guardian'),element:'earth',boss:true,name:'土鈴の番人',hp:125,atk:64,def:22,speed:12,anticipation:'が胸の鈴を揺らした……',attackName:'地鳴り',approach:'土鈴の番人が重い足を踏み出した。',hit:'大地が揺れ、緋月は衝撃を受けた。'},
 mizuchi:{...enemyArts('mizuchi'),element:'water',boss:true,name:'蛟',hp:64,atk:40,def:12,speed:15,approach:'蛟が渦を巻き、緋月に向かってくる。',hit:'蛟の水撃が緋月を襲った。'},
 warajiSpirit:{...enemyArts('warajiSpirit'),unique:true,name:'走り草鞋',hp:115,atk:47,def:15,speed:68,evasionBonus:.10,evasionCap:.38,approach:'古い草鞋がひとりでに駆け出した。',anticipation:'が足を踏み鳴らした……',attackName:'駆け足',hit:'走り草鞋が飛びかかった。'}
});
export const ENCOUNTERS=Object.freeze([
 {id:'old-road-frog',zone:'valley',enemy:'frog',x:-4.08,z:17.14,r:3.78}
]);
// Prior versions stored wins on now-retired fixed mountain encounters.
export const SAVED_ENCOUNTER_IDS=Object.freeze([
 ...ENCOUNTERS.map(e=>e.id),ENISHI_LEARNED,...ENISHI_VISIT_FLAGS,'foothill-crab','foothill-mouse','foothill-pass-mouse','mizuchi-boss','earth-guardian','wind-tengu','woodwork-intro',...FOREST_DISCOVERY_IDS,...FOREST_CHAPTER_FLAGS,...LOOT_IDS,...KYUBI_HANDLED_IDS,FUUJIN_LEARNED,'rare-mirror-spirit','rare-stone-princess','rare-waraji-spirit','waraji-rumor',WIND_BELL_SITE.id
]);
export function findEncounter(zone,pos,travel,dx,dz,handled){
 if(travel<=.001)return null;
 return ENCOUNTERS.find(e=>{
  if(e.zone!==zone||handled.includes(e.id))return false;
  const x=e.x-pos.x,z=e.z-pos.z,d=Math.hypot(x,z);
  return d<e.r&&(d<.04||x*dx+z*dz>d*.21);
 })??null;
}
