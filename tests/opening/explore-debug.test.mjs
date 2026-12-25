import test from 'node:test';
import assert from 'node:assert/strict';
import {readExploreDebug,randomEncountersEnabled} from '../../game/explore-debug.mjs';
test('exploration suppression is explicit, not a default or a battle debug side effect',()=>{
 assert.equal(readExploreDebug('?exploreDebug=1'),true);
 assert.equal(readExploreDebug('?exploreDebug=0'),false);
 assert.equal(readExploreDebug('?debug=1&enemy=frog'),false);
 assert.equal(randomEncountersEnabled(''),true);
 assert.equal(randomEncountersEnabled('?exploreDebug=1'),false);
});
