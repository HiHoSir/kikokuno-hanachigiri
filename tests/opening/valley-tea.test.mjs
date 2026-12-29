import {test} from 'node:test';
import assert from 'node:assert/strict';
import {teaBeat,TEA,TRAIL_STONE} from '../../game/valley-tea.mjs';
import {resolveValleyInteraction} from '../../game/valley-interaction.mjs';

test('tea requires the completed sluice and an invitation, then clues can be examined once',()=>{
 const atTea={x:TEA.x-.52,z:TEA.z+.06},atStone={x:TRAIL_STONE.x+.5,z:TRAIL_STONE.z};
 const options={story:true,state:'helped'};
 assert.equal(resolveValleyInteraction(atTea,options),undefined);
 assert.equal(resolveValleyInteraction(atTea,{...options,state:'asked',tea:'invited'}),undefined);
 assert.equal(resolveValleyInteraction(atTea,{...options,story:false,tea:'invited'}),undefined);
 assert.equal(resolveValleyInteraction(atTea,{...options,tea:'invited'})?.id,'tea');
 assert.notEqual(resolveValleyInteraction({x:TEA.x,z:TEA.z+1.4},{...options,tea:'invited'})?.id,'tea');
 assert.equal(resolveValleyInteraction(atStone,{...options,tea:'invited'}),undefined);
 assert.equal(resolveValleyInteraction(atStone,{...options,tea:'heard'})?.id,'trail-stone');
 assert.equal(resolveValleyInteraction(atStone,{...options,tea:'examined'})?.id,'trail-stone');
 assert.equal(teaBeat('tea','invited').next,'heard');
 assert.equal(teaBeat('trail-stone','heard').next,'examined');
 assert.equal(teaBeat('trail-stone','examined').next,'examined');
 assert.equal(teaBeat('tea','heard'),undefined);
});

test('the host still uses the same range, and the tea story gives a clue without revealing family',()=>{
 const options={story:true,state:'helped',tea:'ready',cast:[[6.85,-7.4,0,'host']]};
 assert.equal(resolveValleyInteraction({x:6.85,z:-6.18},options)?.id,'host');
 assert.notEqual(resolveValleyInteraction({x:6.85,z:-6.11},options)?.id,'host');
 const beat=teaBeat('host','ready');assert.equal(beat.next,'invited');
 const text=teaBeat('tea','invited').dialogue.map(([,line])=>line).join('');
 for(const word of ['人と鬼','山道','石'])assert.ok(text.includes(word),word);
 assert.doesNotMatch(text,/祖父母|両親|お前の父|お前の母/);
});

test('grandmother repeats the clue after tea and gives the exit direction after inspection',()=>{
 assert.match(teaBeat('host','heard').dialogue.map(x=>x[1]).join(''),/庭先.*苔.*石/);
 assert.match(teaBeat('host','examined').dialogue.map(x=>x[1]).join(''),/山道.*鏡.*手前/);
});

test('the old road is hinted naturally after the trail-stone clue in both tea and repeat conversations',async()=>{
 const {rubySegments,plainText}=await import('../../game/furigana.mjs');
 const direction='山道へ出るなら、祠の鏡まで戻らず、手前で枝分かれする小径を行くといい。';
 for(const [id,state,next] of [['tea','invited','heard'],['host','heard','heard']]){
  const {next:actualNext,dialogue}=teaBeat(id,state);
  assert.equal(actualNext,next);
  const stone=dialogue.findIndex(([,line])=>/庭先.*苔.*石/.test(line));
  const clue=dialogue.findIndex(([speaker,line])=>speaker==='おばあさん'&&line===direction);
  const warning=dialogue.findIndex(([,line])=>line.includes('蛙'));
  assert.ok(stone>=0&&clue>stone&&warning>clue,'one soft direction after the stone and before the existing warning');
  assert.equal(dialogue.filter(([,line])=>line.includes(direction)).length,1);
  const parts=rubySegments(direction);
  assert.equal(plainText(parts),direction);
  assert.ok(parts.every(([word,reading])=>!/\p{Script=Han}/u.test(word)||reading),JSON.stringify(parts));
  assert.equal(parts.map(([word,reading])=>reading||word).join(''),'やまみちへでるなら、ほこらのかがみまでもどらず、てまえでえだわかれするこみちをいくといい。');
 }
 const examined=teaBeat('host','examined').dialogue.find(([,line])=>line.includes(direction))[1];
 assert.ok(rubySegments(examined).map(([word,reading])=>reading||word).join('').endsWith('やまみちへでるなら、ほこらのかがみまでもどらず、てまえでえだわかれするこみちをいくといい。'));
 for(const state of ['ready','invited'])assert.ok(!teaBeat('host',state).dialogue.some(([,line])=>line.includes(direction)));
});
