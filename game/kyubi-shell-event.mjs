import {moonShellCount,moonShellReunionAvailable,TIDE_BELL_ID} from './moon-shells.mjs?v=coastShoulder1';
// Settled on dry land, well clear of the corridor and the water gate.
export const KYUBI_POSITION=Object.freeze({x:-1.28,z:11.23,r:.48,talkRadius:1.65,yaw:Math.PI/2});
export const KYUBI_REUNION_ID='kyubi-shell-reunion';
export const BAMBOO_FLASK_ID='kyubi-shell-reward-bamboo-flask';
export const BAMBOO_FLASK_NAME='竹水筒';
export const BAMBOO_FLASK_HEAL=15;
// Cumulative, never a purchase. Keep identities stable when extending the table.
export const KYUBI_REWARDS=Object.freeze([
 Object.freeze({id:TIDE_BELL_ID,threshold:1,kind:'key',guide:true}),
 Object.freeze({id:BAMBOO_FLASK_ID,threshold:1,kind:'key'}),
 Object.freeze({id:'kyubi-shell-reward-3',threshold:3,kind:'gear',gear:'moonShellNetsuke'})
]);
// Keep the old water award flag accepted for saves made before the reward changed.
export const KYUBI_LEGACY_WATER_ID='kyubi-shell-reward-1';
export const KYUBI_HANDLED_IDS=Object.freeze([KYUBI_REUNION_ID,KYUBI_LEGACY_WATER_ID,...KYUBI_REWARDS.map(r=>r.id)]);
export const kyubiAvailable=moonShellReunionAvailable;
export function kyubiFootBlocked(x,z,r=.16){return Math.hypot(x-KYUBI_POSITION.x,z-KYUBI_POSITION.z)<KYUBI_POSITION.r+r;}
export function validKyubiProgress(handled=[],joined=false){
 const met=handled.includes(KYUBI_REUNION_ID);
 if(met&&!kyubiAvailable(handled,joined))return false;
 if(handled.includes(KYUBI_LEGACY_WATER_ID)&&(!met||moonShellCount(handled)<1))return false;
 return KYUBI_REWARDS.every(r=>!handled.includes(r.id)||(met&&moonShellCount(handled)>=r.threshold));
}
const REUNION=Object.freeze([
 ['九尾','久しいな、緋月よ。いつぞやの旅以来か。'],
 ['緋月','九尾！ こんなところで会うとは思わなかったよ。'],
 ['白妙','お久しゅうございます。お変わりないようですね。'],
 ['九尾','そういえば、おぬしの持つ白い貝殻……わらわの祠に参る子供らが、よく似たものを集めておったな。'],
 ['九尾','あれの何がそんなに面白いのか、少し気になっただけじゃ。'],
 ['白妙','ふふ。子供たちへの贈り物でございますか？'],
 ['九尾','ち、違うわ！ ただの好奇心じゃ。……もっと見つけたら、またここへ持ってくるがよい。'],
 ['九尾','集めてきた数に応じて、わらわからも礼をやろう。貝殻はおぬしが持っていてよいぞ。']
]);
export function kyubiConversation(handled,joined){
 if(!kyubiAvailable(handled,joined))return null;
 if(!handled.includes(KYUBI_REUNION_ID))return {first:true,pages:REUNION};
 const count=moonShellCount(handled);
 return {first:false,pages:[['九尾','久しい……いや、よく来たな。'],['九尾','月白の貝殻は、今までに '+count+' 個見つけたようじゃな。']]};
}
