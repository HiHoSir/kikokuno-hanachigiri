import {isGoodsRoomInstance} from '../../room-service-kind.mjs?v=npcContext1';
import {PARAMETER_NAMES} from '../../parameter-labels.mjs?v=parameterLabels2';
import {bindClassicShop} from '../../shop-menu.mjs?v=firstAwakening1';
import {itemDescription} from '../../inventory.mjs?v=gearExplore1';
import {openSaveSlots,showSaveNotice} from '../../save-slot-ui.mjs?v=firstAwakening1';
import {WIND_TEA_PRICE,WIND_TEA_HP,WIND_TEA_MP} from '../../wind-field-text.mjs?v=firstAwakening1';
import {LAKE_ROOM_PLOTS} from '../../lakeside.mjs?v=fieldAudit1';

const known=new Set([...LAKE_ROOM_PLOTS.map(({id})=>id),'sawane-home','woodwork-workshop','woodwork-stock','hermit']);
export function roomSession(search,bridge){
 if(new URLSearchParams(search).get('live')!=='lake'||!known.has(bridge?.room))return null;
 if(bridge.room==='hermit'&&(bridge.zone!=='world'||bridge.instanceId!=='fuujin-hermit'))return null;
 const rescued=bridge.room==='inn'&&Number.isSafeInteger(bridge.rescueLoss)&&bridge.rescueLoss>=0;
 return {room:bridge.room,bridge,rescued};
}
export function roomArrival(plan,session){
 if(session?.rescued&&plan.id==='inn')return plan.targets.find(([name])=>name==='桐の間').slice(1);
 const position=session?.bridge?.interior;
 if(position?.id===(session?.bridge?.instanceId??plan.id)){
  if(plan.clear(position.x,position.z))return [position.x,position.z];
  const recovered=plan.recoverArrival?.(position.x,position.z);
  if(recovered&&plan.clear(...recovered))return recovered;
 }
 return [...(plan.arrivals?.[session?.bridge?.entryPortal]??plan.spawn)];
}

// A template may be shared by many different houses, but the saved room ID
// identifies the actual house. Restore its orientation with the same instance
// check used by roomArrival, not the generic template key.
export function roomArrivalHeading(plan,session,x,z){
 const p=session?.bridge?.interior;
 return !session?.rescued&&p?.id===(session?.bridge?.instanceId??plan.id)&&
  p.x===x&&p.z===z&&plan.clear(x,z)&&Number.isFinite(p.heading)?p.heading:Math.PI;
}

