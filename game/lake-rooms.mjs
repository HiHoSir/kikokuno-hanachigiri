import {hermitRoomTeaching} from './fuujin.mjs?v=fuujin1';
import {roomServiceIdentity} from './npc-narrative.mjs?v=forestFlowFire1';
import {launchMode} from './release-mode.mjs?v=actorShadowTrial1';
import {createArrivalCaption} from './arrival-caption.mjs?v=forestFlowFire1';
import {installFurigana} from './furigana.mjs?v=forestFlowFire1';
import {createInnMorning,INN_MORNING} from './inn-morning.mjs?v=innMorning1';

import {roomPlotFor,isWindTeaRoom,roomTemplateFor,isWindVillageRoom} from './room-entrances.mjs?v=forestFlowFire1';
const styles='.lake-room__night{position:absolute;inset:0;z-index:2;background:#000;visibility:hidden;opacity:0;pointer-events:none}.lake-room__night[data-stage]{visibility:visible;pointer-events:auto;transition:opacity '+INN_MORNING.fade+'ms linear}.lake-room__night[data-stage=out]{opacity:1}@media(prefers-reduced-motion:reduce){.lake-room__night[data-stage]{transition:none}}.lake-room{position:fixed;inset:0;width:100%;height:100%;height:100dvh;max-width:none;max-height:none;padding:0;margin:0;border:0;box-sizing:border-box;background:#080b09;color:#f4ead0;overflow:hidden;z-index:60}.lake-room[open]{display:grid;grid-template-rows:auto minmax(0,1fr)}.lake-room[data-in-room][open]{grid-template-rows:minmax(0,1fr)}.lake-room[data-in-room] .lake-room__bar{display:none}.lake-room>.arrival-caption{position:absolute;pointer-events:none;z-index:3}.lake-room::backdrop{background:#080b09}.lake-room__bar{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:calc(env(safe-area-inset-top,0px) + 4px) max(8px,env(safe-area-inset-right,0px)) 4px max(8px,env(safe-area-inset-left,0px));min-height:52px;box-sizing:border-box;background:#111713}.lake-room__bar button{margin-left:auto;min-height:44px;padding:0 12px;border:1px solid #aaa27e;border-radius:7px;background:#304237;color:#f4ead0;white-space:nowrap;font:inherit;pointer-events:auto}.lake-room__frame{display:block;width:100%;height:100%;min-height:0;border:0;background:#080b09;visibility:hidden;opacity:0;transition:opacity 170ms ease-out}.lake-room[data-transition=ready] .lake-room__frame{visibility:visible;opacity:1}.lake-room[data-transition=leaving] .lake-room__frame{visibility:visible;opacity:0}.lake-room__veil{position:fixed;inset:0;background:#080b09;z-index:59;pointer-events:none}.lake-room__veil[data-fade]{animation:lake-uncover 170ms ease-out both}@keyframes lake-uncover{from{opacity:1}to{opacity:0}}@media(prefers-reduced-motion:reduce){.lake-room__frame{transition:none}.lake-room__veil[data-fade]{animation:none}}';
export function createLakeRooms(host,{readNarrative,grantRoomFuujin,readParty,readRunMultiplier,readShop,buyDumpling,buyItem,inspectLoot,readGear,transactGear,readTrade,commitTrade,equipTrade,innPrice,rest,restTea,crow,hasRecord,listSlots,currentSlot,record,openMenu,onClose,onVisitInn}){
 const doc=host.ownerDocument,dlg=doc.createElement('dialog'),bar=doc.createElement('div'),title=doc.createElement('p'),exit=doc.createElement('button'),style=doc.createElement('style');
 style.textContent=styles;dlg.className='lake-room';dlg.setAttribute('aria-label','湖畔の村の建物');bar.className='lake-room__bar';exit.type='button';exit.textContent='村へ戻る';title.className='arrival-caption';title.hidden=true;title.setAttribute('aria-live','polite');bar.append(exit);dlg.append(bar,title);host.append(style,dlg);
 const arrivalCaption=createArrivalCaption(title);
 const night=doc.createElement('div');night.className='lake-room__night';night.setAttribute('aria-hidden','true');
 dlg.append(night);
 let id=null,frame=null,prior=null,veil=null,disposeRuby=null,exitPortal='primary';
 const duration=()=>doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)').matches?0:170;
 const finish=()=>{
  if(!id)return;
  const left=id,previous=prior,ms=duration();id=null;prior=null;
  arrivalCaption.hide();disposeRuby?.();disposeRuby=null;frame?.remove();frame=null;
  veil?.remove();
  const cover=doc.createElement('div');cover.className='lake-room__veil';cover.setAttribute('aria-hidden','true');
  host.append(cover);veil=cover;
  if(dlg.open)dlg.close();
  onClose?.(left,exitPortal);
  if(previous?.isConnected)previous.focus({preventScroll:true});
  if(ms)cover.dataset.fade='';
  setTimeout(()=>{cover.remove();if(veil===cover)veil=null;},ms);
 };
 const close=()=>{
  if(!id||dlg.dataset.transition==='leaving')return;
  if(dlg.dataset.transition!=='ready'||!duration()){finish();return;}
  dlg.dataset.transition='leaving';
  setTimeout(finish,duration());
 };
 exit.onclick=close;dlg.addEventListener('cancel',e=>{e.preventDefault();if(!exit.hidden)close();});dlg.addEventListener('close',()=>{if(!dlg.open)finish();});
 function open(room,{rescueLoss=null,rescueBy="traveller",saveNotice='',interior=null,label:overrideLabel=null,travellerDeparted=false,zone='lake',entryPortal='primary'}={}){
  const plot=roomPlotFor(zone,room),template=roomTemplateFor(zone,room);
  if(id||!plot)return false;
  veil?.remove();veil=null;
  prior=doc.activeElement;id=room;exitPortal=entryPortal;delete dlg.dataset.inRoom;dlg.dataset.transition='loading';exit.hidden=false;exit.textContent=zone==='valley'?'外へ戻る':isWindTeaRoom(zone,room)?'街道へ戻る':'村へ戻る';
  const label=overrideLabel??plot.title;arrivalCaption.hide();dlg.setAttribute('aria-label',label);
  const f=doc.createElement('iframe');frame=f;f.className='lake-room__frame';f.title=label;
  const stillOpen=()=>frame===f&&id===room;
  const ready=()=>stillOpen()&&dlg.dataset.transition==='ready';
  const morning=createInnMorning({
   pay:()=>ready()?rest():{stayed:false,notice:'宿は閉まっています。'},
   phase:stage=>{if(!stillOpen())return;if(stage)night.dataset.stage=stage;else delete night.dataset.stage;},
   crow,
   paint:()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
  });
  let pauseForMenu=null;
  const requestMenu=()=>{
   if(!ready()||morning.busy)return;
   const paused=pauseForMenu?.();
   if(!paused)return;
   const release=()=>{
    paused.release();
    if(ready())f.focus({preventScroll:true});
   };
   if(!openMenu({...paused.snapshot,id:room},release))release();
  };
  const bridge={room:template,instanceId:room,zone,interior,entryPortal,travellerDeparted,serviceIdentity:roomServiceIdentity(zone,room,template),readNarrative:()=>stillOpen()?(readNarrative?.()??{}):{},readParty:()=>stillOpen()?(readParty?.()??[]):[],readRunMultiplier:fast=>stillOpen()?(readRunMultiplier?.(fast)??1):1,inspectLoot:lootId=>ready()?inspectLoot?.(room,lootId):'今は調べられません。',connectMenu:pause=>{if(stillOpen())pauseForMenu=pause;},requestMenu,leave:(key='primary')=>{
   if(ready()&&!morning.busy){exitPortal=key;close();}
  },presented:(failed=false)=>{
   if(!stillOpen()||dlg.dataset.transition!=='loading')return;
   dlg.dataset.transition='ready';
   if(!failed){if(template==="inn")onVisitInn?.(zone,room);arrivalCaption.show(label);exit.hidden=true;dlg.dataset.inRoom="";f.focus({preventScroll:true});}
  }};
  const teaching=hermitRoomTeaching({zone,instanceId:room,template},ready,()=>readNarrative?.().handled??[],next=>grantRoomFuujin?.(next,{zone,instanceId:room}));
  if(teaching&&grantRoomFuujin)Object.assign(bridge,{hermitPages:teaching.pages,hermitComplete:teaching.complete});
  // Each bridge captures the actual room instance. UI actions are ignored if
  // the room is no longer ready, including stale confirmations after leaving.
  if((template==='tea'||template==='gear')&&readTrade&&commitTrade)Object.assign(bridge,{
   readTrade:kind=>ready()?readTrade(kind,{zone,instanceId:room}):null,
   commitTrade:(kind,request)=>ready()?commitTrade(kind,request,{zone,instanceId:room}):{changed:false,notice:'店は閉まっています。'},
   equipTrade:(actor,id)=>ready()?equipTrade?.(actor,id,{zone,instanceId:room}):{changed:false,notice:'店は閉まっています。'}
  });
  if(template==='tea'||template==='inn')bridge.readShop=()=>stillOpen()?readShop():null;
  if(template==='gear')Object.assign(bridge,{readGear:()=>ready()?readGear?.():null,transactGear:(id,mode)=>ready()?transactGear?.(id,mode):'店は閉まっています。'});
  if(template==='tea'){bridge.buyDumpling=()=>stillOpen()?buyDumpling():'店は閉まっています。';bridge.buyItem=id=>ready()?buyItem?.(id):'店は閉まっています。';}
  if(isWindTeaRoom(zone,room)&&restTea)bridge.restTea=()=>ready()?restTea():'今は休めません。';
  if(template==='inn')Object.assign(bridge,{price:innPrice,rescueLoss,rescueBy,saveNotice,hasRecord,listSlots:()=>ready()?listSlots?.():[],currentSlot,record:(snapshot,slot)=>ready()&&!morning.busy?record({...snapshot,id:room},slot):'今は記録できません。',rest:wake=>morning.run(()=>{if(ready())wake();})});
  Object.defineProperty(f,'lakeRoomBridge',{value:Object.freeze(bridge)});
  f.addEventListener('load',()=>{
   if(!stillOpen())return;const inner=f.contentDocument;if(!inner)return;
   inner.title=label;disposeRuby?.();disposeRuby=installFurigana(inner);
   inner.addEventListener('keydown',e=>{if(e.key==='Escape'&&!exit.hidden&&!inner.querySelector('dialog[open]')){e.preventDefault();close();}});
  });
  const url=new URL('./runtime/lake-interior-3d/',import.meta.url),parentParams=launchMode(doc.defaultView.location.search,doc.documentElement.dataset.releaseMode).params;
  url.searchParams.set('live','lake');url.searchParams.set('v','forestFlowFire1');
  if(parentParams.get('graphics')==='balanced')url.searchParams.set('graphics','balanced');
  if(parentParams.has('qa')){
   url.searchParams.set('qa','1');const roomView=parentParams.get('roomView');
   if(['shared','legacy'].includes(roomView))url.searchParams.set('roomView',roomView);
  }
  f.src=url.href;dlg.append(f);dlg.showModal();exit.focus({preventScroll:true});return true;
 }
 return {open,close,dismiss:finish,get active(){return id;}};
}

