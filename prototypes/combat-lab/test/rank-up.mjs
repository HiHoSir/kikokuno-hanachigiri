import assert from 'node:assert/strict';
import {rankUpFrames,rankHopAt,rankUpLength,rankUpFrameAt} from '../dist/rank-up-timing.mjs';
import {whiteRankFrames,whiteRankLength} from '../dist/white-rank-data.mjs';
import {whiteRankFrameAt,whiteRankPapers} from '../dist/white-rank-effects.mjs';
for(const [frames,frameAt,length] of [[rankUpFrames,rankUpFrameAt,rankUpLength],[whiteRankFrames,whiteRankFrameAt,whiteRankLength]]){
 assert.equal(frameAt(0),0);assert.equal(frameAt(0,true),frames.length-1);assert.equal(frameAt(length),frames.length-1);
}
const at=f=>rankHopAt((f-1)*1000/30);
assert.ok(at(22)>.9&&at(40)>.65&&at(40)<at(22)&&at(32)===0);
const p=ms=>whiteRankPapers(ms,whiteRankFrameAt(ms),964,646,.9074);
assert.deepEqual(p(0),[]);assert.equal(p(1000).length,3);assert.deepEqual(p(whiteRankLength),[]);
assert.ok(p(1000).every(d=>d.alpha>0&&d.scale>1&&d.x>840&&d.x<1110));
console.log('Rank-up animation timing and paper effects OK');
