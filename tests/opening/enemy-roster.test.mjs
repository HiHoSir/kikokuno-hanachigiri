import test from 'node:test';
import assert from 'node:assert/strict';
import {ENEMIES,SAVED_ENCOUNTER_IDS} from '../../game/opening-encounters.mjs';
import {enemySpriteSpec} from '../../game/opening-encounter-actor.mjs';
import {battleReward} from '../../game/hero-growth.mjs';
import {travelProceeds} from '../../game/lake-economy.mjs';
import {battleCall} from '../../game/battle-window.mjs';
import {rubySegments,plainText} from '../../game/furigana.mjs';
import {existsSync} from 'node:fs';
const roster={kodama:['木霊','こだま',24,21,4,10,8,7],kawahime:['川姫','かわひめ',29,23,4,15,10,10],tanuki:['化け狸','ばけだぬき',34,26,5,16,12,13],nurikabe:['ぬりかべ','ぬりかべ',42,32,13,7,13,14],moguri:['土もぐり','つちもぐり',48,34,10,12,16,15],mirrorSpirit:['水鏡の精','みずかがみのせい',33,24,6,17,18,24],stonePrincess:['石花姫','せっかひめ',59,38,12,15,28,32]};
const pronunciation=s=>rubySegments(s).map(([a,b])=>b||a).join('');
test('approved 7 foes use their own names, stats and rewards',()=>{
 for(const [id,[name,kana,hp,atk,def,speed,heart,money]] of Object.entries(roster)){
  const e=ENEMIES[id];assert.ok(e,id);assert.deepEqual([e.name,e.hp,e.atk,e.def,e.speed],[name,hp,atk,def,speed]);assert.equal(Boolean(e.boss),false);
  assert.equal(pronunciation(name),kana);
  assert.equal(battleReward(0,id,'win').gain,heart);assert.equal(travelProceeds(0,id,'win').gain,money);
  for(const outcome of ['flee','lose']){assert.equal(battleReward(0,id,outcome).gain,0);assert.equal(travelProceeds(0,id,outcome).gain,0);}
 }
});
test('new 2D sprites have a sensible grounded size and approved tanuki is reused intact',()=>{
 for(const id of Object.keys(roster)){
  const s=enemySpriteSpec(id);assert.ok(s,id);assert.ok(s.height>.45&&s.height<(['kawahime','stonePrincess'].includes(id)?3.16:2.0));assert.equal(s.anchor[0],.5);assert.ok(s.anchor[1]>.94);assert.ok(s.shadow.every(x=>x>.15));
  if(id==='tanuki')assert.ok(existsSync(new URL('../../game/'+s.asset,import.meta.url)));else assert.equal(s.file,id+'.webp');
 }
});
test('new enemy attack and intro text use complete furigana, preserving every letter',()=>{
 for(const id of Object.keys(roster)){
  const e=ENEMIES[id]; const calls=[battleCall({acted:false,mode:'enemy',setup:{enemy:e}},0).text,battleCall({acted:false,mode:'enemy',setup:{enemy:e}},1000).text];
  assert.ok(calls[1].includes(e.attackName));
  for(const text of [e.approach,e.hit,...calls,e.name+'は改心した。']){
    const parts=rubySegments(text);assert.equal(plainText(parts),text);assert.ok(!parts.some(([word,reading])=>/[\p{Script=Han}々〆]/u.test(word)&&!reading),text);
  }
 }
 assert.ok(SAVED_ENCOUNTER_IDS.includes('rare-mirror-spirit'));assert.ok(SAVED_ENCOUNTER_IDS.includes('rare-stone-princess'));
});
