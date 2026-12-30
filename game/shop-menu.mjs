import {setRubyText} from './furigana.mjs?v=woodworkVillage1';
import {PARAMETER_NAMES} from './parameter-labels.mjs?v=parameterLabels2';
export const STAT_LABELS=Object.freeze(Object.fromEntries(['atk','def','speed','spellPower'].map(key=>[key,PARAMETER_NAMES[key]])));
const initial=()=>({screen:'root',mode:null,id:null,location:null,quantity:1,compareActor:null,result:''});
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
   if(screen==='root'){close?.();return true;}
   if(screen==='equip'){update({screen:'result'});return true;}
   const prev={list:'root',target:'list',quantity:state.mode==='buy'?'target':'list',confirm:state.mode==='buy'&&view.kind==='gear'?'target':'quantity',result:'root',rest:'root'}[screen];
   if(prev)update({screen:prev,result:''});
   return Boolean(prev);
  }
  if(screen==='root'){
   if(action==='buy'||action==='sell'){
    update({screen:'list',mode:action,...selectFirst(view,action),quantity:1,compareActor:view.party[0]?.id??null,result:''});return true;
   }
   if(action==='rest'&&rest){update({screen:'rest'});return true;}
   return false;
  }
  if(screen==='rest'&&action==='yes'&&rest){update({screen:'result',result:''});update({result:rest()});return true;}
  if(screen==='list'){
   if(action==='compare'&&view.party.some(p=>p.id===value)){update({compareActor:value});return true;}
   if(action==='sell-location'&&state.mode==='sell'){
    const item=view.sales.find(x=>x.location===value&&x.limit>0)??view.sales.find(x=>x.location===value);
    update({location:value,id:item?.id??null,quantity:1});return true;
   }
   if(action==='pick'){
    const item=state.mode==='buy'?view.goods.find(x=>x.id===value):view.sales.find(x=>x.id===value.id&&x.location===value.location);
    if(!item)return false;
    update({id:item.id,...(state.mode==='sell'?{location:item.location}:{}),...(state.mode==='buy'&&view.kind==='gear'&&item.comparisons?.[state.compareActor]===null?{compareActor:view.party.find(p=>item.comparisons[p.id])?.id??state.compareActor}:{}),quantity:1});return true;
   }
   if(action==='next'&&g){
    if(state.mode==='sell'){if(!g.limit)return false;update({screen:'quantity',quantity:1});return true;}
    const choices=[...view.party.map(p=>p.id),'bag'],loc=choices.find(k=>g.limits[k]>0);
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
   if(result?.changed&&state.mode==='buy'&&view.kind==='gear'&&state.location!=='bag'&&equip)update({screen:'equip'});
   return true;
  }
  if(screen==='equip'){
   if(action==='equip-yes'){
    update({screen:'result',result:''});
    const result=equip(state.location,state.id);update({result:result?.notice??'その品は装備できません。'});return true;
   }
   if(action==='equip-no'){update({screen:'result',result:'ふくろに入れました。'});return true;}
  }
  if(screen==='result'&&action==='continue'){state=initial();return true;}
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
  priorLabel=dialog.getAttribute("aria-labelledby"),old=[...dialog.children],root=doc.createElement('div');root.className='classic-shop-root';root.hidden=true;dialog.append(root);
 let opening=false;
 function paint(){
  const view=flow.view();if(!view)return;
  const s=flow.state,screen=s.screen;
  // The selected item and comparison repaint the shared renderer. Retain
  // each scroll region between updates on the same list, not on navigation.
  const scrollSelectors=['.classic-content','.classic-list','.classic-detail'];
  const previousScroll=root.dataset.screen==='list'&&screen==='list'?scrollSelectors.map(k=>root.querySelector(k)?.scrollTop??0):null;
  root.replaceChildren();root.dataset.screen=screen;
  const head=add(root,'header','classic-header');
  add(head,'h2','classic-title',screen==='root'?options.title:screen==='rest'?'お茶で休む':s.mode==='sell'?'売る':'買う').id='classic-shop-title';
  add(head,'span','classic-wallet','所持金 '+view.money+' 両');
  const content=add(root,'div','classic-content');
  const buttons=(parent,label,action,value,cls='',pressed=false,disabled=false)=>{
   const b=add(parent,'button','classic-button '+cls,label);b.type='button';b.disabled=disabled;b.dataset.shopAction=action;if(typeof value==='string')b.dataset.shopValue=value;else if(value?.id){b.dataset.shopValue=value.id;b.dataset.shopLocation=value.location;}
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
  const footer=add(root,'footer','classic-actions');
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
   content.classList.add('classic-columns');
   const list=panel(content,s.mode==='buy'?'品物':'売る品');list.classList.add('classic-stock');
   if(s.mode==='sell'&&view.kind==='item'){
    const tabs=add(list,'div','classic-tabs');
    for(const loc of ['bag',...view.party.map(p=>p.id)])buttons(tabs,locationName(view,loc),'sell-location',loc,'',s.location===loc);
   }
   const items=add(list,'div','classic-scroll classic-list');
   const goods=s.mode==='buy'?view.goods:view.sales.filter(g=>g.location===s.location);
   if(!goods.length)add(items,'p','classic-note','品物はありません。');
   for(const item of goods){
    const selected=item.id===s.id&&(s.mode==='buy'||item.location===s.location);
    let desc=item.description;
    if(s.mode==='sell')desc=item.price===null?'売却できません。':item.owned>0?'ふくろ・所持 '+item.owned+' 個':item.worn?'装備中':'売却できません。';
    const value=s.mode==='buy'?item.id:{id:item.id,location:item.location};
    const right=item.price===null?'売却不可':item.price+' 両';
    row(items,item.name,desc,right,'pick',value,selected,false);
   }
   const detail=panel(content,current?.name??'');detail.classList.add('classic-detail');
   if(current){
    if(view.kind==='gear'&&s.mode==='buy'){
     const tabs=add(detail,'div','classic-tabs');
     for(const m of view.party)buttons(tabs,m.name+' '+m.level+' 段','compare',m.id,'',m.id===s.compareActor);
     renderStatComparison(add(detail,'div','classic-comparison'),current.comparisons?.[s.compareActor]);
     const compatibility=add(detail,'div','classic-compatibility');
     for(const m of view.party)add(compatibility,'p','classic-note',m.name+'：'+(current.comparisons?.[m.id]?'装備できる':'装備できない'));
    }else{
     add(detail,'p','classic-note',current.description??'');
     add(detail,'p','classic-note',(s.mode==='sell'?'所持 ':'ふくろ ')+current.owned+' 個');
     if(s.mode==='sell'&&current.worn)add(detail,'p','classic-note','装備中 '+current.worn+' 個');
    }
   }
   back();next(s.mode==='buy'?'この品を買う':'この品を売る',!current||(s.mode==='sell'?!current.limit:!Object.values(current.limits).some(n=>n>0)));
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
   add(bill,'p','classic-note',locationName(view,s.location)+'　'+s.quantity+' 個');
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
  if(previousScroll)scrollSelectors.forEach((k,i)=>{const region=root.querySelector(k);if(region)region.scrollTop=previousScroll[i];});
 }
 dialog.addEventListener('close',()=>{if(!opening)return;opening=false;root.hidden=true;delete dialog.dataset.classicShop;if(priorLabel!==null)dialog.setAttribute('aria-labelledby',priorLabel);else dialog.removeAttribute('aria-labelledby');for(const el of old)el.hidden=el.dataset.classicWasHidden==='true';});
 dialog.addEventListener('cancel',e=>{if(!opening)return;e.preventDefault();if(flow.dispatch('back'))paint();});
 return ()=>{
  if(dialog.open)return;beforeOpen();flow.dispatch('reset');for(const el of old){el.dataset.classicWasHidden=String(el.hidden);el.hidden=true;}
  root.hidden=false;dialog.dataset.classicShop='';dialog.setAttribute('aria-labelledby','classic-shop-title');opening=true;paint();dialog.showModal();
 };
}
