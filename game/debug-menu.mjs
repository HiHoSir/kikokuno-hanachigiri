import {PARAMETER_NAMES,parameterText} from './parameter-labels.mjs?v=parameterLabels2';
import {ENEMIES} from './opening-encounters.mjs?v=firstAwakening1';
import {DEBUG_ZONES,DEBUG_RANKS,DEBUG_AREAS,DEBUG_ROLLS,DEBUG_ARTS,debugArtOptions,debugBattleStats,debugGameURL,readDebugConfig,isRareDebug} from './debug-battle.mjs?v=firstAwakening1';
import {setRubyText} from './furigana.mjs?v=firstAwakening1';
const $=id=>document.getElementById(id),p=new URLSearchParams(location.search);
p.set('debug','1');if(!Object.hasOwn(ENEMIES,p.get('enemy')))p.set('enemy','frog');
let config=readDebugConfig(p.toString());
const rank=$('debug-rank'),promotion=$('debug-promotion'),roll=$('debug-roll'),roster=$('debug-roster'),foeArt=$('debug-foe-art');
for(const [key,label] of Object.entries(DEBUG_ROLLS)){const opt=document.createElement('option');opt.value=key;opt.textContent=label;roll.append(opt)}
const second=$('debug-second'),party=$('debug-party');
const cards=new Map();
for(const [id,e] of Object.entries(ENEMIES)){
 const button=document.createElement('button'),name=document.createElement('b'),label=document.createElement('small'),stats=document.createElement('span');
 button.type='button';button.dataset.enemy=id;setRubyText(name,e.name);label.textContent=DEBUG_AREAS[DEBUG_ZONES[id]]+(e.boss?' / ボス':isRareDebug(id)?' / レア':'');
 stats.className='debug-compact';stats.textContent=parameterText(e,['hp','atk','def','speed']);
 button.append(name,label,stats);roster.append(button);cards.set(id,button);
 button.onclick=()=>{config={...config,enemy:id,second:e.boss||DEBUG_ZONES[id]==='sea'?null:config.second,rank:DEBUG_RANKS[id],zone:DEBUG_ZONES[id],promotion:false,party:DEBUG_ZONES[id]==='sea'||config.party,foeArt:'normal',roll:e.boss&&config.roll==='foe-dodge'?'normal':config.roll};render()};
}
$('debug-enemy-count').textContent=cards.size+'種';
function dl(target,rows){const items=rows.map(([label,value])=>{const row=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=label;dd.textContent=String(value);row.append(dt,dd);return row;});target.replaceChildren(...items);}
const percent=x=>(x*100).toFixed(1)+'%';
function render(){
 for(const [id,button] of cards)button.setAttribute('aria-pressed',String(id===config.enemy));
 rank.value=config.rank;promotion.checked=config.promotion;
 second.replaceChildren(...[[null,'なし（単体）'],...Object.entries(ENEMIES).filter(([id,e])=>!e.boss&&DEBUG_ZONES[id]!=='sea').map(([id,e])=>[id,e.name])].map(([id,label])=>{const opt=document.createElement('option');opt.value=id??'';opt.textContent=label;return opt;}));
 second.value=config.second??'';second.disabled=Boolean(ENEMIES[config.enemy].boss)||config.zone==='sea';party.checked=config.party;party.disabled=config.zone==='sea';promotion.disabled=config.rank===99;
 roll.querySelector('[value=foe-dodge]').disabled=Boolean(ENEMIES[config.enemy].boss);
 roll.value=config.roll;
 foeArt.replaceChildren(...debugArtOptions(config.enemy).map(id=>{const opt=document.createElement('option');opt.value=id;opt.textContent=DEBUG_ARTS[id];return opt;}));foeArt.value=config.foeArt;
 const {enemy,hero,heart,displayHeight,heartGain,moneyGain,heroDodge,foeDodge}=debugBattleStats(config);
 setRubyText($('debug-selection-name'),enemy.name+' / '+DEBUG_AREAS[config.zone]);
 dl($('debug-enemy-stats'),[[PARAMETER_NAMES.hp,enemy.hp],[PARAMETER_NAMES.atk,enemy.atk],[PARAMETER_NAMES.def,enemy.def],[PARAMETER_NAMES.speed,enemy.speed],[PARAMETER_NAMES.mp,enemy.mp],[PARAMETER_NAMES.spellPower,enemy.spellPower],['行動',enemy.actions.map(([a])=>a.name).join('／')||'通常攻撃'],['獲得する心',heartGain],['両',moneyGain],['回避率',percent(foeDodge)],['表示高',displayHeight===null?'3D固有':displayHeight.toFixed(2)]]);
 dl($('debug-hero-stats'),[[PARAMETER_NAMES.level,hero.level],[PARAMETER_NAMES.hp,hero.hp],[PARAMETER_NAMES.mp,hero.mp],[PARAMETER_NAMES.atk,hero.atk],[PARAMETER_NAMES.def,hero.def],[PARAMETER_NAMES.speed,hero.speed],[PARAMETER_NAMES.spellPower,hero.spellPower],['回避率',percent(heroDodge)],['モデル高','1.58']]);
 $('debug-rate').textContent=PARAMETER_NAMES.heart+' '+heart+'　'+PARAMETER_NAMES.next+' '+(hero.next??'上限')+(enemy.shell?'　甲羅に引っ込むターンあり':'');
 $('debug-start').href=debugGameURL(config,document.documentElement.dataset.releaseMode==='qa'?'qa.html':'index.html');
}
rank.onchange=()=>{if(rank.value.trim()===''){render();return;}config={...config,rank:Math.max(1,Math.min(99,Math.trunc(Number(rank.value))||1))};if(config.rank===99)config.promotion=false;render()};
promotion.onchange=()=>{config={...config,promotion:promotion.checked&&config.rank<99};render()};
foeArt.onchange=()=>{config={...config,foeArt:foeArt.value};render()};
roll.onchange=()=>{config={...config,roll:roll.value};render()};
second.onchange=()=>{config={...config,second:second.value||null};render()};
party.onchange=()=>{config={...config,party:party.checked};render()};
render();

