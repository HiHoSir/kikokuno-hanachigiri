import test from 'node:test';import assert from 'node:assert/strict';
import {WIND_PARTY_RUBY} from '../../game/wind-party-ruby.mjs';
import {windCluePages,windRecruitPages} from '../../game/wind-chapter-story.mjs';
import {WIND_GUARD_PAGES,WIND_TENGU_BEFORE,WIND_TENGU_AFTER,WIND_TENGU_CHILDREN,WIND_TENGU_CRANE,WIND_TENGU_RECONCILE} from '../../game/wind-tengu-event.mjs';
test('every new Japanese story phrase has contextual readings for all kanji',()=>{
 for(const [,line] of [...windCluePages,...windRecruitPages({shirotaeFlags:1}),...WIND_GUARD_PAGES,...WIND_TENGU_BEFORE,...WIND_TENGU_AFTER,...WIND_TENGU_CHILDREN,...WIND_TENGU_CRANE,...WIND_TENGU_RECONCILE]){
  const row=WIND_PARTY_RUBY[line];assert.ok(row,line);assert.equal(row.map(p=>p[0]).join(''),line);for(const [part,r] of row)if(/[\p{Script=Han}々]/u.test(part))assert.ok(r,part);
 }
});
