import {LAKE_ROOM_PLOTS} from '../../../../game/lakeside.mjs?v=lakeCottages1';

const known=new Set(LAKE_ROOM_PLOTS.map(({id})=>id));
export function roomSession(search,bridge){
 if(new URLSearchParams(search).get('live')!=='lake'||!known.has(bridge?.room))return null;
 const rescued=bridge.room==='inn'&&Number.isSafeInteger(bridge.rescueLoss)&&bridge.rescueLoss>=0;
 return {room:bridge.room,bridge,rescued};
}
export function roomArrival(plan,session){
 if(session?.rescued&&plan.id==='inn')return plan.targets.find(([name])=>name==='桐の間').slice(1);
 const position=session?.bridge?.interior;
 if(position?.id===plan.id&&plan.clear(position.x,position.z))return [position.x,position.z];
 return [...plan.spawn];
}

export function roomService(dialog,session,beforeOpen,snapshot,showMorning){
 const {room,bridge}=session;
 const q=s=>dialog.querySelector(s),title=q('h2'),details=q('[data-details]'),stats=q('[data-stats]'),result=q('[data-result]'),confirm=q('[data-confirm]');
 let staying=false;
 const record=q('[data-room-record]');
 if(record&&room==='inn'&&bridge.record){
  record.hidden=false;
  record.onclick=()=>{
   if(!dialog.open||staying)return;
   if(bridge.hasRecord?.()&&!dialog.ownerDocument.defaultView.confirm('前の記録を上書きしますか？'))return;
   result.textContent=bridge.record(snapshot());
  };
 }
 function refresh(){
  const state=bridge.readShop?.();
  if(!state){confirm.disabled=true;return;}
  stats.textContent=`所持金 ${state.money}両　体力 ${state.hp}/${state.maxHp}　技 ${state.mp}/${state.maxMp}`;
  if(room==='tea'){
   title.textContent='茶店娘';
   details.textContent=`${state.itemName}　${state.price}両（体力を${state.itemRecovery}回復、所持 ${state.items}）`;
   confirm.textContent='買う';
   confirm.disabled=state.money<state.price||state.items>=state.maxItems;
  }else{
   title.textContent='宿の仲居';details.textContent=`一泊 ${bridge.price}両。体力と技が全快します。`;
   confirm.textContent='泊まる';confirm.disabled=state.money<bridge.price;
  }
 }
 dialog.addEventListener('cancel',e=>{if(staying)e.preventDefault();});
 confirm.onclick=async()=>{
  if(!dialog.open||confirm.disabled||staying)return;
  if(room==='tea'){result.textContent=bridge.buyDumpling();refresh();return;}
  staying=true;confirm.disabled=true;
  const close=dialog.querySelector('[autofocus]');close.disabled=true;if(record)record.disabled=true;
  try{
   const stay=await showMorning(bridge.rest,()=>dialog.close());
   if(!stay.stayed)result.textContent=stay.notice;
  }finally{
   staying=false;close.disabled=false;if(record)record.disabled=false;
   refresh();
  }
 };
 return ()=>{
  if(dialog.open)return;
  beforeOpen();
  result.textContent=room==='tea'?'いらっしゃいませ。お茶とお団子はいかがですか？':'いらっしゃいませ。お泊まりですか？';
  refresh();dialog.showModal();
 };
}
