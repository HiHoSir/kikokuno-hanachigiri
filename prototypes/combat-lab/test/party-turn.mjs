import assert from 'node:assert/strict';
import {start,dispatch,biomes} from '../dist/state.mjs';
import {guardLength,guardHitAt} from '../dist/guard-timing.mjs';
import {whiteGuardLength,whiteGuardHitAt} from '../dist/white-guard-timing.mjs';
import {rankUpAfter,rankUpLength} from '../dist/rank-up-timing.mjs';
import {whiteRankLength} from '../dist/white-rank-data.mjs';
const sim=(init=start())=>{
 let s=init,t=0;
 return {get s(){return s},ev(type,value){s=dispatch(s,{type,value,atPosition:true},t)},tick(ms){t+=ms;s=dispatch(s,{type:'tick'},t);}};
};
const enter=g=>{g.ev('encounter');g.tick(721);assert.equal(g.s.picker,'hizuki');};
const choose=(g,a,b)=>{g.ev('action',a);g.ev('action',b)};
for(const map of Object.keys(biomes)){
 const g=sim(start(map));enter(g);
 g.ev('action','paper');assert.equal(g.s.picker,'hizuki');
 g.ev('action','attack');assert.equal(g.s.picker,'white');g.tick(5000);
 assert.equal(g.s.mode,'ready');assert.equal(g.s.enemy,100);assert.equal(g.s.hizuki,100);
 g.ev('chooseBack');assert.equal(g.s.picker,'hizuki');assert.deepEqual(g.s.queue,[null,null]);
 choose(g,'attack','paper');assert.equal(g.s.mode,'attack');g.tick(2201);
 assert.equal(g.s.mode,'paper');assert.equal(g.s.enemy,65);assert.equal(g.s.turn,0);
 g.tick(2001);assert.equal(g.s.mode,'enemy');assert.equal(g.s.enemy,37);assert.equal(g.s.enemyTarget,'hizuki');
 g.tick(741);assert.equal(g.s.picker,'hizuki');assert.equal(g.s.hizuki,89);assert.equal(g.s.white,100);assert.equal(g.s.turn,1);
 choose(g,'guard','whiteGuard');g.tick(241);g.tick(241);
 assert.equal(g.s.mode,'whiteGuard');assert.equal(g.s.enemyTarget,'white');assert.equal(g.s.hizuki,89);
 g.tick(whiteGuardHitAt+1);assert.equal(g.s.white,96);
 g.tick(whiteGuardLength);assert.equal(g.s.turn,2);assert.equal(g.s.hizuki,89);assert.equal(g.s.white,96);
 choose(g,'guard','paper');g.tick(241);g.tick(2001);assert.equal(g.s.mode,'guard');
 g.tick(guardHitAt+1);assert.equal(g.s.hizuki,85);g.tick(guardLength);assert.equal(g.s.turn,3);
 choose(g,'attack','spell');g.tick(2201);
 assert.equal(g.s.mode,'win');assert.equal(g.s.enemy,0);assert.equal(g.s.turn,3);
 g.ev('leave');g.tick(621);assert.equal(g.s.biome,map);assert.equal(g.s.mode,'field');
}
for(const [actor,length] of [['hizuki',rankUpLength],['white',whiteRankLength]]){
 const l=sim();l.ev('rankTrial',actor);enter(l);choose(l,'heroCast','spell');
 l.tick(2001);assert.equal(l.s.mode,'spell');l.tick(2441);assert.equal(l.s.enemy,10);l.tick(741);
 choose(l,'attack','spell');l.tick(2201);assert.equal(l.s.mode,'celebrate');l.tick(rankUpAfter+1);assert.equal(l.s.rankActor,actor);
 l.tick(Math.ceil(length)+1);assert.equal(l.s.mode,'win');
}
const ko=sim({...start(),mode:'ready',hizuki:0,picker:'white',enemy:24});
ko.ev('action','paper');ko.tick(2001);assert.equal(ko.s.mode,'win');
console.log('Party turns, guards, KO, early wins, rank-up and biome return OK');
