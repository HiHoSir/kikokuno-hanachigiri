import {begin,round,intent,MAX,available} from './battle.mjs?v=battle1';
import {createScene} from './arena.mjs?v=battle1&v=c2field';
import {hizukiAtlas} from '../webgl/hizuki.mjs?v=c2field';
const $=id=>document.getElementById(id), motion=matchMedia('(prefers-reduced-motion: reduce)');
const message=text=>{$('log').textContent=text;};
const hero=new Image(),enemy=new Image();
hero.src=hizukiAtlas;enemy.src='./guardian.svg?v=battle1';
let s=begin(),scene=null,busy=false,spells=false,revision=0;
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function numbers(state){
 for(const k of ['hp','sp','foe']){
  $(k==='foe'?'foe-hp':k).value=state[k];
  $(k==='foe'?'foe-total':k+'-text').textContent=state[k]+' / '+MAX[k];
 }
 scene?.update(state);
}
function menu(show,focus=false){
 spells=show;$('main-actions').hidden=show;$('spell-actions').hidden=!show;
 $('magic').setAttribute('aria-expanded',String(show));
 if(focus){
  const item=(show?['bloom','mend','back']:['attack','magic','guard']).map($).find(el=>!el.disabled);
  item?.focus({preventScroll:true});
 }
}
const jp=['零','一','二','三','四','五','六','七','八','九','十'];
function refresh(){
 const ai=intent(s);
 $('turn').textContent=(jp[s.turn]??s.turn)+'巡目';
 $('arena').parentElement.dataset.danger=String(!s.result&&ai.fx==='slam');
 $('intent').textContent=s.result?'戦闘終了':s.exposed?'反撃の好機':ai.name;
 $('hint').textContent=s.result?'':s.exposed?'次に与えるダメージが増える':ai.hint;
 const locked=busy||Boolean(s.result);
 for(const btn of document.querySelectorAll('[data-action]')){
  btn.disabled=locked||!available(s,btn.dataset.action);
 }
 $('magic').disabled=locked;$('back').disabled=locked;
 numbers(s);
}
function reset(focus=false){
 revision++;s=begin();busy=false;scene?.reset();menu(false);
 $('result').hidden=true;
 message('守り手が立ちはだかった。緋月はどうする？');refresh();
 if(focus)$('attack').focus({preventScroll:true});
}
async function play(action){
 if(busy||!scene)return;
 const r=round(s,action);if(!r)return;
 const actionRevision=++revision;busy=true;menu(false);refresh();
 const ms=motion.matches?345:630;
 for(const e of r.events){
  if(revision!==actionRevision)return;
  message(e.text);
  scene.play(e,ms);
  await pause(ms*.36);
  if(revision!==actionRevision)return;
  numbers(e.state);
  await pause(ms*.64);
 }
 if(revision!==actionRevision)return;
 s=r.state;busy=false;refresh();
 if(s.result){
  const win=s.result==='win';
  message(win?'岩根の守り手を退けた。':'緋月は力尽きた。');
  $('result-kicker').textContent=win?'戦闘終了':'敗北';
  $('result-title').textContent=win?'岩根の守り手を退けた':'緋月は力尽きた';
  $('result').hidden=false;
  $('retry').focus({preventScroll:true});
 }
}
for(const el of document.querySelectorAll('[data-action]'))el.addEventListener('click',()=>play(el.dataset.action));
$('magic').onclick=()=>menu(true,true);$('back').onclick=()=>menu(false,true);
$('reset').onclick=()=>reset(true);$('retry').onclick=()=>reset(true);
addEventListener('keydown',e=>{
 if(!scene||busy||s.result||e.repeat||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.key==='Escape'&&spells){e.preventDefault();menu(false,true);}
 if(/^[123]$/.test(e.key)){
  const button=$( (spells?['bloom','mend','back']:['attack','magic','guard'])[Number(e.key)-1] );
  if(!button.disabled){e.preventDefault();button.click();}
 }
});
busy=true;refresh();
try{
 await Promise.all([hero.decode(),enemy.decode()]);
 scene=createScene($('arena'),hero,enemy,motion);
 reset();
}catch(error){
 console.error(error);message('戦闘画面を読み込めませんでした。ページを開き直してください。');
}