export function roomService(dialog,session,beforeOpen,snapshot,showMorning){
 const {room,bridge}=session;
 if((room==='gear'||room==='tea')&&bridge.readTrade&&bridge.commitTrade){
  const kind=room==='gear'?'gear':'item';
  const title=bridge.serviceIdentity?.label??(kind==='gear'?(bridge.instanceId==='bridge-gear-shop'?'橋守の兵具屋':'鉄灯の兵具屋'):bridge.instanceId==='woodwork-goods'?'雫森の道具屋':['bridge-tool-shop','east-port-shop'].includes(bridge.instanceId)?'橋守の道具屋':bridge.restTea?'峠の茶屋':'茶店');
  return bindClassicShop(dialog,{title,read:()=>bridge.readTrade(kind),commit:request=>bridge.commitTrade(kind,request),equip:bridge.equipTrade,
   ...(bridge.restTea?{rest:bridge.restTea,restDescription:'お茶 '+WIND_TEA_PRICE+'両（体力を'+WIND_TEA_HP+'、技を'+WIND_TEA_MP+'回復）'}:{})},beforeOpen);
 }
 if(room==='gear')return gearRoomService(dialog,bridge,beforeOpen);
 const q=s=>dialog.querySelector(s),title=q('h2'),details=q('[data-details]'),stats=q('[data-stats]'),result=q('[data-result]'),confirm=q('[data-confirm]');
 let staying=false;
 const record=q('[data-room-record]'),list=q('[data-gear-goods]');
 if(record&&room==='inn'&&bridge.record){
  record.hidden=false;
  record.onclick=async()=>{
   if(!dialog.open||staying||record.disabled)return;
   record.disabled=true;
   try{
    const slot=await openSaveSlots(dialog.ownerDocument,bridge.listSlots?.()??[],'record-save',bridge.currentSlot?.()??1);
    if(slot!==null&&dialog.open&&!staying)result.textContent=bridge.record(snapshot(),slot);
   }finally{record.disabled=false;}
  };
 }
 function refresh(){
  const state=bridge.readShop?.();
  if(!state){confirm.disabled=true;return;}
  stats.textContent=`所持金 ${state.money}両　${PARAMETER_NAMES.hp} ${state.hp}/${state.maxHp}　${PARAMETER_NAMES.mp} ${state.mp}/${state.maxMp}`;
  if(room==='tea'){
   title.textContent=bridge.serviceIdentity?.name??(isGoodsRoomInstance(bridge.instanceId)?'道具屋の店員':bridge.restTea?'茶屋の店員':'茶店娘');
   details.textContent=`${state.itemName}　${state.price}両（最大体力の${state.itemRecovery}%回復、ふくろ ${state.items}）`;
   confirm.textContent='買う';
   confirm.disabled=state.money<state.price||state.items>=state.maxItems;
   if(list&&(state.goods||bridge.restTea)){
    const doc=dialog.ownerDocument;list.hidden=false;list.replaceChildren();
    if(bridge.restTea){
     const row=doc.createElement('section'),desc=doc.createElement('div'),button=doc.createElement('button');
     desc.textContent='お茶　'+WIND_TEA_PRICE+'両（体力を'+WIND_TEA_HP+'、技を'+WIND_TEA_MP+'回復）';
     button.type='button';button.textContent='お茶で休む';button.disabled=state.money<WIND_TEA_PRICE||(state.hp>=state.maxHp&&state.mp>=state.maxMp);
     button.onclick=()=>{if(!dialog.open||button.disabled)return;result.textContent=bridge.restTea();refresh();};
     row.append(desc,button);list.append(row);
    }
    for(const item of (state.goods??[]).filter(i=>i.id!=='dumpling')){
     const row=doc.createElement('section'),desc=doc.createElement('div'),button=doc.createElement('button');
     desc.textContent=item.name+' '+item.price+'両（'+itemDescription(item.id)+'、ふくろ '+item.owned+'）';
     button.textContent='買う';button.type='button';button.disabled=state.money<item.price||item.owned>=item.max;
     button.onclick=()=>{if(!dialog.open||button.disabled)return;result.textContent=bridge.buyItem(item.id);refresh();};
     row.append(desc,button);list.append(row);
    }
   }
  }else{
   title.textContent=bridge.serviceIdentity?.name??'宿の仲居';
   if(state.money<bridge.price){
    details.textContent='お代が足りないようですね。賄いでよければお出ししましょう。体力と技が半分まで回復します。';
    confirm.textContent='賄いをいただく';confirm.disabled=!state.reliefAvailable;
   }else{
    details.textContent=`一泊 ${bridge.price}両。体力と技が全快します。`;
    confirm.textContent='泊まる';confirm.disabled=false;
   }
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
   if(stay.saveNotice)showSaveNotice(dialog.ownerDocument,stay.saveNotice);
  }finally{
   staying=false;close.disabled=false;if(record)record.disabled=false;
   refresh();
  }
 };
 return ()=>{
  if(dialog.open)return;
  beforeOpen();
  result.textContent=room==='tea'?(isGoodsRoomInstance(bridge.instanceId)?'いらっしゃい。旅の道具はいかがですか？':'いらっしゃいませ。お茶とお団子はいかがですか？'):'いらっしゃいませ。お泊まりですか？';
  refresh();dialog.showModal();
 };
}

function gearRoomService(dialog,bridge,beforeOpen){
 const q=s=>dialog.querySelector(s),title=q('h2'),details=q('[data-details]'),stats=q('[data-stats]'),result=q('[data-result]'),list=q('[data-gear-goods]'),confirm=q('[data-confirm]');
 const doc=dialog.ownerDocument;
 function refresh(){
  const state=bridge.readGear?.();list.replaceChildren();
  if(!state)return;
  stats.textContent='所持金 '+state.money+'両　攻撃力 '+state.atk+'　守備力 '+state.def;
  for(const item of state.goods){
   const row=doc.createElement('section'),desc=doc.createElement('div'),name=doc.createElement('strong'),info=doc.createElement('small'),button=doc.createElement('button');
   name.textContent=item.name;info.textContent=item.description+'　'+(item.worn?'装備中':item.owned?'所持':item.price+'両');
   desc.append(name,info);button.type='button';button.textContent=item.worn?'外す':item.owned?'装備':'買う';
   button.disabled=!item.owned&&state.money<item.price;
   button.onclick=()=>{if(!dialog.open||button.disabled)return;result.textContent=bridge.transactGear(item.id,item.owned?'use':'buy');refresh();};
   row.append(desc,button);list.append(row);
  }
 }
 return ()=>{if(dialog.open)return;beforeOpen();title.textContent=bridge.serviceIdentity?.name??'兵具屋の店主';details.textContent='旅の装備かい？　身を守る道具も揃えておくといいぞ。';result.textContent='';confirm.hidden=true;list.hidden=false;dialog.showModal();refresh();};
}

