import {migrateInventory,canUseItem,ITEM_DEFS} from './inventory.mjs?v=gearExplore1';
import {battleAilments} from './runtime/combat-lab/state.mjs?v=forestFlowFire1';
import {artAvailable} from './combat-arts.mjs?v=seaBattle1';
export const OPENING_ITEMS=2;
export const openingVitals=hero=>migrateInventory({hp:hero.hp,mp:hero.mp,items:OPENING_ITEMS});
export const ITEM_NAME='回復団子';
export const SPELL_NAME='つむぎ';
export const commandGroup=Object.freeze({attack:'root',spells:'root',items:'root',guard:'root',flee:'root',heal:'spells',flowerBlade:'spells',flowerStorm:'spells',whitePurify:'spells',whiteLullaby:'spells',whiteFire:'spells',...Object.fromEntries(Object.keys(ITEM_DEFS).map(id=>[id,'items'])),back:'child'});
export function commandEnabled(state,command){
 const damaged=state.hizuki<state.setup.hero.hp;
 if(command==='flee'&&state.boss)return false;
 if(['whitePurify','whiteLullaby','whiteFire'].includes(command))return false;
 if(command==='guardCharm'&&state.guardTurns>0)return false;
 if(Object.hasOwn(ITEM_DEFS,command))return canUseItem({...state,hp:state.hizuki,ailments:battleAilments(state,'hizuki')},state.setup.hero,command,'hizuki',true);
 if(['flowerBlade','flowerStorm'].includes(command))return artAvailable(state.setup.hero,state.mp,command);
 return command==='heal'?damaged&&state.mp>=5:command==='dumpling'?damaged&&state.items>0:true;
}
export function commandChoice(menu,button,state){
 if(state.mode!=='ready'||!commandEnabled(state,button))return null;
 const group=commandGroup[button];
 if(group!==menu&&!(group==='child'&&menu!=='root'))return null;
 if(button==='spells'||button==='items')return {menu:button};
 if(button==='back')return {menu:'root'};
 if(button==='flee')return {event:{type:'flee'}};
 return {event:{type:'action',value:{heal:'heroCast',dumpling:'itemH'}[button]??(Object.hasOwn(ITEM_DEFS,button)?'item:'+button:button)}};
}
