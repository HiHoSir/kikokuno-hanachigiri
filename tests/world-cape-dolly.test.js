import assert from 'node:assert/strict';
import {test} from 'node:test';
import {capeView,projectCape,capeInput} from '../prototypes/current/dist/world-study/cape-view.mjs';

test('a moving cape camera centers its subject and produces depth-dependent parallax',()=>{
 const a=capeView({x:7.2,foot:.25,z:2.9}), b=capeView({x:7.7,foot:.25,z:2.9});
 assert.ok(Math.hypot(...projectCape(a,...a.target).slice(0,2).map((v,i)=>v-[330,210][i]))<1e-9);
 assert.ok(Math.hypot(...projectCape(b,...b.target).slice(0,2).map((v,i)=>v-[330,210][i]))<1e-9);
 assert.notDeepEqual(a.eye,b.eye);
 const near=[7.4,.3,3.6],far=[7.4,.1,.2];
 const drift=q=>Math.abs(projectCape(a,...q)[0]-projectCape(b,...q)[0]);
 assert.ok(drift(near)>drift(far)*1.3,'near and far scenery do not slide by the same amount');
 const [dx,dz]=capeInput(a,{x:7.2,foot:.25,z:2.9},1,0);
 const p=projectCape(a,7.2,.25,2.9),q=projectCape(a,7.2+dx*.01,.25,2.9+dz*.01);
 assert.ok(q[0]>p[0]&&Math.abs(q[1]-p[1])<.001);
});
