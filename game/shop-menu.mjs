import {setMenuLayer} from './exploration-menu.mjs?v=menuOverlay1';
import {setRubyText} from './furigana.mjs?v=earlyRecovery2';
import {PARAMETER_NAMES} from './parameter-labels.mjs?v=parameterLabels2';
export const STAT_LABELS=Object.freeze(Object.fromEntries(['atk','def','speed','spellPower'].map(key=>[key,PARAMETER_NAMES[key]])));
export const SHOP_CATEGORIES=Object.freeze([['all','すべて'],['weapon','武器'],['armor','胴'],['hands','手'],['feet','足'],['charm','お守り']]);
// The authored item description is public. Do not derive labels from equipped
// totals: fortune, set activation and other hidden mechanics are not hints.
export const publicGearEffect=item=>item&&(item.element||item.elementDefense||item.rareEffect||item.speedBonus||item.criticalChance||item.heartMultiplier||item.dropMultiplier||item.runMultiplier)?item.description??null:null;
const initial=()=>({screen:'root',mode:null,id:null,location:null,quantity:1,compareActor:null,category:'all',compact:false,result:''});
export function createShopFlow({read,commit,equip,rest,close}){
 let state=initial();
 const update=(delta)=>{state={...state,...delta};};
 const current=view=>state.mode==='buy'?view.goods.find(g=>g.id===state.id):view.sales.find(g=>g.id===state.id&&g.location===state.location);
 const limit=(view,g=current(view))=>!g?0:state.mode==='sell'?g.limit:g.limits[state.location]??0;
 const nextScreen=()=>state.mode==='buy'&&read().kind==='gear'?'confirm':'quantity';
 const selectFirst=(view,mode)=>{
  if(mode==='sell'){
   const g=view.sales.find(g=>g.limit>0)??view.sales[0];
   return {id:g?.id??null,location:g?.location??'bag'};
  }
  const g=view.goods[0];
  return {id:g?.id??null,location:null};
 };
 function dispatch(action,value){
  const view=read();if(!view)return false;
  const g=current(view),screen=state.screen;
  if(action==='close'){close?.();return true;}
  if(action==='reset'){state=initial();return true;}
  if(action==='back'){
   if(state.compact&&screen==='list'){close?.();return true;}
   if(state.compact&&['confirm','rest','result'].includes(screen)){update({screen:'list',result:''});return true;}
   if(screen==='root'){close?.();return true;}
   if(screen==='equip'){update({screen:'result'});return true;}
   const prev={list:'root',target:'list',quantity:state.mode==='buy'?'target':'list',confirm:state.mode==='buy'&&view.kind==='gear'?'target':'quantity',result:'root',rest:'root'}[screen];
   if(prev)update({screen:prev,result:''});
   return Boolean(prev);
  }
  if(screen==='list'&&['buy','sell'].includes(action)){
   update({mode:action,...selectFirst(view,action),location:action==='buy'?'bag':(selectFirst(view,action).location??'bag'),category:'all',quantity:1,result:'',compact:true});return true;
  }
  if(screen==='list'&&action==='rest'&&rest){update({screen:'rest',compact:true});return true;}
  if(screen==='root'){
   if(action==='buy'||action==='sell'||action==='open'){
    const mode=action==='open'?'buy':action;
    update({screen:'list',mode,...selectFirst(view,mode),quantity:1,location:mode==='buy'?'bag':selectFirst(view,mode).location,compareActor:view.party[0]?.id??null,compact:action==='open',result:''});return true;
   }
   if(action==='rest'&&rest){update({screen:'rest'});return true;}
   return false;
  }
  if(screen==='rest'&&action==='yes'&&rest){update({screen:'result',result:''});update({result:rest()});return true;}
  if(screen==='list'){
   if(action==='category'&&view.kind==='gear'&&SHOP_CATEGORIES.some(([id])=>id===value)){
    const all=state.mode==='buy'?view.goods:view.sales;
    const goods=value==='all'?all:all.filter(item=>item.slot===value);
    const item=goods.find(i=>i.id===state.id)??goods[0];
    update({category:value,id:item?.id??null,quantity:1,compact:true});return true;
   }
   if(action==='owner'&&view.kind==='item'&&state.mode==='buy'&&['bag',...view.party.map(p=>p.id)].includes(value)){update({location:value,quantity:1,compact:true});return true;}
   if(action==='add'&&Number.isInteger(value)&&limit(view,g)>0){update({quantity:Math.max(1,Math.min(limit(view,g),state.quantity+value)),compact:true});return true;}
   if(action==='purchase'&&g){
    const gear=state.mode==='buy'&&view.kind==='gear';
    const location=gear?(value==='equip'?state.compareActor:value==='bag'?'bag':null):state.location;
    if(!location||gear&&value==='equip'&&(!equip||!g.comparisons?.[location]))return false;
    const cap=state.mode==='sell'?g.limit:g.limits[location]??0;
    if(cap<state.quantity)return false;
    update({screen:'confirm',compact:true,location,autoEquip:gear&&value==='equip'});return true;
   }
   if(action==='compare'&&view.party.some(p=>p.id===value)){update({compareActor:value});return true;}
   if(action==='sell-location'&&state.mode==='sell'){
    const item=view.sales.find(x=>x.location===value&&x.limit>0)??view.sales.find(x=>x.location===value);
    update({location:value,id:item?.id??null,quantity:1});return true;
   }
   if(action==='pick'){
    const item=state.mode==='buy'?view.goods.find(x=>x.id===value):view.sales.find(x=>x.id===value.id&&x.location===value.location);
    if(!item)return false;
    update({id:item.id,...(state.mode==='sell'?{location:item.location}:{}),quantity:1});return true;
   }
   if(action==='next'&&g){
    if(state.mode==='sell'){if(!g.limit)return false;update({screen:'quantity',quantity:1});return true;}
    const choices=[...view.party.map(p=>p.id),'bag'],loc=(g.limits[state.compareActor]>0?state.compareActor:choices.find(k=>g.limits[k]>0));
    if(!loc)return false;
    update({screen:'target',location:loc,quantity:1});return true;
   }
  }
  if(screen==='target'&&g){
   if(action==='target'&&g.limits[value]>0){update({location:value,quantity:1});return true;}
   if(action==='next'&&limit(view,g)>0){update({screen:nextScreen(),quantity:1});return true;}
  }
  if(screen==='quantity'){
   if(action==='add'&&Number.isInteger(value)&&limit(view,g)>0){update({quantity:Math.max(1,Math.min(limit(view,g),state.quantity+value))});return true;}
   if(action==='next'&&limit(view,g)>=state.quantity){update({screen:'confirm'});return true;}
  }
  if(screen==='confirm'&&action==='yes'&&g&&limit(view,g)>=state.quantity){
   // Leave the confirmation screen before charging: repeated/stale events
   // cannot pay twice, even when the host redraws synchronously.
   update({screen:'result',result:''});
   const result=commit({mode:state.mode,id:state.id,location:state.location,quantity:state.quantity});
   update({result:result?.notice??'その取引はできません。'});
   if(result?.changed&&state.mode==='buy'&&view.kind==='gear'&&state.location!=='bag'&&equip){
    if(state.compact&&state.autoEquip){const equipped=equip(state.location,state.id);update({result:result.notice+' '+(equipped?.notice??'装備できません。')});}
    else if(!state.compact)update({screen:'equip'});
   }
   return true;
  }
  if(screen==='equip'){
   if(action==='equip-yes'){
    update({screen:'result',result:''});
    const result=equip(state.location,state.id);update({result:result?.notice??'その品は装備できません。'});return true;
   }
   if(action==='equip-no'){update({screen:'result',result:'ふくろに入れました。'});return true;}
  }
  if(screen==='result'&&action==='continue'){
   if(state.compact){const v=read(),all=state.mode==='buy'?v.goods:v.sales.filter(g=>g.location===state.location),goods=state.category==='all'?all:all.filter(g=>g.slot===state.category);update({screen:'list',id:goods.find(g=>g.id===state.id)?.id??goods[0]?.id??null,quantity:1,result:''});}
   else state=initial();return true;
  }
  return false;
 }
 return {dispatch,get state(){return {...state};},view:read};
}

