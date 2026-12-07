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
  assert.equal(paths.size,6);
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
