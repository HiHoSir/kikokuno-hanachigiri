import test from 'node:test';
import assert from 'node:assert/strict';
import {WIND_FLAGS,windChapterStage,advanceWindChapter,validWindFlags,windCluePages,windRecruitPages} from '../../game/wind-chapter-story.mjs';
const ready={earthResolved:true,lakeCrossed:true,mizuchiResolved:true};
test('clue first, shrine recruitment, guard opens, bridge battle last',()=>{
 let progress={...ready,windFlags:0};
 assert.equal(windChapterStage(progress),'hear-clue');
 assert.equal(advanceWindChapter(progress,'recruit').flags,0);
 let r=advanceWindChapter(progress,'hear-clue');assert.equal(r.flags,WIND_FLAGS.clue);progress.windFlags=r.flags;
 assert.equal(advanceWindChapter(progress,'permit').flags,WIND_FLAGS.clue);
 assert.equal(windChapterStage(progress),'visit-shrine');
 r=advanceWindChapter(progress,'recruit');assert.ok(r.joined);progress.windFlags=r.flags;
 assert.equal(windChapterStage(progress),'return-to-guard');
 r=advanceWindChapter(progress,'permit');progress.windFlags=r.flags;
 assert.equal(windChapterStage(progress),'bridge-battle');
 r=advanceWindChapter(progress,'win');progress.windFlags=r.flags;
 assert.equal(windChapterStage(progress),'restore-bond');
 assert.equal(advanceWindChapter(progress,'bond').flags,31);
 assert.equal(advanceWindChapter(progress,'win').flags,15);
});
test('old saves and impossible progress do not bypass prerequisite',()=>{
 assert.equal(windChapterStage({}), 'unavailable');
 assert.ok(validWindFlags(0,{}));assert.ok(!validWindFlags(WIND_FLAGS.joined,ready));assert.ok(!validWindFlags(3,{}));
 assert.ok(!validWindFlags(7,{...ready,earthResolved:false}));assert.ok(validWindFlags(15,ready));
 assert.equal(advanceWindChapter({},'hear-clue').flags,0);
});
test('only Hizuki recalls Shirotae; existing first reunion not skipped',()=>{
 assert.ok(windCluePages.flat(1).join(' ').includes('装束'));
 assert.ok(windCluePages.filter(([who])=>who!=='緋月').every(([,line])=>!line.includes('白妙')));
 const pages=windRecruitPages({...ready,shirotaeFlags:0});
 assert.equal(pages[0][0],'白妙');assert.ok(pages.some(([,line])=>line.includes('風の巫女')));
 assert.ok(windRecruitPages({...ready,shirotaeFlags:1}).length<pages.length);
});
