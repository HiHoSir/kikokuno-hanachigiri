import test from 'node:test';import assert from 'node:assert/strict';
import {meshData,geometryFor} from '../../game/ink-props.mjs';
import {fieldHamletHouse} from '../../game/field-settlement-art.mjs';
test('four miniature settlement architecture styles stay grounded and distinct',()=>{
 const fingerprints=[];
 for(const style of ['lake','earth','wind','ship']){
  const g=meshData();fieldHamletHouse(g,{x:0,y:0,z:0,w:1.45,d:1.1,h:.8,foot:.36,style,variant:0});
  const geo=geometryFor(g);geo.computeBoundingBox();
  const b=geo.boundingBox;
  assert.ok(b.min.y<=-.35&&b.max.y<1.8,style);
  assert.ok(b.max.x<1.05&&b.min.x> -1.05&&b.max.z<.88&&b.min.z>-.88,style);
  assert.ok(geo.attributes.position.count<8000&&geo.attributes.position.count>350,style);
  assert.ok([...geo.attributes.position.array].every(Number.isFinite));
  fingerprints.push(g.c.map(x=>x.toFixed(3)).join(','));
  geo.dispose();
 }
 assert.equal(new Set(fingerprints).size,4);
});
