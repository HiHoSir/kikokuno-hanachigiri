// Existing physical command buttons are mapped to the currently selected
// member's shared battle engine action; they do not create another engine.
import {ITEM_DEFS} from './inventory.mjs?v=earlyRecovery1';
import {battleActionAllowed,battleActionTargets,battleEnemyTargets,SWORD_ARTS} from './runtime/combat-lab/state.mjs?v=earlyRecovery1';
import {commandGroup} from './field-commands.mjs?v=earlyRecovery1';
const targetButton={targetHizuki:'hizuki',targetShirotae:'white'};
const enemyButton={targetEnemy0:0,targetEnemy1:1};
export function partyCommandValue(state,button){
 const white=state.picker==='white';
 if(Object.hasOwn(ITEM_DEFS,button))return 'item:'+button;
 return (white?{attack:'paper',guard:'whiteGuard',heal:'whiteHeal',flowerBlade:'spell'}:{heal:'heroCast'})[button]??button;
}
const canReturn=state=>state.picker==='white'&&Boolean(state.queue[0])&&state.hizuki>0;
export function partyCommandVisible(state,button){
 if(button==='specials'||Object.hasOwn(SWORD_ARTS,button))return state.picker==='hizuki'&&Boolean(state.setup?.swordAwakened);
 return !(state.picker==='white'&&button==='flowerStorm'||state.picker!=='white'&&['whitePurify','whiteLullaby','whiteFire'].includes(button)||button==='flee'&&canReturn(state));
}
export function partyCommandEnabled(state,button,pending=null){
 if(button==='specials')return partyCommandVisible(state,button);
 if(button==='chooseBack')return canReturn(state);
 if(['spells','items','back','targetBack'].includes(button))return true;
 if(button==='flee')return !state.boss&&partyCommandVisible(state,button);
 if(button==='enemyTargetBack')return Boolean(state.enemies);
 if(button in enemyButton)return Boolean(state.enemies&&pending&&battleEnemyTargets(state,pending).includes(enemyButton[button]));
 if(button in targetButton)return Boolean(pending&&battleActionTargets(state,pending).includes(targetButton[button]));
 if(!partyCommandVisible(state,button))return false;
 const value=partyCommandValue(state,button);
 return battleActionAllowed(state,value)||battleActionTargets(state,value).length>0;
}
export function partyCommandChoice(state,menu,button,pending=null){
 if(state.mode!=='ready'||!partyCommandEnabled(state,button,pending))return null;
 if(menu==='enemyTargets'){
  if(button==='enemyTargetBack')return {menu:['attack','paper'].includes(pending)?'root':Object.hasOwn(SWORD_ARTS,pending)?'specials':'spells'};
  if(button in enemyButton)return {event:{type:'action',value:pending,enemyTarget:enemyButton[button]}};
  return null;
 }
 if(menu==='targets'){
  if(button==='targetBack')return {menu:Object.values(ITEM_DEFS).some(x=>'item:'+x.id===pending)||pending?.startsWith('item:')?'items':'spells'};
  if(button in targetButton)return {event:{type:'action',value:pending,target:targetButton[button]}};
  return null;
 }
 if(button==='chooseBack'&&menu==='root')return {event:{type:'chooseBack'}};
 const group=commandGroup[button];
 if(group!==menu&&!(group==='child'&&menu!=='root'))return null;
 if(['spells','items','specials'].includes(button))return {menu:button};
 if(button==='back')return {menu:'root'};
 if(button==='flee')return {event:{type:'flee'}};
 const value=partyCommandValue(state,button),targets=battleActionTargets(state,value);
 const enemyTargets=state.enemies?battleEnemyTargets(state,value):[];
 if(enemyTargets.length>1)return {menu:'enemyTargets',value,targets:enemyTargets};
 if(enemyTargets.length===1)return {event:{type:'action',value,enemyTarget:enemyTargets[0]}};
 if(targets.length>1)return {menu:'targets',value,targets};
 return {event:{type:'action',value,...(targets.length===1?{target:targets[0]}:{})}};
}
