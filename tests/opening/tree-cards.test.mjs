import {test} from 'node:test';
import assert from 'node:assert/strict';
import {treeCardLayout,makeForestCards,treeCardSpecies,wetlandCards,CARD_PAINTINGS} from '../../game/tree-cards.mjs';
const tree={x:4,y:.62,z:-7,angle:.421,sx:4.8,sy:5.3,sz:5.2,kind:'cedar',tone:.91};
test('a three-plane tree retains at least 86% of its broadest silhouette at every horizontal angle',()=>{
 const cards=treeCardLayout(tree);
 assert.equal(cards.length,3);
 for(let n=0;n<360;n++){
  const camera=n*Math.PI/180;
  const width=Math.max(...cards.map(p=>Math.abs(Math.cos(p.angle-camera))));
  assert.ok(width>=.86);
 }
 assert.ok(cards.every(c=>c.positions.filter((_,i)=>i%3===1).slice(0,2).every(y=>y<tree.y+.02)));
 assert.equal(treeCardLayout({...tree,kind:'cedar-far'}).length,2);
});
test('cards reuse the three existing transparent paintings',()=>{
 for(const [kind,t] of [['cedar','cedar'],['maple','maple'],['amber','broad'],['pine','broad']]){
  assert.equal(treeCardSpecies(kind),t);
  assert.equal(Object.keys(CARD_PAINTINGS).includes(t),true);
 }
});
test('foliage is cut out, double sided and depth-tested; without textures it falls back to trees',()=>{
 const fake={cedar:{isTexture:true},maple:{isTexture:true},broad:{isTexture:true}};
 const g=makeForestCards([tree,{...tree,kind:'cedar-far'}],fake,'cards');
 assert.equal(g.children.length,1);
 const mesh=g.children[0],m=mesh.material;
 assert.ok(m.alphaTest>.4&&m.depthWrite&&m.depthTest&&!m.transparent);
 assert.equal(mesh.geometry.getAttribute('position').count,30);
 assert.deepEqual(g.userData.natureCanopies[0],tree);
 assert.equal(makeForestCards([tree],null,'cards'),null);
});

test('extra pine art is chosen only if available; willows are spaced by wet banks without moving roots',()=>{
 assert.equal(treeCardSpecies('pine',{pine:{}}),'pine');
 assert.equal(treeCardSpecies('pine',{}),'broad');
 const rows=[{...tree,kind:'maple',z:-8},{...tree,kind:'amber',z:-9},{...tree,kind:'amber-far',z:-14},{...tree,kind:'cedar',z:-15}];
 const painted=wetlandCards(rows,(x,z)=>z>-12);
 assert.deepEqual(painted.map(p=>p.kind),['willow','amber','amber-far','cedar']);
 assert.deepEqual(painted.map(p=>[p.x,p.y,p.z]),rows.map(p=>[p.x,p.y,p.z]));
 assert.equal(treeCardSpecies('willow',{willow:{}}),'willow');
 assert.equal(treeCardSpecies('willow',{}),'maple');
});
