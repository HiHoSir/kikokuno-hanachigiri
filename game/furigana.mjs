import {WIND_PARTY_RUBY} from './wind-party-ruby.mjs?v=tenguBond1';
import {SHOP_RUBY} from './shop-ruby.mjs?v=tsukumo1';
import {WIND_TEXT_RUBY} from './wind-field-text.mjs?v=forestFlowFire1';
import {PARAMETER_RUBY} from './parameter-labels.mjs?v=parameterLabels2';
// Native ruby is shared by every text surface, including the live room iframe.
// Readings are generated offline, with a small project-specific lexicon.
import {PHRASES,WORDS} from './furigana-data.mjs?v=forestFlowFire1';
import {ENCOUNTER_RUBY} from './encounter-ruby.mjs?v=enemyRegions1';
const FOREST_RUBY=Object.freeze({
 '御神木':[['御神木','ごしんぼく']], '植林':[['植林','しょくりん']], '間伐':[['間伐','かんばつ']],
 '神域':[['神域','しんいき']], '木琴':[['木琴','もっきん']], '根や枝':[['根','ね'],['や',''],['枝','えだ']],
 '黒い靄':[['黒','くろ'],['い',''],['靄','もや']], '手を出さない':[['手','て'],['を',''],['出','だ'],['さない','']],
 '森を育む':[['森','もり'],['を',''],['育','はぐく'],['む','']], '必要な分':[['必要','ひつよう'],['な',''],['分','ぶん']],
 '密になりすぎた':[['密','みつ'],['になりすぎた','']], '巻き上げ':[['巻','ま'],['き',''],['上','あ'],['げ','']],
 '守る':[['守','まも'],['る','']], '再び':[['再','ふたた'],['び','']], '持ってお行き':[['持','も'],['ってお',''],['行','ゆ'],['き','']],
 '響きに':[['響','ひび'],['きに','']], '手に入れた':[['手','て'],['に',''],['入','い'],['れた','']],
 '森の外':[['森','もり'],['の',''],['外','そと']], '消えた':[['消','き'],['えた','']], '流れて':[['流','なが'],['れて','']],
 '結ばれた':[['結','むす'],['ばれた','']], '約束を宿した':[['約束','やくそく'],['を',''],['宿','やど'],['した','']],
 '森を守る':[['森','もり'],['を',''],['守','まも'],['る','']]
});
const HAN=/[\p{Script=Han}々〆]/u;
const trie={children:new Map()};
function insert(text,segments){
 let node=trie;
 for(const ch of text){
  if(!node.children.has(ch))node.children.set(ch,{children:new Map()});
  node=node.children.get(ch);
 }
 node.segments=segments;
}
for(const [word,reading] of Object.entries(WORDS))insert(word,[[word,reading]]);
for(const [phrase,segments] of Object.entries(PHRASES))insert(phrase,segments);
for(const [phrase,segments] of Object.entries(ENCOUNTER_RUBY))insert(phrase,segments);
for(const [phrase,segments] of Object.entries(PARAMETER_RUBY))insert(phrase,segments);
for(const [phrase,segments] of Object.entries(WIND_TEXT_RUBY))insert(phrase,segments);
for(const [phrase,segments] of Object.entries(SHOP_RUBY))insert(phrase,segments);
for(const [phrase,segments] of Object.entries(WIND_PARTY_RUBY))insert(phrase,segments);
for(const [phrase,segments] of Object.entries(FOREST_RUBY))insert(phrase,segments);
export function rubySegments(value){
 const text=String(value??'');
 if(!HAN.test(text))return [[text,'']];
 const exact=FOREST_RUBY[text]??WIND_PARTY_RUBY[text]??SHOP_RUBY[text]??WIND_TEXT_RUBY[text]??PARAMETER_RUBY[text]??ENCOUNTER_RUBY[text]??PHRASES[text];
 if(exact)return exact.map(x=>x.slice());
 const out=[],chars=Array.from(text);
 let pending='';
 const flush=()=>{if(pending){out.push([pending,'']);pending='';}};
 // Longest known phrase first: template fragments with numeric values retain
 // their context. Individual words are only a fallback, not character guesses.
 for(let i=0;i<chars.length;){
  let node=trie,best=null,end=i;
  for(let j=i;j<chars.length;j++){
   node=node.children.get(chars[j]);if(!node)break;
   if(node.segments){best=node.segments;end=j+1;}
  }
  if(best){flush();out.push(...best.map(x=>x.slice()));i=end;}
  else pending+=chars[i++];
 }
 flush();return out;
}
export const plainText=parts=>parts.map(x=>x[0]).join('');
// Native confirmation dialogs cannot render HTML: add kana in parentheses.
export const furiganaPrompt=(value,on=true)=>on?rubySegments(value).map(([s,r])=>r?s+'（'+r+'）':s).join(''):value;
const PREF='hanachigiri:furigana';
export function readFuriganaPreference(storage){try{return storage?.getItem(PREF)!=='off';}catch{return true;}}
export function writeFuriganaPreference(storage,on){try{storage?.setItem(PREF,on?'on':'off');}catch{/* Browsers may restrict storage. */}}
const docs=new Map(),memo=new WeakMap();
const skip='ruby,rt,rp,script,style,textarea,input,canvas,svg,[data-no-furigana]';
let enabled=true;
function safeStorage(doc){try{return doc.defaultView?.localStorage;}catch{return null;}}
function makeFragment(doc,text){
 const fragment=doc.createDocumentFragment();
 for(const [word,reading] of rubySegments(text)){
  if(!reading){fragment.append(doc.createTextNode(word));continue;}
  const ruby=doc.createElement('ruby'),rt=doc.createElement('rt');
  rt.textContent=reading;rt.setAttribute('aria-hidden','true');ruby.append(doc.createTextNode(word),rt);fragment.append(ruby);
 }
 return fragment;
}
export function setRubyText(element,value){
 const text=String(value??'');if(memo.get(element)===text)return;
 memo.set(element,text);
 if(!HAN.test(text)){element.textContent=text;return;}
 element.replaceChildren(makeFragment(element.ownerDocument,text));
}
function decorate(node){
 if(node.nodeType!==3||!HAN.test(node.nodeValue??'')||node.parentElement?.closest(skip))return;
 if(!node.parentNode)return;
 const text=node.nodeValue,parts=rubySegments(text);
 if(!parts.some(x=>x[1]))return;
 node.replaceWith(makeFragment(node.ownerDocument,text));
}
function scan(node){
 if(!node)return;
 if(node.nodeType===3){decorate(node);return;}
 if(node.nodeType!==1&&node.nodeType!==9&&node.nodeType!==11)return;
 if(node.nodeType===1&&node.closest(skip))return;
 const walker=node.ownerDocument.createTreeWalker(node,4),texts=[];let next;
 while((next=walker.nextNode()))if(HAN.test(next.nodeValue??'')&&!next.parentElement?.closest(skip))texts.push(next);
 for(const text of texts)decorate(text);
}
const css=`
ruby{ruby-position:over;ruby-align:center;white-space:nowrap}
ruby rt{font-size:max(8px,.53em);line-height:1.05;font-weight:500;letter-spacing:0;text-align:center;white-space:nowrap;-webkit-text-stroke:0;text-shadow:none;color:inherit}
html[data-furigana=off] ruby{display:inline}
html[data-furigana=off] ruby rt{display:none!important}
html[data-furigana=on] :is(#story p,#skirmish-line,#opening-line,.menu-page p,.lake-room__bar){line-height:1.85}
html[data-furigana=on] #story{max-height:calc(100dvh - 190px);overflow-y:auto}
html[data-furigana=on] .title-lockup h1{line-height:1.46}
html[data-furigana=on] .entry-words rt{font-size:.23em;color:#fff1cc}
html[data-furigana=on] #route-label{max-width:90vw;white-space:normal;text-align:center}
html[data-furigana=on] #dusk-skirmish{max-height:calc(100dvh - 24px);overflow-y:auto}
html[data-furigana=on] :is(.menu-vital,.menu-person,.menu-wallet) small{font-size:11px;line-height:1.55}
html[data-furigana=on] :is(#speech,#speech p,#speech b,#room-service p,#room-service [data-gear-goods] small){line-height:1.85}
`;
export function furiganaEnabled(){return enabled;}
export function setFuriganaEnabled(on,storage){
 enabled=Boolean(on);writeFuriganaPreference(storage,enabled);
 for(const doc of docs.keys())doc.documentElement.dataset.furigana=enabled?'on':'off';
}
export function installFurigana(doc){
 if(!doc?.body||!doc.defaultView)return ()=>{};
 if(docs.has(doc))return docs.get(doc);
 if(!docs.size)enabled=readFuriganaPreference(safeStorage(doc));
 doc.documentElement.dataset.furigana=enabled?'on':'off';
 const style=doc.createElement('style');style.id='furigana-css';style.textContent=css;doc.head.append(style);
 scan(doc.body);
 const observer=new doc.defaultView.MutationObserver(records=>{
  // New/changed text only; no per-frame body rescans.
  for(const record of records){
   if(record.type==='characterData')decorate(record.target);
   else for(const node of record.addedNodes)scan(node);
  }
 });
 observer.observe(doc.body,{childList:true,subtree:true,characterData:true});
 const dispose=()=>{observer.disconnect();docs.delete(doc);style.remove();};
 docs.set(doc,dispose);return dispose;
}

