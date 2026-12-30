import {moonShellCount} from './moon-shells.mjs';
import {KYUBI_REUNION_ID,KYUBI_REWARDS,kyubiAvailable} from './kyubi-shell-event.mjs?v=kyubiReunion1';
import {grantEquipment,GEAR_GOODS} from './equipment.mjs?v=kyubiReunion1';
import {grantItem,ITEM_DEFS} from './inventory.mjs?v=gearExplore1';
// Call once when the completed conversation closes. All grants and flags
// change together, so a full bag does not consume a one-time reward.
export function settleKyubiRewards(handled,joined,vitals,equipment){
 const r={handled,vitals,equipment,notices:[]};
 if(!kyubiAvailable(handled,joined))return r;
 let flags=handled.includes(KYUBI_REUNION_ID)?[...handled]:[...handled,KYUBI_REUNION_ID];
 let v=vitals,e=equipment;
 const count=moonShellCount(handled);
 for(const row of KYUBI_REWARDS){
  if(count<row.threshold||flags.includes(row.id))continue;
  if(row.kind==='item'){
   const next=grantItem(v,row.item,row.amount);
   if(!next){r.notices.push(['九尾','ふくろがいっぱいのようじゃ。礼は預かっておくゆえ、空けてから参れ。']);continue;}
   v=next;r.notices.push(['九尾','これは礼じゃ。受け取るがよい。'],['緋月',ITEM_DEFS[row.item].name+'を'+row.amount+'個手に入れた。']);
  }else if(row.kind==='gear'){
   const name=GEAR_GOODS.find(g=>g.id===row.gear)?.name;
   if(!name)continue;
   const next=grantEquipment(e,row.gear);
   if(!next&&!e?.bag?.[row.gear])continue;
   if(next){e=next;r.notices.push(['九尾','こちらも持っていくがよい。'],['緋月',name+'を手に入れた。']);}
  }else continue;
  flags.push(row.id);
 }
 if(!r.notices.length)r.notices.push(['九尾','また見つけたら教えておくれ。……いや、急がなくてよいからな。']);
 return {handled:flags,vitals:v,equipment:e,notices:r.notices};
}
