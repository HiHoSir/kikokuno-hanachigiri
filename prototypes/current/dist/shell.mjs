import {bindPad} from './movement.mjs?v=8pad';
import {isHigh,displayHeight,onHeightChange,enableHeight} from './height.mjs';
window.terraceHigh=isHigh();
let fallback=false;
enableHeight(false);

const $=id=>document.getElementById(id);
const buttonIds=['camera','toon','compare','replay','reset'];
const old='./webgl/';
const status={bridge:'上段｜渡り廊下',stair:'石段｜上り下り',east:'右の高台',west:'左の高台',under:'下段｜渡り廊下の真下',lane:'下段｜石畳の路地'};
const show=flag=>{buttonIds.map($).forEach(el=>el.disabled=!flag);$('virtualPad').setAttribute('aria-disabled',String(!flag));};
show(false);
window.terraceGodotState=(place,mode,angled,toon,height)=>{
  displayHeight(height>2.25);
  enableHeight(true);
  window.godotState={place,mode,angled,toon};
  $('statusOverlay').hidden=true;
  show(true);
  $('tag').textContent=(isHigh()?'高い橋':'元の高さ')+'｜'+status[place];
  $('status').textContent=status[place];
  $('camera').setAttribute('aria-pressed',String(angled));
  $('camera').textContent='視点：'+(angled?'斜め30°':'正面40°');
  $('toon').setAttribute('aria-pressed',String(toon));
  $('toon').textContent='トゥーン：'+(toon?'入':'切');
};
const call=(...args)=>window.terraceGodotCommand?.(...args);
const releaseDrag=bindPad(document.getElementById('virtualPad'),(x,y)=>call('drag',x,y));
for(const id of buttonIds) $(id).addEventListener('click',()=>{releaseDrag();call(id);});
const keys={ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right'};
window.addEventListener('keydown',e=>{if(!keys[e.code]||!window.godotState)return;e.preventDefault();if(!e.repeat)call('press',e.code,keys[e.code]);});
window.addEventListener('keyup',e=>{if(!keys[e.code]||!window.godotState)return;e.preventDefault();call('release',e.code);});
window.addEventListener('blur',()=>call('clear'));
document.addEventListener('visibilitychange',()=>{if(document.hidden)call('clear')});
try{
 if(!window.Engine)throw Error('Godot loader unavailable');
 const missing=Engine.getMissingFeatures({threads:false});
 if(missing.length)throw Error(missing.join('; '));
 const browserFetch=window.fetch.bind(window);
 const cfgRes=await browserFetch('./config.json?v=c2');
 if(!cfgRes.ok)throw Error('Godot configuration unavailable');
 const cfg=await cfgRes.json();
 cfg.ensureCrossOriginIsolationHeaders=false;
 const wasm=new URL('./godot/index.wasm',location.href).href;
 window.fetch=async (input,opts)=>{
   const address=new URL(typeof input==='string'||input instanceof URL?input:input.url,location.href);
   if(address.href!==wasm){
    if(address.href===new URL('./godot/index.pck',location.href).href){
     address.searchParams.set('v','c2');
     return browserFetch(address.href,opts);
    }
    return browserFetch(input,opts);
   }
   const data=await browserFetch('./godot/index.wasm.payload',opts);
   if(!data.ok)throw Error('Godot download: '+data.status);
   const decoded=data.body.pipeThrough(new DecompressionStream('gzip'));
   return new Response(decoded,{headers:{'Content-Type':'application/wasm','Content-Length':String(cfg.fileSizes['index.wasm'])}});
 };
 const engine=new Engine(cfg);
 await engine.startGame({
  canvas:$('canvas'),
  onProgress:(done,total)=>{if(total&&!window.godotState)$('statusOverlay').textContent='Godot 4を読み込み中… '+Math.min(100,Math.floor(done/total*100))+'%';}
 });
}catch(e){
 console.warn('Godot preview unavailable:',e.message);
 fallback=true;
 enableHeight(true);
 show(false);
 $('tag').textContent='Godot互換案内';
 $('canvas').hidden=true;
 $('statusOverlay').hidden=true;
 const still=$('fallback');
 let selected='bridge';
 const shot=()=>{still.src='./preview/'+(isHigh()?'high-':'')+selected+'.jpg';};
 shot();
 still.hidden=true;
 still.alt='Godotで実際に描画した、橋を渡る緋月';
 $('status').textContent='このブラウザではGodotの操作版を起動できません。新しい緋月で歩ける「軒下の路地」をお試しください。';
 const history=document.createElement('details');
 const caption=document.createElement('summary');caption.textContent='旧スプライト時代の比較画像を見る';history.append(caption);
 still.before(history);history.append(still);history.addEventListener('toggle',()=>{still.hidden=!history.open;});
 const switches=document.createElement('div');
 switches.className='tools';
 switches.setAttribute('aria-label','Godotの静止画を切り替える');
 for(const [id,label] of [['bridge','橋の上'],['under','橋の下'],['toon','トゥーン'],['front','正面40°']]){
   const b=document.createElement('button');b.textContent=label;b.setAttribute('aria-pressed',String(id==='bridge'));
   b.onclick=()=>{selected=id;shot();still.alt='Godotで描画した段々村：'+label;$('tag').textContent='Godot静止画｜'+label;[...switches.querySelectorAll('button')].forEach(el=>el.setAttribute('aria-pressed',String(el===b)));};
   switches.append(b);
 }
 for(const id of buttonIds)$(id).hidden=true;
 document.querySelector('.control-deck').hidden=true;
 history.append(switches);
 const compatibility=document.createElement('a');compatibility.href='./corner/';compatibility.textContent='軒下の路地（新しい緋月・互換描画）';history.before(compatibility);
 const link=document.createElement('a');
 link.href=old+'?height='+(isHigh()?'high':'standard');link.dataset.modeLink=old;link.style.color='#f9e1a3';link.textContent='現行WebGL版を開く';switches.append(link);
 onHeightChange(value=>{displayHeight(value,{writeUrl:true});link.href=old+'?height='+(value?'high':'standard');shot();});
}
if(!fallback) onHeightChange(value=>{
 call('height',value);
 if(window.godotState)displayHeight(value,{writeUrl:true});
});
