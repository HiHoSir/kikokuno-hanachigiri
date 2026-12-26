import test from 'node:test';
import assert from 'node:assert/strict';
import {shirotaeGrowth,shirotaeHeartToAdvance,SHIROTAE_MAX_HEART,settleShirotaeGrowth} from '../../game/shirotae-growth.mjs';
import {heroGrowth} from '../../game/hero-growth.mjs';
test('Shirotae starts level 1, reaches 10 with 148 hearts and grows independently',()=>{
 const hero=heroGrowth(148);
 assert.equal(shirotaeGrowth(0).level,1);
 assert.equal(shirotaeGrowth(147).level,9);
 assert.equal(shirotaeGrowth(148).level,10);
 assert.deepEqual(heroGrowth(148),hero);
 assert.equal(shirotaeHeartToAdvance(15),15**2+9*15+16);
});
test('healer stat targets at rank 40 and cap',()=>{
 let total=0;for(let i=1;i<40;i++)total+=shirotaeHeartToAdvance(i);
 assert.deepEqual(shirotaeGrowth(total),{level:40,next:shirotaeHeartToAdvance(40),hp:220,mp:125,atk:48,def:50,speed:65,spellPower:125});
 assert.equal(shirotaeGrowth(SHIROTAE_MAX_HEART).level,99);
});
test('takes ordinary enemy heart rewards and only her promotion affects healing',()=>{
 const start={heart:0,hp:3,mp:2};
 const won=settleShirotaeGrowth(start,'frog','win');
 assert.equal(won.heart,8);assert.equal(won.promotedTo,2);assert.equal(won.hp,shirotaeGrowth(8).hp);
 assert.deepEqual(settleShirotaeGrowth(start,'frog','escape'),{...start,gain:0,promotedTo:null});
 assert.equal(settleShirotaeGrowth({...start,heart:8},'mouse','win').promotedTo,3);
});