const add=(parent,tag,cls,text)=>{
 const el=parent.ownerDocument.createElement(tag);if(cls)el.className=cls;if(text!==undefined)setRubyText(el,text);parent.append(el);return el;
};
export function renderStatComparison(parent,comparison){
 parent.replaceChildren();
 if(!comparison){add(parent,'p','classic-note','装備できません。');return;}
 const grid=add(parent,'div','classic-stats');
 for(const [key,label] of Object.entries(STAT_LABELS)){
  const a=comparison.current[key],b=comparison.next[key];
  if(!Number.isFinite(a)||!Number.isFinite(b))continue;
  const card=add(grid,'div','classic-stat');add(card,'span','classic-stat-name',label);
  const values=add(card,'div','classic-stat-values');
  add(values,'strong','',a===b?String(a):a+' → '+b);
  if(a!==b)add(values,'small',b>a?'stat-up':'stat-down',(b>a?'+':'')+(b-a));
 }
}
const locationName=(view,id)=>id==='bag'?'ふくろ':view.party.find(p=>p.id===id)?.name??'';
const promptByScreen={
 root:'いらっしゃい。どんなご用ですか？',
 list:'どの品にしますか？',
 target:'誰に渡しましょうか？',
 quantity:'いくつにしましょうか？',
 confirm:'この取引でよろしいですか？',
 equip:'すぐに装備しますか？',
 rest:'お茶で休みますか？'
};
// Shared DOM renderer for the live room. It never reads the camera,
// changes the scene, or mutates inventory. All mutations go through bridge.
export function bindClassicShop(dialog,options,beforeOpen){
 const doc=dialog.ownerDocument,flow=createShopFlow({...options,close:()=>dialog.close()}),
  priorLabel=dialog.getAttribute("aria-labelledby"),old=[...dialog.children],root=doc.createElement('div');root.className='classic-shop-root';root.dataset.menuLayerRoot='';root.hidden=true;dialog.append(root);
 let opening=false,scrollMemory=new Map(),lastListKey=null,rangeObserver=null;
 function paint(){
  const view=flow.view();if(!view)return;
  const s=flow.state,screen=s.screen;
  const overlay=s.compact&&['confirm','rest','result'].includes(screen)&&root.dataset.screen==='list';
  const lastOverlay=root.dataset.overlayScreen,prior=root.querySelector('.classic-shop-overlay');
  if(prior){setMenuLayer(prior,false);prior.remove();delete root.dataset.overlayScreen;}
  // Cancellation preserves the exact DOM and list offset; completed trades
  // redraw the list from current inventory, restoring its remembered offset.
  if(screen==='list'&&['confirm','rest'].includes(lastOverlay))return;
  let content,footer,layer;
  if(overlay){
   root.dataset.overlayScreen=screen;
   layer=add(root,'section','classic-shop-overlay');
   content=add(layer,'div','classic-overlay-content');
   footer=add(layer,'footer','classic-actions');
   setMenuLayer(layer,true,()=>{if(flow.dispatch('back'))paint();});
   setRubyText(root.querySelector('.classic-wallet'),'所持金 '+view.money+' 両');
  }else{
   const oldList=root.querySelector('.classic-list');
   if(oldList&&lastListKey!==null)scrollMemory.set(lastListKey,oldList.scrollTop);
   rangeObserver?.disconnect();rangeObserver=null;
   lastListKey=null;
   root.replaceChildren();root.dataset.screen=screen;
   const head=add(root,'header','classic-header');
   add(head,'h2','classic-title',options.title).id='classic-shop-title';
   add(head,'span','classic-wallet','所持金 '+view.money+' 両');
   content=add(root,'div','classic-content');
   footer=add(root,'footer','classic-actions');
  }
  const buttons=(parent,label,action,value,cls='',pressed=false,disabled=false)=>{
   const b=add(parent,'button','classic-button '+cls,label);b.type='button';b.disabled=disabled;b.dataset.shopAction=action;if(typeof value==='string'||typeof value==='number')b.dataset.shopValue=String(value);else if(value?.id){b.dataset.shopValue=value.id;b.dataset.shopLocation=value.location;}
   if(pressed)b.setAttribute('aria-pressed','true');
   b.addEventListener('click',()=>{if(!dialog.open||b.disabled)return;if(flow.dispatch(action,value))paint();});return b;
  };
  const row=(parent,label,sub,right,action,value,pressed=false,disabled=false)=>{
   const b=buttons(parent,label,action,value,'classic-row',pressed,disabled);
   const left=doc.createElement('span');left.className='classic-row-left';setRubyText(left,label);b.replaceChildren(left);
   if(sub)add(left,'small','classic-desc',sub);
   if(right)add(b,'strong','classic-price',right);
   return b;
  };
  const panel=(parent,title)=>{const node=add(parent,'section','classic-pane');if(title)add(node,'h3','classic-pane-title',title);return node;};
  const p=promptByScreen[screen];
  const current=s.mode==='buy'?view.goods.find(g=>g.id===s.id):view.sales.find(g=>g.id===s.id&&g.location===s.location);
  const price=current?.price??0;
  const cap=s.mode==='sell'?current?.limit:current?.limits[s.location];
  const note=(text)=>add(content,'p','classic-prompt',text);
  const back=()=>buttons(footer,'戻る','back');
  const next=(label,disabled)=>buttons(footer,label,'next',undefined,'classic-primary',false,disabled);
  if(screen==='root'){
   note(p);
   const list=panel(content);
   row(list,'買う',null,null,'buy',undefined,true);
   row(list,'売る',null,null,'sell');
   if(options.rest)row(list,'お茶で休む',options.restDescription,null,'rest');
   row(list,'やめる',null,null,'close');
   footer.hidden=true;
  }else if(screen==='list'){
   const toolbar=add(content,'div','classic-toolbar');
   const modeTabs=add(toolbar,'nav','classic-tabs classic-mode-tabs');
   buttons(modeTabs,'買う','buy',undefined,'',s.mode==='buy');
   buttons(modeTabs,'売る','sell',undefined,'',s.mode==='sell');
   if(options.rest)buttons(modeTabs,'休む '+(options.restDescription?.split('（')[0]??''),'rest');
   const gear=view.kind==='gear';
   if(gear&&s.mode==='buy'){
    const actorTabs=add(toolbar,'nav','classic-tabs classic-actor-tabs');
    for(const m of view.party)buttons(actorTabs,'比較：'+m.name,'compare',m.id,'',m.id===s.compareActor);
   }else if(!gear){
    const ownerTabs=add(toolbar,'nav','classic-tabs classic-owner-tabs');
    for(const loc of ['bag',...view.party.map(p=>p.id)])buttons(ownerTabs,locationName(view,loc),s.mode==='buy'?'owner':'sell-location',loc,'',s.location===loc);
   }
   const all=s.mode==='buy'?view.goods:view.sales.filter(g=>g.location===s.location);
   if(gear){
    const categories=add(toolbar,'nav','classic-tabs classic-category-tabs');
    for(const [id,label] of SHOP_CATEGORIES){const count=id==='all'?all.length:all.filter(g=>g.slot===id).length;buttons(categories,label+count,'category',id,'',s.category===id);}
   }
   // The shared trade view already sorts gear; preserve selection and scroll order.
   const goods=gear&&s.category!=='all'?all.filter(g=>g.slot===s.category):all;
   const list=panel(content);list.classList.add('classic-stock');
   const range=add(list,'div','classic-range');range.setAttribute('aria-live','polite');
   const items=add(list,'div','classic-scroll classic-list');items.tabIndex=0;items.setAttribute('aria-label','商品一覧');
   const indicator=add(list,'div','classic-range-tail');indicator.setAttribute('aria-hidden','true');
   if(!goods.length)add(items,'p','classic-note','品物はありません。');
   const changed=comparison=>Object.entries(STAT_LABELS).flatMap(([k,label])=>{
    const d=(comparison?.next?.[k]??0)-(comparison?.current?.[k]??0);return d?[{label,delta:d,before:comparison.current[k],after:comparison.next[k]}]:[];
   });
   const colourDelta=d=>d>0?'stat-up':d<0?'stat-down':'classic-note';
   for(const item of goods){
    const selected=item.id===s.id&&(s.mode==='buy'||item.location===s.location);
    let desc=item.description;
    if(s.mode==='sell')desc=item.price===null?'売却できません。':item.owned>0?'所持 '+item.owned+' 個':item.worn?'装備中':'売却できません。';
    else if(gear){
     const slot=SHOP_CATEGORIES.find(([id])=>id===item.slot)?.[1]??item.slot;
     const who=view.party.filter(m=>item.comparisons?.[m.id]).map(m=>m.name);
     desc=slot+' · '+(who.length===view.party.length&&who.length>1?'共用':who.join('・')+(who.length===1?'専用':'')||'装備できない')+(item.equippedCounts?.[s.compareActor]?' · 装備中':'');
    }
    const value=s.mode==='buy'?item.id:{id:item.id,location:item.location};
    const right=item.price===null?'売却不可':item.price+' 両';
    const b=row(items,item.name,desc,right,'pick',value,selected,false);
    const effect=gear?publicGearEffect(item):null;
    if(effect)add(b.querySelector('.classic-row-left'),'small','classic-desc',effect);
    if(gear&&s.mode==='buy'){
     const comp=item.comparisons?.[s.compareActor],d=changed(comp),text=comp?(d.length?d.map(q=>q.label+' '+(q.delta>0?'+':'')+q.delta).join('・'):'変化なし'):'—';
     const el=add(b,'span','classic-delta '+(d.some(q=>q.delta<0)?'stat-down':d.some(q=>q.delta>0)?'stat-up':''),text);
     const priceElement=b.querySelector('.classic-price');b.insertBefore(el,priceElement);
    }
    if(s.mode==='buy'&&!Object.values(item.limits).some(n=>n>0))b.classList.add('classic-unaffordable');
   }
   const detail=panel(content,current?.name??'');detail.classList.add('classic-detail');
   if(current){
    const buyGear=gear&&s.mode==='buy';
    if(buyGear){
     const header=detail.querySelector('h3');if(header){header.replaceChildren();add(header,'span','classic-item-title',current.name);add(header,'span','classic-price',price+' 両');}
     const comp=current.comparisons?.[s.compareActor];
     if(comp){
      add(detail,'p','classic-note','装備中：'+(current.equippedNames?.[s.compareActor]??'なし'));
      const deltaRows=changed(comp);
      if(!deltaRows.length)add(detail,'p','classic-note','能力値は変化しません。');
      for(const q of deltaRows){const line=add(detail,'div','classic-compact-stat');add(line,'strong','',q.label+' '+q.before+' → '+q.after);add(line,'strong',colourDelta(q.delta),(q.delta>0?'+':'')+q.delta);}
     }else add(detail,'p','classic-note',locationName(view,s.compareActor)+'は装備できません。');
     if(publicGearEffect(current))add(detail,'p','classic-note',publicGearEffect(current));
     add(detail,'p','classic-note','ふくろ '+current.owned+' 個・購入後 '+Math.max(0,view.money-price)+' 両'+(view.money<price?'（所持金不足）':''));
    }else{
     add(detail,'p','classic-note',current.description??'');
     const owned=s.mode==='sell'?current.owned:current.ownedBy?.[s.location]??current.owned;
     add(detail,'p','classic-note',(gear?'ふくろ':locationName(view,s.location))+' '+owned+' 個');
     if(s.mode==='sell'&&current.worn)add(detail,'p','classic-note','装備中 '+current.worn+' 個');
     const count=add(detail,'div','classic-quantity');
     buttons(count,'−','add',-1,'',false,s.quantity<=1);
     add(count,'strong','classic-quantity-value',s.quantity+' 個');
     buttons(count,'＋','add',1,'',false,s.quantity>=cap||!cap);
     buttons(count,'最大','add',cap??0,'',false,s.quantity>=cap||!cap);
     const total=add(detail,'div','classic-compact-total');add(total,'strong','','合計 '+((price??0)*s.quantity)+' 両');
     add(total,'span','classic-note','残り '+Math.max(0,view.money+(s.mode==='sell'?1:-1)*(price??0)*s.quantity)+' 両');
     if(!cap)add(detail,'p','classic-note',s.mode==='sell'?'売却できません。':'所持金または持ち物を確かめてください。');
    }
   }
   const buyGear=gear&&s.mode==='buy';
   buttons(footer,'戻る','close');
   if(buyGear){
    footer.classList.add('classic-actions-gear');
    buttons(footer,'買って袋へ','purchase','bag','',false,!current?.limits?.bag);
    buttons(footer,'買って装備','purchase','equip','classic-primary',false,!current?.limits?.[s.compareActor]||!current?.comparisons?.[s.compareActor]);
   }else buttons(footer,s.mode==='sell'?'売却する':'購入する','purchase',undefined,'classic-primary',false,!current||!cap||s.quantity>cap);
   const key=s.mode+'|'+s.category+'|'+(s.mode==='sell'?s.location:'');
   lastListKey=key;items.scrollTop=scrollMemory.get(key)??0;
   let lastRangeText='';
   const syncRange=()=>{
    const rect=items.getBoundingClientRect(),rows=[...items.querySelectorAll('button')];
    const visible=rows.map((r,i)=>({i,b:r.getBoundingClientRect()})).filter(q=>Math.min(q.b.bottom,rect.bottom)-Math.max(q.b.top,rect.top)>=Math.min(20,q.b.height*.5));
    const first=visible.length?visible[0].i+1:0,last=visible.length?visible.at(-1).i+1:0;
    const below=rows.length-last,above=Math.max(0,first-1);
    const msg=rows.length?(first===1&&last===rows.length?'全'+rows.length+'品表示中':'全'+rows.length+'品 · '+first+'–'+last+'品を表示'):'0品';
    const detailMsg=[above?'↑ 前'+above+'品':'',below?'↓ 残り'+below+'品':''].filter(Boolean).join('　');
    const nextMsg=msg+(detailMsg?'　'+detailMsg:'');
    if(lastRangeText!==nextMsg){lastRangeText=nextMsg;setRubyText(range,nextMsg);}
    indicator.textContent=above||below?'スクロールして他の商品を見る':'';
    items.classList.toggle('classic-overflow',above+below>0);
   };
   syncRange();
   items.addEventListener('scroll',syncRange,{passive:true});
   if(typeof ResizeObserver!=='undefined'){rangeObserver=new ResizeObserver(syncRange);rangeObserver.observe(items);for(const row of items.querySelectorAll('button'))rangeObserver.observe(row);}
   requestAnimationFrame(()=>{if(root.contains(items)){items.scrollTop=scrollMemory.get(key)??0;syncRange();}});
  }else if(screen==='target'){
   const item=panel(content);add(item,'p','classic-note',current.name+'　'+price+' 両');note(p);
   const list=panel(content);
   for(const m of view.party){
    const comparison=current.comparisons?.[m.id];
    const delta=comparison?Object.entries(STAT_LABELS).map(([k,label])=>{const d=comparison.next[k]-comparison.current[k];return d?label+(d>0?'+':'')+d:'';}).filter(Boolean).join('、'):'';
    const desc=view.kind==='gear'?(comparison?'装備できる':'装備できない'):'持てる数 '+(current.limits[m.id]??0)+' 個';
    row(list,m.name,m.level+' 段　'+desc,delta,'target',m.id,s.location===m.id,!current.limits[m.id]);
   }
   row(list,'ふくろに入れる',view.kind==='gear'?'あとで装備する':'持てる数 '+(current.limits.bag??0)+' 個',null,'target','bag',s.location==='bag',!current.limits.bag);
   add(content,'p','classic-note','購入後の所持金 '+(view.money-price)+' 両');
   back();next(view.kind==='gear'?'購入する':'数量を選ぶ',!cap);
  }else if(screen==='quantity'){
   note(p);const box=panel(content,current?.name??'');add(box,'p','classic-note',locationName(view,s.location)+'・'+price+' 両 / 個');
   const count=add(box,'div','classic-quantity');
   buttons(count,'−','add',-1,'',false,s.quantity<=1);
   add(count,'strong','classic-quantity-value',s.quantity+' 個');
   buttons(count,'＋','add',1,'',false,s.quantity>=cap);
   buttons(box,'最大 '+cap+' 個','add',cap,'',false,s.quantity>=cap);
   add(box,'p','classic-note','合計 '+(price*s.quantity)+' 両');
   back();next('次へ',s.quantity>cap);
  }else if(screen==='confirm'){
   note(p);const bill=panel(content,current.name);
   add(bill,'p','classic-note',locationName(view,s.location)+'　'+s.quantity+' 個'+(s.mode==='buy'&&view.kind==='gear'&&s.autoEquip?'（購入して装備）':''));
   add(bill,'strong','classic-total','合計 '+price*s.quantity+' 両');
   add(bill,'p','classic-note','取引後の所持金 '+(view.money+(s.mode==='buy'?-1:1)*price*s.quantity)+' 両');
   buttons(footer,'いいえ','back');buttons(footer,'はい','yes',undefined,'classic-primary',false,!cap||s.quantity>cap);
  }else if(screen==='equip'){
   note(s.result);note(p);buttons(footer,'いいえ','equip-no');buttons(footer,'はい','equip-yes',undefined,'classic-primary');
  }else if(screen==='rest'){
   note(p);add(content,'p','classic-note',options.restDescription??'');buttons(footer,'いいえ','back');buttons(footer,'はい','yes',undefined,'classic-primary');
  }else{
   note(s.result);buttons(footer,'やめる','close');buttons(footer,'続ける','continue',undefined,'classic-primary');
  }
 }
 dialog.addEventListener('close',()=>{if(!opening)return;opening=false;const layer=root.querySelector('.classic-shop-overlay');if(layer){setMenuLayer(layer,false);layer.remove();}delete root.dataset.overlayScreen;rangeObserver?.disconnect();rangeObserver=null;root.hidden=true;delete dialog.dataset.classicShop;if(priorLabel!==null)dialog.setAttribute('aria-labelledby',priorLabel);else dialog.removeAttribute('aria-labelledby');for(const el of old)el.hidden=el.dataset.classicWasHidden==='true';});
 dialog.addEventListener('cancel',e=>{if(!opening)return;e.preventDefault();if(flow.dispatch('back'))paint();});
 return ()=>{
  if(dialog.open)return;beforeOpen();delete root.dataset.overlayScreen;flow.dispatch('reset');flow.dispatch('open');scrollMemory=new Map();lastListKey=null;for(const el of old){el.dataset.classicWasHidden=String(el.hidden);el.hidden=true;}
  root.hidden=false;dialog.dataset.classicShop='';dialog.setAttribute('aria-labelledby','classic-shop-title');opening=true;dialog.showModal();paint();
 };
}
