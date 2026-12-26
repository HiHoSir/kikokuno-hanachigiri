// Existing physical command buttons are mapped to the currently selected
// member's shared battle engine action; they do not create another engine.
import {ITEM_DEFS} from './inventory.mjs?v=classicShop1';
import {battleActionAllowed,battleActionTargets} from '../prototypes/combat-lab/dist/state.mjs?v=bridgeVillageSeparate1';
import {commandGroup} from './field-commands.mjs?v=bridgeVillageSeparate1';
const targetButton={targetHizuki:'hizuki',targetShirotae:'white'};
export function partyCommandValue(state,button){
 const white=state.picker==='white';
 if(Object.hasOwn(ITEM_DEFS,button))return 'item:'+button;
 return (white?{attack:'paper',guard:'whiteGuard',heal:'whiteHeal',flowerBlade:'spell'}:{heal:'heroCast'})[button]??button;
}
export function partyCommandVisible(state,button){
 return !(state.picker==='white'&&button==='flowerStorm');
}
export function partyCommandEnabled(state,button,pending=null){
 if(button==='chooseBack')return state.picker==='white'&&Boolean(state.queue[0])&&state.hizuki>0;
 if(['spells','items','back','targetBack'].includes(button))return true;
 if(button==='flee')return !state.boss;
 if(button in targetButton)return Boolean(pending&&battleActionTargets(state,pending).includes(targetButton[button]));
 if(!partyCommandVisible(state,button))return false;
 const value=partyCommandValue(state,button);
 return battleActionAllowed(state,value)||battleActionTargets(state,value).length>0;
}
export function partyCommandChoice(state,menu,button,pending=null){
 if(state.mode!=='ready'||!partyCommandEnabled(state,button,pending))return null;
 if(menu==='targets'){
  if(button==='targetBack')return {menu:Object.values(ITEM_DEFS).some(x=>'item:'+x.id===pending)||pending?.startsWith('item:')?'items':'spells'};
  if(button in targetButton)return {event:{type:'action',value:pending,target:targetButton[button]}};
  return null;
 }
 if(button==='chooseBack'&&menu==='root')return {event:{type:'chooseBack'}};
 const group=commandGroup[button];
 if(group!==menu&&!(group==='child'&&menu!=='root'))return null;
 if(button==='spells'||button==='items')return {menu:button};
 if(button==='back')return {menu:'root'};
 if(button==='flee')return {event:{type:'flee'}};
 const value=partyCommandValue(state,button),targets=battleActionTargets(state,value);
 if(targets.length>1)return {menu:'targets',value,targets};
 return {event:{type:'action',value,...(targets.length===1?{target:targets[0]}:{})}};
}
