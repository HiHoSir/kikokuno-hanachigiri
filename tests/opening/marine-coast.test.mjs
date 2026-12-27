import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {marineSector,marineCoastPaint,marinePlantAllowed,MARINE_REEFS,marineReefSurface,marineShelf} from '../../game/marine-coast.mjs';
import {windTerrain} from '../../game/wind-field-model.mjs';
import {geography,SEA} from '../../game/overland.mjs';
import {canNavigateVessel,VESSELS} from '../../game/sea-vessel-stage.mjs';
const base={color:new T.Color(0x668b40),soil:0,rock:0,cover:1};
test('marine shore grades choose broad dry sand, real rocky shelves and steep rock, never cover the sea edge in grass',()=>{
 const found=new Set();
 for(let x=60;x<320;x+=2)for(let z=35;z<200;z+=11){
  const s=marineSector(x,z,.15);found.add(s.type);
  const edge=marineCoastPaint({x,z,shore:.18,y:SEA+.10,kind:'land',road:Infinity},.12,.06,base);
  assert.ok(edge.cover<.03);
  assert.ok(edge.soil>.9||edge.rock>.9);
  assert.equal(marinePlantAllowed(x,z,.55),false);
  const inland=marineCoastPaint({x,z,shore:18,y:5,kind:'land',road:Infinity},.1,.1,base);
  assert.equal(inland,base);
 }
 assert.ok(found.has('sand')&&found.has('rock'));
 assert.equal(marineSector(200,100,1.7).type,'cliff');
});
test('exposed clusters are attached to real sea terrain and block both vessels without changing the approved coast',()=>{
 for(const r of MARINE_REEFS){
  const peak=marineReefSurface(r.x,r.z),t=windTerrain(r.x,r.z);
  assert.ok(peak&&peak.y>SEA+.2,r.id);
  assert.ok(t.kind==='sea'&&t.reef&&t.blockedRock&&t.y>SEA,r.id);
  assert.ok(!canNavigateVessel(VESSELS.outer,r,{partySize:4,terrain:p=>windTerrain(p.x,p.z)}));
  assert.ok(!(r.x>=230&&r.x<=265&&r.z>=41&&r.z<=69));
  if(r.x<150){const old=geography(r.x-85,r.z-175,false,true);assert.ok(old.s<0&&old.y>SEA);}
 }
});
test('rocky shore relief preserves steep cliffs and road grades but can make a wet tide pool in low rocky ground',()=>{
 let pools=0;for(let x=175;x<320;x+=.51)for(let z=24;z<135;z+=2.8){
  const q={x,z,shore:.8,y:SEA+.12,kind:'land',road:Infinity};
  const a=marineShelf(q);if(a.tidePool){pools++;assert.ok(a.y<SEA);}
  assert.equal(marineShelf({...q,road:.4}).y,q.y);
  assert.equal(marineShelf({...q,y:5}).y,5);
 }
 assert.ok(pools>0);
});
import {marineShoreStoneSite,MARINE_STONE_SPACING,marineStoneBlocks} from '../../game/marine-coast.mjs';
test('rocky banks use low actual rock slabs on dry terrain, never on paths or the inner harbour',()=>{
 let count=0;const terrain=p=>windTerrain(p.x,p.z);
 for(let x=160;x<330;x+=MARINE_STONE_SPACING)for(let z=25;z<185;z+=MARINE_STONE_SPACING){
  const p=marineShoreStoneSite(Math.floor(x/MARINE_STONE_SPACING),Math.floor(z/MARINE_STONE_SPACING),terrain);if(!p)continue;
  count++;const t=terrain(p);assert.equal(t.kind,'land');assert.ok(t.road>2.8&&!t.tidePool&&t.shore>.2);
  assert.ok(marineStoneBlocks(p,.16,terrain));assert.ok(!marineStoneBlocks({x:p.x+8,z:p.z+8},0,()=>({kind:'sea'})));
 }
 assert.ok(count>22,'meaningful rocky shelves, not random single stones');
});
