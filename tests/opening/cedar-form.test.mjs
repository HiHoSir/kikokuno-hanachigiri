import test from 'node:test';
import assert from 'node:assert/strict';
import {CARD_PAINTINGS,treeCardLayout,treeCardSpecies} from '../../game/tree-cards.mjs';

test('preview cedar painting is used for all cedar kinds and falls back to the original',()=>{
 for(const kind of ['cedar','cedar-lean','cedar-far']){
  assert.equal(treeCardSpecies(kind,{cedar:{},cedarFlare:{}}),'cedarFlare');
  assert.equal(treeCardSpecies(kind,{cedar:{},cedarFlare:null}),'cedar');
 }
 assert.equal(treeCardSpecies('maple',{cedarFlare:{}}),'maple');
});
test('flared cedar retains the same planted root on every crossed card',()=>{
 const tree={kind:'cedar',x:5,y:2,z:-8,sy:4,sx:4,sz:4,angle:.3};
 for(const {positions:[ax,ay,az,bx,by,bz,,,,,ty]} of treeCardLayout(tree,'cedarFlare')){
  const {u,root}=CARD_PAINTINGS.cedarFlare;
  assert.ok(Math.abs(ax+(bx-ax)*u-tree.x)<1e-9);
  assert.ok(Math.abs(az+(bz-az)*u-tree.z)<1e-9);
  assert.ok(Math.abs(ty-(ty-ay)*root-(tree.y-.018))<1e-9);
  assert.equal(ay,by);
 }
});
