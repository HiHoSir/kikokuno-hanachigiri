import test from 'node:test';
import assert from 'node:assert/strict';
import {writeSuspend,loadSuspend} from '../../game/suspend.mjs';
import {createShirotaeProgress} from '../../game/shirotae-growth.mjs';
import {heroGrowth} from '../../game/hero-growth.mjs';
const store=()=>({m:new Map(),setItem(k,v){this.m.set(k,v)},getItem(k){return this.m.get(k)??null}});
const base={zone:'bridge-village',x:186.6,z:118.2,face:[1,0],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:true,mizuchiSeen:true,mizuchiResolved:true,lakeCrossed:true,earthSeen:true,earthResolved:true,handled:['mizuchi-boss','earth-guardian'],heart:150,money:100,combatVitals:{hp:heroGrowth(150).hp,mp:heroGrowth(150).mp,items:0}};
test('old save stays valid, clue and joined companion persist independently',()=>{
 let s=store();assert.ok(writeSuspend(s,base));assert.equal(loadSuspend(s).windFlags,undefined);
 s=store();assert.ok(writeSuspend(s,{...base,windFlags:1}));assert.equal(loadSuspend(s).windFlags,1);
 const buddy={...createShirotaeProgress(),heart:20,hp:20,mp:5};
 s=store();assert.ok(writeSuspend(s,{...base,windFlags:3,shirotaeProgress:buddy}));assert.deepEqual(loadSuspend(s)?.shirotaeProgress,buddy);
 assert.equal(loadSuspend(s).heart,150);
});
test('invalid party flags or invalid companion vital values are rejected',()=>{
 assert.equal(writeSuspend(store(),{...base,windFlags:2}),false);
 assert.equal(writeSuspend(store(),{...base,windFlags:3}),false);
 assert.equal(writeSuspend(store(),{...base,windFlags:1,shirotaeProgress:createShirotaeProgress()}),false);
 assert.equal(writeSuspend(store(),{...base,windFlags:3,shirotaeProgress:{heart:0,hp:999,mp:2}}),false);
});
test('legacy leader-KO save with a living companion revives leader to 1 without penalty; new writes reject leader KO',()=>{
 let s=store();const buddy=createShirotaeProgress();
 const state={...base,windFlags:3,shirotaeProgress:buddy};
 assert.ok(writeSuspend(s,state));
 for(const [k,v] of s.m){let row=JSON.parse(v);if(row?.version===1){row.combatVitals.hp=0;s.m.set(k,JSON.stringify(row));}}
 const recovered=loadSuspend(s);assert.equal(recovered.combatVitals.hp,1);assert.equal(recovered.combatVitals.mp,state.combatVitals.mp);assert.equal(recovered.money,100);
 assert.equal(writeSuspend(store(),{...state,combatVitals:{...base.combatVitals,hp:0}}),false);
 assert.ok(writeSuspend(store(),{...state,shirotaeProgress:{...buddy,hp:0}}));
});
test('Tengu win flags and saved battle identity agree',()=>{
 const buddy=createShirotaeProgress(),s=store();
 assert.equal(writeSuspend(s,{...base,windFlags:15,shirotaeProgress:buddy}),false);
 assert.equal(writeSuspend(s,{...base,windFlags:7,shirotaeProgress:buddy,handled:[...base.handled,'wind-tengu']}),false);
 assert.ok(writeSuspend(s,{...base,windFlags:15,shirotaeProgress:buddy,handled:[...base.handled,'wind-tengu']}));
 assert.equal(loadSuspend(s).windFlags,15);
});
