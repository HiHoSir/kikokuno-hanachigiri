import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {regionalGroundSample,finishRegionalGround} from '../../game/sawane-regional-art.mjs';
import {installLocalDirectionalShadows} from '../../game/local-directional-shadow.mjs';
import {buildNorthEastField} from '../../game/northeast-field-scene.mjs';
import {fieldTerrain,fieldWalkable,fieldGround,fieldGrid,FIELD_ROAD,LOOKOUT,BROOK_FORD} from '../../game/northeast-field.mjs';
import {createValleyFinish} from '../../game/sawane-ground-finish.mjs';
import {seatedTerrain} from '../../game/foundation.mjs';
import {pathDistance,streamX,streamWidth,bands} from '../../game/world.mjs';

test('the forest floor fills the foothill slopes, but leaves water, roads and pressed trails distinct',()=>{
 const high=regionalGroundSample('field',4,-12);
 assert.ok(high.forest>.8,JSON.stringify(high));
 for(const [x,z] of [FIELD_ROAD[2],FIELD_ROAD[6]]){
  assert.ok(regionalGroundSample('field',x,z).forest<.1,'main trail stays visible');
 }
 const [x,z]=LOOKOUT[2];const narrow=regionalGroundSample('field',x,z);
 assert.ok(narrow.forest>.12&&narrow.forest<.54,'narrow track retains pressed vegetation');
 assert.equal(regionalGroundSample('field',BROOK_FORD.x,BROOK_FORD.z).forest,0);
 const valle=createValleyFinish({terrain:seatedTerrain,pathDistance,shore:(x,z)=>Math.abs(x-streamX(z))-streamWidth(z),rootShade:()=>1});
 for(const b of bands)assert.equal(valle(b.x,b.z).forest,0,'cultivated paddies do not acquire forest-floor growth');
});

test('dense foothill planting is on inaccessible slopes, bounded, and never changes collisions',()=>{
 const create=enabled=>{
  const scene=new T.Scene();
  Object.assign(scene.userData,{sawaneRegional:enabled,regionalTreeAtlas:{middle:new T.Texture(),cedar:new T.Texture()},regionalHerbAtlas:new T.Texture()});
  const stage=buildNorthEastField(scene,false,true,false);return {scene,stage};
 };
 const a=create(false),b=create(true),c=create(true);
 const dense=b.scene.getObjectByName('foothill-dense-forest');
 assert.ok(dense,'the actual foothill must gain a dense slope canopy');
 const plants=dense.userData.natureCanopies;
 assert.ok(plants.length>=90&&plants.length<=220,plants.length);
 assert.deepEqual(plants,c.scene.getObjectByName('foothill-dense-forest').userData.natureCanopies);
 for(const p of plants){
  const t=fieldTerrain(p.x,p.z);
  assert.equal(t.type,'slope');assert.ok(t.road>=3&&t.lookout>=2.2&&!t.brook.wet);
  assert.ok(!fieldWalkable(p.x,p.z));assert.ok(Math.abs(p.y-fieldGround(p.x,p.z,fieldGrid(false)))<.10);
 }
 for(let x=-16;x<23;x+=1.71)for(let z=-15;z<14;z+=1.39){
  assert.equal(a.stage.obstacles.blocks(x,z,x+.08,z+.06),b.stage.obstacles.blocks(x,z,x+.08,z+.06),'decoration must not introduce walk blockers');
 }
 const under=b.scene.getObjectByName('foothill-forest-understory');
 assert.ok(under?.userData.plantCount>=200&&under.userData.plantCount<=220,under?.userData.plantCount);
 finishRegionalGround(b.scene,'field');
 let g; b.scene.traverse(o=>{if(o.userData.surface)g=o.geometry;});
 const cover=g.getAttribute('forestCover');
 assert.ok(cover?.count===g.attributes.position.count&&cover.array.some(v=>v>.8));
 const update=installLocalDirectionalShadows(b.scene,'field');
 assert.ok(update,'real painted foothill scene has a shadow receiver');
 assert.ok(b.scene.userData.localDirectionalShadow.casters>0);
 for(const name of ['mainland-woodland','mainland-rock','foothill-dense-forest','foothill-riparian']){
  let found=false;b.scene.getObjectByName(name).traverse(o=>{if(o.castShadow)found=true;});assert.ok(found,name);
 }
});
