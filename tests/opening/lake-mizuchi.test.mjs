import assert from 'node:assert/strict';
import test from 'node:test';
import {lakeClueBeat,LAKE_CLUE} from '../../game/lake-clues.mjs';
import {loadRecord,loadSuspend,writeRecord,writeSuspend,SUSPEND_KEY} from '../../game/suspend.mjs';
import {LAKE_INN,innCheckpoint} from '../../game/inn-checkpoint.mjs';
import {PIER_LOOK} from '../../game/lakeside.mjs';

test('talk first: the fisher explains the low lake, then the wheel connects the two clues',()=>{
 const heard=lakeClueBeat('hamlet',0);
 assert.equal(heard.who,'湖畔の漁師');
 assert.match(heard.lines.join(''),/舟.*浅|浅.*舟/);
 assert.match(heard.lines.join(''),/蛟（みずち）/);
 assert.match(heard.lines.join(''),/人と鬼/);
 const seen=lakeClueBeat('upstream',heard.next);
 assert.match(seen.lines.join(''),/葉が.*のぼって/);
 assert.match(seen.lines.join(''),/水が湖に届/);
 assert.equal(seen.next,LAKE_CLUE.heard|LAKE_CLUE.mill);
});
test('wheel first and optional stone: the fisher connects the clues and will repeat the direction',()=>{
 const seen=lakeClueBeat('upstream',0);
 assert.doesNotMatch(seen.lines.join(''),/蛟/);
 const heard=lakeClueBeat('hamlet',seen.next,{stoneSeen:true});
 assert.match(heard.lines.join(''),/二枚/);
 assert.match(heard.lines.join(''),/水が湖に届/);
 const again=lakeClueBeat('hamlet',heard.next);
 assert.match(again.lines.join(''),/沢の上手/);
 assert.equal(again.next,heard.next);
 assert.match(lakeClueBeat('hamlet',again.next,{shared:true}).lines[0],/粥/);
});
test('old saves survive, both save types keep the clues, suspended dock position resumes',()=>{
 const data=new Map(),disk={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 const base={zone:'lake',x:PIER_LOOK.x,z:PIER_LOOK.z,face:[0,-1],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:false};
 data.set(SUSPEND_KEY,JSON.stringify({version:1,...base}));
 assert.deepEqual(loadSuspend(disk),base);
 const story={...base,lakeClues:LAKE_CLUE.heard|LAKE_CLUE.mill};
 assert.ok(writeSuspend(disk,story));
 assert.deepEqual(loadSuspend(disk),story);
 const {x,z}=innCheckpoint(LAKE_INN);
 const inn={...story,x,z,interior:{id:'inn',x:25,z:40,heading:1}};
 assert.ok(writeRecord(disk,inn));
 assert.deepEqual(loadRecord(disk),inn);
 assert.equal(writeSuspend(disk,{...story,lakeClues:4}),false);
});
