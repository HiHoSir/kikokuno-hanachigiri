import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {interactionFlags} from '../../game/valley-marker-visual.mjs';
test('shared markers can switch from broad-field size to standard village size and back',()=>{
 const old=globalThis.document;
 globalThis.document={createElement:()=>({getContext:()=>new Proxy({}, {get:(_,p)=>()=>{}})})};
 try{
  const local=interactionFlags(1,[['a',4,2,9,'a']]);
  const wind=interactionFlags(1,[['a',4,2,9,'a']],3);
  const l=local.root.children[0],w=wind.root.children[0];
  for(const selected of ['a',undefined]){
   local.update(['a'],selected);wind.update(['a'],selected);
   assert.equal(w.scale.x,3*l.scale.x);
   wind.update(['a'],selected,1);
   assert.equal(w.scale.x,l.scale.x);
   assert.deepEqual(w.position.toArray(),l.position.toArray());
   wind.update(['a'],selected,3);
   assert.equal(w.scale.x,3*l.scale.x);
  }
 }finally{globalThis.document=old;}
});
test('independent bridge village passes the same scale as other local maps',()=>{
 const app=readFileSync(new URL('../../game/app.mjs',import.meta.url),'utf8');
 assert.match(app,/windFlags\.update\([^\n]*s\?\.id,\(zone==='bridge-village'\|\|zone==='east-port'\|\|zone==='woodwork-village'\|\|forestLocalZone\(zone\)\)\?1:3-2\*\(roadsideFrame\?\.weight\?\?0\)\)/);
});
