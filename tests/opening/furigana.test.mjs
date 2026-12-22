import test from 'node:test';
import assert from 'node:assert/strict';
import {rubySegments,plainText,furiganaPrompt,readFuriganaPreference,writeFuriganaPreference} from '../../game/furigana.mjs';
const readings=s=>rubySegments(s).filter(x=>x[1]).map(x=>x.join(':'));
test('approved names and Japanese reading keep the original letters',()=>{
 const s='緋月と白妙は天妖の社へ。蛟の淵から花霞野へ。';
 assert.equal(plainText(rubySegments(s)),s);
 for(const expected of ['緋月:ひづき','白妙:しろたえ','天妖:てんよう','社:やしろ','蛟:みずち','花霞野:はながすみの'])assert(readings(s).includes(expected),expected);
});
test('ruby covers familiar kanji, okurigana and dynamic status numbers',()=>{
 for(const s of ['緋月の体力を回復する。','道具を使う','所持金 26両　体力 42/48　技 8/15','二段になった。','中断から再開']){
  const parts=rubySegments(s);
  assert.equal(plainText(parts),s);
  assert(!parts.some(([word,reading])=>/[\p{Script=Han}々]/u.test(word)&&!reading),s);
 }
 assert(readings('道具を使う').includes('使:つか'));
 assert(readings('所持金 26両').includes('両:りょう'));
});
test('furigana is on by default, persists independently from game saves and handles unavailable storage',()=>{
 const disk=new Map(),storage={getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v)};
 assert.equal(readFuriganaPreference(storage),true);
 writeFuriganaPreference(storage,false);
 assert.equal(readFuriganaPreference(storage),false);
 writeFuriganaPreference(storage,true);
 assert.equal(readFuriganaPreference(storage),true);
 assert.equal(readFuriganaPreference({getItem(){throw Error('storage');}}),true);
});
test('compiled readings cover every written Han character in all current source phrases',async()=>{
 const {PHRASES}=await import('../../game/furigana-data.mjs');
 assert(Object.keys(PHRASES).length>400);
 for(const [source,parts] of Object.entries(PHRASES)){
  assert.equal(plainText(parts),source);
  assert(!parts.some(([s,r])=>/[\p{Script=Han}々〆]/u.test(s)&&!r),source);
 }
 assert(readings('沢の上手に深い淵があってな。').includes('上手:かみて'));
});

test('native confirmation stays readable, and off mode preserves the original',()=>{
 const s='前の記録を上書きしますか？';
 assert.equal(furiganaPrompt(s,false),s);
 assert(furiganaPrompt(s).includes('記録（きろく）'));
});
