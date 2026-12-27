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

const pronunciation=s=>rubySegments(s).map(([word,reading])=>reading||word).join('');
test('earth chapter uses つち for soil and retains ど for real compounds',async()=>{
 const {earthPages,EARTH_BOND_PAGES,EARTH_TRAVELLER_PAGES}=await import('../../game/earth-journey.mjs');
 const pages=[...EARTH_BOND_PAGES,...EARTH_TRAVELLER_PAGES];
 for(const id of ['potter','earth-traveller','clay-worker','potter-child','clay-worksite','clay-site','earth-guardian'])
  for(const resolved of [false,true])for(const bell of [false,true])pages.push(...earthPages(id,resolved,false,bell));
 for(const page of pages)for(const source of page)if(typeof source==='string'&&source.includes('土')){
  for(const [word,reading] of rubySegments(source)){
   if(word==='土')assert.equal(reading,'つち',source);
  }
 }
 assert.equal(pronunciation('土'), 'つち');
 assert.equal(pronunciation('土を守る'), 'つちをまもる');
 assert.equal(pronunciation('土鈴の番人'), 'どりんのばんにん');
 assert.equal(pronunciation('粘土の洞窟'), 'ねんどのどうくつ');
 assert.equal(pronunciation('土間'), 'どま');
 assert.equal(pronunciation('土地'), 'とち');
 assert.equal(pronunciation('土掘りの里人'), 'つちほりのさとびと');
});

test('common context-sensitive compounds read naturally instead of isolated on-readings',()=>{
 for(const [s,expected] of [
  ['二人','ふたり'],['二人連れ','ふたりづれ'],['小魚','こざかな'],['一本','いっぽん'],['一泊','いっぱく'],
  ['峠道','とうげみち'],['淵の主','ふちのぬし'],['旅の方','たびのかた'],['上手へ流れる','かみてへながれる'],
  ['上手にできた','じょうずにできた'],['石の陰','いしのかげ'],['手を入れる','てをいれる'],
  ['籠手','こて'],['小上がり','こあがり'],['前腕','ぜんわん'],['下唇','したくちびる'],
  ['笠の縁','かさのふち'],['何の印','なんのしるし'],['式神','しきがみ'],['旅装束','たびしょうぞく'],['一太刀','ひとたち'],['来られた','こられた'],['一間','ひとま']
 ])assert.equal(pronunciation(s),expected,s);
});

test('shared battle and equipment texts are in the actual production ruby dictionary',async()=>{
 const {GEAR_GOODS,EQUIPMENT_SLOTS}=await import('../../game/equipment.mjs');
 for(const s of ['土鈴の番人は改心した。','会心の一撃！ ダメージ 32。',...GEAR_GOODS.flatMap(item=>[item.name,item.description,item.name+'を購入しました。装備タブで着けられます。']),...EQUIPMENT_SLOTS.flatMap(s=>[s.label,s.original])]){
  assert.equal(plainText(rubySegments(s)),s);
  assert(!rubySegments(s).some(([word,reading])=>/\p{Script=Han}/u.test(word)&&!reading),s);
 }
 assert.equal(pronunciation('柿渋の籠手'),'かきしぶのこて');
 assert.equal(pronunciation('土鈴の番人は改心した。'),'どりんのばんにんはかいしんした。');
});

test('all clay bell readings use the approved どりん throughout the game',async()=>{
 const {PHRASES,WORDS}=await import('../../game/furigana-data.mjs');
 assert.equal(WORDS['土鈴'],'どりん');
 for(const [source,parts] of Object.entries(PHRASES)){
  if(!source.includes('土鈴'))continue;
  assert(parts.some(([word,reading])=>word==='土鈴'&&reading==='どりん'),source);
  assert(!parts.some(([word,reading])=>word==='土鈴'&&reading!=='どりん'),source);
 }
 for(const [source,expected] of [['土鈴','どりん'],['土鈴の里','どりんのさと'],['土鈴の宿','どりんのやど'],['土鈴の茶店','どりんのちゃみせ'],['土鈴の番人','どりんのばんにん']])assert.equal(pronunciation(source),expected);
});

test('all Sawane inspection names and descriptions are annotated without replacing their original text',async()=>{
 const {makeSawanePlan}=await import('../../game/sawane-house-layout.mjs');
 const plan=makeSawanePlan();
 for(const source of [plan.title,...plan.targets.flatMap(t=>[t[0],t[3]]).filter(s=>typeof s==='string')]){
  const parts=rubySegments(source);
  assert.equal(plainText(parts),source);
  assert(!parts.some(([word,reading])=>/[\p{Script=Han}々〆]/u.test(word)&&!reading),source);
 }
 for(const [source,expected] of [
  ['水甕','みずがめ'],['薪','たきぎ'],['野菜籠','やさいかご'],['座卓','ざたく'],['布団','ふとん'],['納戸','なんど'],
  ['鍋を掛けるかまど。薪で炊事をしていたようだ。','なべをかけるかまど。たきぎですいじをしていたようだ。'],
  ['沢から汲んだ水を蓄えている。','さわからくんだみずをたくわえている。'],
  ['二人分の布団。よく日に干したようだ。','ふたりぶんのふとん。よくひにほしたようだ。'],
  ['水汲み桶','みずくみおけ'],
  ['沢から水を汲むための木の桶。底が少しすり減っている。','さわからみずをくむためのきのおけ。そこがすこしすりへっている。'],
  ['畑で採れた大根や茄子、芋が入っている。','はたけでとれただいこんやなす、いもがはいっている。'],
  ['薪と、畑で使う鍬や箒が整えてある。','たきぎと、はたけでつかうくわやほうきがととのえてある。'],
  ['湯呑みが二つ。茶を淹れて一息つく場所のようだ。','ゆのみがふたつ。ちゃをいれてひといきつくばしょのようだ。'],
  ['衣類や裁縫道具を大切にしまっている。','いるいやさいほうどうぐをたいせつにしまっている。']
 ])assert.equal(pronunciation(source),expected,source);
});

test('live interior and the main settings use the same shared ruby module, while standalone rooms initialize it',async()=>{
 const {readFileSync}=await import('node:fs');
 const source=relative=>readFileSync(new URL(relative,import.meta.url),'utf8');
 const [,appImport]=source('../../game/app.mjs').match(/from '\.\/furigana\.mjs\?v=([^']+)'/);
 const [,hostImport]=source('../../game/lake-rooms.mjs').match(/from '\.\/furigana\.mjs\?v=([^']+)'/);
 assert.equal(hostImport,appImport,'separate ESM versions would split the settings and iframe observer');
 const inner=source('../../prototypes/current/dist/lake-interior-3d/main.mjs');
 assert.match(inner,/if\(!live\)installFurigana\(document\)/);
 for(const id of ['speech-speaker','speech-line','speech-hint'])assert.match(inner,new RegExp("setRubyText\\(\\$\\('#"+id+"'\\)"));
});
