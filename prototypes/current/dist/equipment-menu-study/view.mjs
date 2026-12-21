import {slots,createEquipmentTrial,candidates,currentStats,equip,preview} from './equipment.mjs';
import {renderMenuParty} from '../../../../game/exploration-menu.mjs?v=journeyRecord1';
import {heroGrowth} from '../../../../game/hero-growth.mjs?v=overlandBattle1';

const $=name=>document.querySelector('[data-'+name+']');
const hero=heroGrowth(0);
renderMenuParty($('party'),[{name:'緋月',portrait:'../../../combat-lab/dist/assets/face-camera/hizuki.webp',
 level:hero.level,hp:hero.hp,maxHp:hero.hp,mp:hero.mp,maxMp:hero.mp}]);
let state=createEquipmentTrial(),slot=null,draft=null;
const selected=()=>slot&&state.equipped[slot.id];
function row(label,detail,action){
 const button=document.createElement('button'),name=document.createElement('span'),hint=document.createElement('small');
 button.type='button';name.textContent=label;hint.textContent=detail;button.append(name,hint);
 button.addEventListener('click',action);
 return button;
}
function paintStats(){
 const was=currentStats(state), next=slot?preview(state,slot.id,draft):was;
 for(const k of ['atk','def']){
  const result=$(k), prior=document.createElement('b');
  prior.textContent=String(was[k]);result.replaceChildren(prior);
  if(next[k]!==was[k]){
   const change=document.createElement(next[k]>was[k]?'ins':'del');
   change.textContent=' → '+next[k];
   result.append(change);
  }
 }
}
function comparison(){
 $('overview').hidden=Boolean(slot);$('picker').hidden=!slot;
 $('apply').hidden=!slot;
 $('apply').disabled=!slot||draft===selected();
 if(!slot){
  $('slots').replaceChildren(...slots.map(part=>{
   const active=candidates(state,part.id).find(item=>item.id===state.equipped[part.id]);
   const button=row(part.label,active.name,()=>{
    slot=part;draft=state.equipped[part.id];$('menu-note').textContent='';
    comparison();$('pick-heading').focus();
   });
   button.dataset.slot=part.id;
   return button;
  }));
 }else{
  $('pick-heading').textContent=slot.label+'を選ぶ';
  $('candidates').replaceChildren(...candidates(state,slot.id).map((item,index)=>{
   const button=row(item.name,item.id===selected()?'装備中':item.description??'元の装備',()=>{
    draft=item.id;comparison();$('candidates').children[index].focus();
   });
   button.setAttribute('aria-pressed',String(item.id===draft));
   return button;
  }));
 }
 paintStats();
}
function goBack(){
 const from=slot?.id;
 slot=null;draft=null;comparison();
 if(from)$('slots').querySelector('[data-slot="'+from+'"]').focus();
}
$('back').onclick=goBack;
$('apply').onclick=()=>{
 if(!slot||draft===selected())return;
 const next=equip(state,slot.id,draft);
 if(!next)return;
 const item=candidates(next,slot.id).find(item=>item.id===draft);
 state=next;
 $('menu-note').textContent=item.id?item.name+'に着け替えた。':'元の装備に戻した。';
 goBack();
};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&slot){e.preventDefault();goBack();}});
comparison();
