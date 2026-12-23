// Offline generation. Dependencies: acorn@8 and kuromoji@0.1.2.
// No morphological dictionary is shipped to the game.
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
const require=createRequire(process.env.FURIGANA_TOOLING?path.join(process.env.FURIGANA_TOOLING,'package.json'):import.meta.url);
const acorn=require('acorn'),kuromoji=require('kuromoji');
const dict=path.join(path.dirname(require.resolve('kuromoji/package.json')),'dict');
const tokenizer=await new Promise((ok,fail)=>kuromoji.builder({dicPath:dict}).build((e,t)=>e?fail(e):ok(t)));
const base=path.resolve(new URL('..',import.meta.url).pathname),han=/[\p{Script=Han}々〆]/u;
const hira=s=>s.replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
const custom=JSON.parse(fs.readFileSync(path.join(base,'tools/furigana-readings.json'),'utf8'));
// Protect established names and context-sensitive phrases before tokenization.
// Single-character defaults belong in words, never substring matching.
const protectedReadings={...custom.compounds,...custom.names};
const names=Object.keys(protectedReadings).sort((a,b)=>b.length-a.length);
const nameRegex=new RegExp(names.map(s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'g');
const phrases=new Set([...Object.keys(protectedReadings),...Object.keys(custom.words),...custom.examples]);
// Include the active shared battle/shop modules actually imported by the
// main game. Unrelated prototypes and old archived material are excluded.
const sources=[
 ...['game','prototypes/current/dist/lake-interior-3d'].flatMap(folder=>
  fs.readdirSync(path.join(base,folder)).filter(entry=>/\.(mjs|html)$/.test(entry)&&!entry.startsWith('furigana')).map(entry=>path.join(folder,entry))),
 'prototypes/combat-lab/dist/state.mjs',
 'prototypes/combat-lab/dist/new-motions.mjs',
 'prototypes/current/dist/gear-study/shop.mjs',
 'prototypes/current/dist/equipment-menu-study/equipment.mjs'
];
for(const entry of sources){
 const file=fs.readFileSync(path.join(base,entry),'utf8');
 if(entry.endsWith('.mjs')){
  try{for(const token of acorn.tokenizer(file,{ecmaVersion:'latest',sourceType:'module'})){
   if(['string','template'].includes(token.type.label)&&typeof token.value==='string'&&han.test(token.value))phrases.add(token.value);
  }}catch(error){throw Error(entry+': '+error.message);}
 }else{
  for(const m of file.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi,'').matchAll(/>([^<>]+)</g)){
   if(han.test(m[1]))phrases.add(m[1].trim());
  }
 }
}
const unknown=new Map(),words=new Map();
const escapeReg=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function spansFor(s,reading){
 // Match kana anchors among runs. All-Han compounds have one ruby unit.
 const groups=s.match(/[\p{Script=Han}々〆]+|[^\p{Script=Han}々〆]+/gu)||[];
 if(!han.test(s))return [[s,'']];
 if(!reading||reading==='*')return null;
 const r=hira(reading);
 if(groups.length===1)return [[s,r]];
 // Allocate kana literally, leaving the actual reading of each Han run.
 const search=(i,p,out)=>{
  if(i===groups.length)return p===r.length?out:null;
  const g=groups[i];
  if(!han.test(g)){const k=hira(g);return r.startsWith(k,p)?search(i+1,p+k.length,[...out,[g,'']]):null;}
  for(let j=p+1;j<=r.length;j++){const got=search(i+1,j,[...out,[g,r.slice(p,j)]]);if(got)return got;}
  return null;
 };
 return search(0,0,[])??[[s,r]];
}
function annotate(s){
 const out=[];
 function push(surface,reading){
  if(!han.test(surface)){out.push([surface,'']);return;}
  const split=spansFor(surface,reading);
  if(!split){unknown.set(surface,(unknown.get(surface)||new Set()).add(s));out.push([surface,'']);return;}
  out.push(...split);
  for(const [part,r] of split)if(r){
   if(!words.has(part))words.set(part,new Map());
   const m=words.get(part);m.set(r,(m.get(r)||0)+1);
  }
 }
 function tokenize(part){
  for(const t of tokenizer.tokenize(part)){
   const surface=t.surface_form,reading=custom.words[surface]??t.reading;
   push(surface,reading);
  }
 }
 let at=0;
 for(const m of s.matchAll(nameRegex)){
  if(m.index>at)tokenize(s.slice(at,m.index));
  push(m[0],protectedReadings[m[0]]);
  at=m.index+m[0].length;
 }
 if(at<s.length)tokenize(s.slice(at));
 return out;
}
const exact={};for(const s of [...phrases].sort()){
 // Skip CSS/markup and excessively long shader strings.
 if(!s.trim()||s.length>700||/<[a-z][^>]*>|\{[^}]*:[^}]*\}/i.test(s))continue;
 const tokens=annotate(s);
 if(tokens.map(t=>t[0]).join('')!==s)throw Error('Tokenization lost characters: '+s);
 if(tokens.some(t=>t[1]))exact[s]=tokens;
}
if(unknown.size){console.error('Unknown readings',JSON.stringify([...unknown].map(([token,src])=>[token,[...src].slice(0,2)]),null,2));throw Error('Register unresolved readings in tools/furigana-readings.json');}
const fallback={};for(const [s,reads] of [...words.entries()].sort((a,b)=>a[0].localeCompare(b[0])))fallback[s]=custom.words[s]??[...reads].sort((a,b)=>b[1]-a[1])[0][0];
fs.writeFileSync(path.join(base,'game/furigana-data.mjs'),'// Generated with tools/build-furigana.mjs. Do not hand-edit.\nexport const PHRASES='+JSON.stringify(exact)+';\nexport const WORDS='+JSON.stringify(fallback)+';\n');
console.log('Phrases',Object.keys(exact).length,'words',Object.keys(fallback).length,'unknown',unknown.size);
