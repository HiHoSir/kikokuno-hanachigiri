import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import {DOORS,getDoor,interiorHref,returnHref,sceneHref} from '../prototypes/current/dist/hozuki-study/doors.mjs';

const root = new URL('../prototypes/current/dist/hozuki-study/',import.meta.url);
const expected = {
  'teahouse-northeast':'teahouse',
  'inn-southeast':'inn',
  'house-northwest-tile':'house-family',
  'house-northwest-thatch':'house-farm',
  'house-northeast-thatch':'house-craft',
  'house-southeast-tile':'armory',
  'house-southwest-thatch':'house-farm',
  'house-southeast-thatch':'house-craft',
  'house-southwest-tile':'house-family',
};
test('each canonical Hozuki door reads the corresponding sequel room and keeps its own arrival key',async()=>{
  assert.deepEqual(Object.fromEntries(Object.entries(DOORS).map(([id,d])=>[id,d.kind])),expected);
  const paths=new Set();
  for(const id of Object.keys(expected)){
    const room=new URL(interiorHref(id),root);
    assert.equal(room.searchParams.get('door'),id);
    assert.equal(new URL(returnHref(id),room).searchParams.get('fromDoor'),id);
    const study=new URL(sceneHref(id,true),room);
    paths.add(study.href);
    assert.equal(study.searchParams.get('qa'),'1');
    study.search='';
    await access(new URL('index.html',study));
  }
  assert.equal(paths.size,9);
  assert.equal(new URL(sceneHref('teahouse-northeast'),new URL('./interiors/',root)).searchParams.get('staff'),'c2');
});
test('unsupported entrances do not inject routes; return control works without browser history',async()=>{
  for(const raw of [null,'constructor','__proto__','bell-tower','../inn-study/','#x']){
    assert.equal(getDoor(raw),null);assert.equal(interiorHref(raw),null);assert.equal(sceneHref(raw),null);assert.equal(returnHref(raw),'../');
  }
  const html=await readFile(new URL('./interiors/index.html',root),'utf8');
  assert.match(html,/<a id="exit" href="\.\.\/" rel="up">/);
});

test('shared room projection keeps height vertical, parallel lines parallel and ground picks reversible',async()=>{
  const {xy,ground}=await import('../prototypes/current/dist/inn-study/space.mjs');
  const almost=(a,b)=>a.forEach((q,i)=>assert.ok(Math.abs(q-b[i])<1e-8));
  const span=(a,b)=>a.map((x,i)=>b[i]-x);
  for(const z of [0,7,14]){
    const a=xy(16,20,z), b=xy(116,20,z), c=xy(16,120,z), d=xy(116,120,z);
    almost(span(a,b),span(c,d));
    almost(span(a,c),span(b,d));
    almost(ground(...d,z),[116,120]);
    assert.equal(a[0],xy(16,20,0)[0]);
  }
  assert.ok(xy(16,20,14)[1]<xy(16,20,0)[1]);
});

test('the three Hozuki additions have distinct fixtures and unobstructed routes from the dirt-floor threshold',async()=>{
  const {hozukiPlans}=await import('../prototypes/current/dist/home-study/hozuki-plans.mjs');
  const {compile}=await import('../prototypes/current/dist/home-study/plan.mjs');
  const {xy}=await import('../prototypes/current/dist/inn-study/space.mjs');
  const setups=[
    ['house-southwest-tile','hozuki-kitchen','pickling'],
    ['house-southwest-thatch','hozuki-seed','seedbench'],
    ['house-southeast-thatch','hozuki-wood','workbench'],
  ];
  for(const [door,id,prop] of setups){
    assert.equal(new URL(DOORS[door].scene,root).searchParams.get('house'),id);
    const data=hozukiPlans[id],plan=compile(id,data),[sX,sY]=data.spawn;
    const [rX,rY,rW,rH]=data.room, [left,right]=data.door;
    assert.equal(plan.level(sX,sY),0);
    assert.equal(plan.clear(sX,sY),true);
    assert.ok(sY>rY+rH&&sX>left&&sX<right);
    assert.ok(plan.path(sX,sY,(left+right)/2,rY+rH-30).length>0,'front door into doma');
    assert.equal(plan.clear(rX+2,rY+rH-10),false);
    assert.equal(plan.clear(rX+rW-2,rY+rH-10),false);
    assert.ok(data.fixtures.some(([name])=>name===prop));
    for(const [,x,y,w,h,z] of data.fixtures){
      const [fx,fy]=[x+w/2,y+h/2];
      assert.equal(plan.clear(fx,fy),false);
      assert.equal(plan.level(fx,fy),z);
    }
    let raised=0;
    for(const [label,x,y] of data.stops){
      const z=plan.level(x,y);
      assert.ok(plan.clear(x,y),label);
      assert.ok(plan.pick(...xy(x,y,z)).every((q,i)=>Math.abs(q-[x,y][i])<1e-7),label+' tap projection');
      for(const [[a,b],[c,d]] of [[[sX,sY],[x,y]],[[x,y],[sX,sY]]]){
        const path=plan.path(a,b,c,d);
        assert.ok(path.length, label+' paths in both directions');
        let from=[a,b];
        for(const to of path){
          assert.ok(plan.trace(...from,...to));
          let lastZ=plan.level(...from);
          const n=Math.ceil(Math.hypot(to[0]-from[0],to[1]-from[1])*2);
          for(let j=1;j<=n;j++){
            const k=j/n,newZ=plan.level(from[0]+(to[0]-from[0])*k,from[1]+(to[1]-from[1])*k);
            assert.ok(Math.abs(lastZ-newZ)<=4,label+' must rise via the tread, not through a ledge');
            lastZ=newZ;
          }
          from=to;
        }
      }
      if(z>0)raised++;
    }
    assert.ok(raised);
  }
});
