import test from 'node:test';import assert from 'node:assert/strict';
import {FOREST_DUNGEON as D,FOREST_SANCTUM as S,FOREST_LOCAL_GATES as G,forestLocalHeight as h,forestLocalTerrain as terrain,forestLocalWalkable as can,walkForestLocal as walk,forestLocalRoutes as routes} from '../../game/forest-dungeon-layout.mjs';
import {continuousWalkable,toContinuousWorld} from '../../game/wind-field-model.mjs';
const zones=['forest-dungeon','forest-sanctum'],flags={lakeCrossed:true,earthResolved:true,windFlags:31};
test('approved forest two ends, all branching trails and the two real bridges are walkable',()=>{
 assert.equal(D.bridges.length,2);assert.ok(D.paths.length>=18);assert.equal(G.length,3);
 for(const b of D.bridges){const q={x:(b.a.x+b.b.x)/2,z:(b.a.z+b.b.z)/2};assert.equal(terrain(D.id,q.x,q.z).bridge,true);assert.equal(can(D.id,q.x,q.z,.16),true);}
 for(const p of D.paths)for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],len=Math.hypot(b.x-a.x,b.z-a.z),n=Math.ceil(len/.15);for(let j=0;j<=n;j++){const t=j/n,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t;assert.ok(can(D.id,x,z,.16),JSON.stringify({x,z}));assert.ok(Number.isFinite(h(D.id,x,z)));}}
 for(const b of D.bridges)for(const [a,c] of [[b.a,b.b],[b.b,b.a]]){const p={...a},dx=c.x-a.x,dz=c.z-a.z,len=Math.hypot(dx,dz);assert.ok(walk(D.id,p,dx,dz,len)>=len-.02);}
});
test('the real stream is not traversable except its two decks, and the woods are not path-only',()=>{
 const water=D.stream.filter(p=>!terrain(D.id,p.x,p.z).bridge);assert.ok(water.length>=5);for(const p of water)assert.equal(can(D.id,p.x,p.z,.16),false);
 let off=0;for(let x=-20;x<20;x+=.75)for(let z=-27;z<27;z+=.75){const t=terrain(D.id,x,z);if(t.road>1.8&&can(D.id,x,z,.16))off++;}assert.ok(off>350,off);
 for(const p of D.trees.slice(0,30))assert.equal(can(D.id,p.x,p.z,.16),false);
 assert.ok(can(S.id,0,8,.16));assert.ok(!can(S.id,S.tree.x,S.tree.z,.16));
});
test('three dedicated world gates open only after wind bond and return to original reachable sites',()=>{
 assert.equal(routes('world',{}).length,0);assert.equal(routes('world',flags).length,3);
 for(const g of G){const p=toContinuousWorld(g.fieldBack);assert.ok(continuousWalkable(p.x,p.z,.16,true,true,true),g.id);assert.ok(can(g.zone,g.inside.x,g.inside.z,.16),g.id);assert.ok(routes(g.zone,flags).find(r=>r.id==='forest-local-exit-'+g.id));}
 assert.equal(routes('forest-dungeon',flags).length,2);assert.equal(routes('forest-sanctum',flags).length,1);
});
import * as T from '../../game/assets/three.mjs';
import {buildForestLocal} from '../../game/forest-dungeon-scene.mjs';
test('actual local scene shows two bridge decks with matching surface, contrasting woods and a unique sacred cedar',()=>{
 const scene=new T.Scene(),stage=buildForestLocal(scene,D.id,true);scene.updateMatrixWorld(true);
 for(const b of D.bridges){const m=scene.getObjectByName('forest-local-bridge-'+b.id);assert.ok(m);const p={x:(b.a.x+b.b.x)/2,z:(b.a.z+b.b.z)/2},hit=new T.Raycaster(new T.Vector3(p.x,50,p.z),new T.Vector3(0,-1,0)).intersectObject(m,true)[0];assert.ok(hit);assert.ok(Math.abs(hit.point.y-stage.height(p.x,p.z))<.026);}
 assert.ok(scene.getObjectByName('forest-local-stream'));assert.ok(scene.getObjectByName('forest-plantation'));assert.ok(scene.getObjectByName('forest-bright-gap'));assert.ok(scene.getObjectByName('forest-old-work-site'));
 const sacred=new T.Scene();buildForestLocal(sacred,S.id,true);sacred.updateMatrixWorld(true);const tree=sacred.getObjectByName('forest-sacred-yakusugi');assert.ok(tree);assert.ok(new T.Box3().setFromObject(tree).getSize(new T.Vector3()).y>15);assert.ok(sacred.getObjectByName('forest-sacred-hokora'));
});
import {walkingRoutes} from '../../game/map-transitions.mjs';
import {writeSuspend,loadSuspend} from '../../game/suspend.mjs';
import {checkpoint} from '../../tools/party-qa-fixtures.mjs';
import {forestLocalStory,FOREST_DISCOVERY_IDS} from '../../game/forest-dungeon-story.mjs';
test('real dispatcher and saved game accept all three new forest routes and both visit orders',()=>{
 assert.ok(walkingRoutes('world',flags).some(r=>r.map===D.id));assert.ok(walkingRoutes('world',flags).some(r=>r.map===S.id));
 for(const g of G){const state=checkpoint(g.zone,g.inside,2);state.windFlags=31;state.innerVesselDock='forest';state.handled.push('wind-tengu',...FOREST_DISCOVERY_IDS);const records={};const storage={getItem:k=>records[k]??null,setItem:(k,v)=>records[k]=v};assert.ok(writeSuspend(storage,state),g.id);assert.equal(loadSuspend(storage)?.zone,g.zone);}
 for(const id of ['forest-dense-observe','forest-gap-observe']){const a=forestLocalStory(id);assert.ok(a.flag);assert.equal(forestLocalStory(id,[a.flag]).flag,null);}
 assert.ok(forestLocalStory('forest-sacred-observe',FOREST_DISCOVERY_IDS).pages.length>1);
});
import {walkingTransition} from '../../game/map-transitions.mjs';
import {forestEncounterSite,forestEncounterSafe} from '../../game/forest-dungeon-story.mjs';
test('field and local gate lines cross both ways with actual terrain, not proximity',()=>{
 for(const g of G){
  const [u,v]=g.fieldThrough,at=g.field;
  for(const side of [-.55,0,.55]){const a=toContinuousWorld({x:at.x-u*.4-v*side,z:at.z-v*.4+u*side}),b=toContinuousWorld({x:at.x+u*.4-v*side,z:at.z+v*.4+u*side});assert.ok(continuousWalkable(a.x,a.z,.16,true,true,true)&&continuousWalkable(b.x,b.z,.16,true,true,true),g.id+' '+side);assert.equal(walkingTransition('world',a,b,flags)?.map,g.zone);assert.ok(!walkingTransition('world',a,a,flags));}
  const [x,z]=g.out,from={x:g.exit.x-x*.16,z:g.exit.z-z*.16},to={x:g.exit.x+x*.13,z:g.exit.z+z*.13};assert.ok(can(g.zone,from.x,from.z,.16)&&can(g.zone,to.x,to.z,.16));assert.equal(walkingTransition(g.zone,from,to,flags)?.map,'world');
 }
});
test('ordinary forest encounters use fixed species, only on reachable local terrain, not the two bridges or gate',()=>{
 const options={height:(x,z)=>h(D.id,x,z),obstacles:{blocks(_ox,_oz,x,z,r){return !can(D.id,x,z,r);}},random:()=>.42};
 let found=null;for(const path of D.paths){for(let i=1;i<path.length;i++){const p=path[i-1],b=path[i];if(forestEncounterSafe(p))continue;found=forestEncounterSite(p,[b.x-p.x,b.z-p.z],options);if(found)break;}if(found)break;}
 assert.ok(found);assert.ok(['armoredBeetle','forestOwl','forestSnake','oldKodama','bambooMouse','mossWall','sawaHime','kodama','weasel','kawahime','hermit','gecko'].includes(found.enemy));assert.ok(found.repeatable&&can(D.id,found.x,found.z,.16));
 for(const b of D.bridges)assert.equal(forestEncounterSite({x:(b.a.x+b.b.x)/2,z:(b.a.z+b.b.z)/2},[1,0],options),null);
});
import {LOOT,claimLoot,fieldLootTarget} from '../../game/exploration-loot.mjs';
import {FOREST_CACHES,FOREST_LOCAL_POINTS} from '../../game/forest-dungeon-layout.mjs';
test('each visible exploration chest has a reachable approach and persistent unique contents',()=>{
 assert.equal(FOREST_CACHES.length,3);
 for(const c of FOREST_CACHES){assert.ok(LOOT[c.id]?.visible);assert.ok(!can(D.id,c.x,c.z,.16));const p=FOREST_LOCAL_POINTS[c.site];assert.ok(can(D.id,p.x,p.z,.16));assert.equal(fieldLootTarget(D.id,p,[c.x-p.x,c.z-p.z])?.id,c.id);const state=checkpoint(D.id,p,2),r=claimLoot(c.id,[],state.combatVitals,state.equipment,10);assert.equal(r.status,'opened');assert.ok(r.handled.includes(c.id));assert.equal(claimLoot(c.id,r.handled,r.vitals,r.equipment,r.money).status,'taken');}
});
test('forest paths show meaningful real terrain relief and mixed natural trees without steep playable steps',()=>{
 const heights=D.paths.flat().map(p=>h(D.id,p.x,p.z));assert.ok(Math.max(...heights)-Math.min(...heights)>4.5,'visible elevation difference');
 assert.ok(new Set(D.trees.filter(p=>!p.outer&&terrain(D.id,p.x,p.z).plantation<.4).map(p=>p.kind)).size>=3,'mixed natural tree profiles');
 for(const path of D.paths)for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],len=Math.hypot(b.x-a.x,b.z-a.z),n=Math.ceil(len/.2);let prev=h(D.id,a.x,a.z);for(let j=1;j<=n;j++){const t=j/n,y=h(D.id,a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t);assert.ok(Math.abs(y-prev)/(len/n)<.78,'continuous walkable slope');prev=y;}}
});

import {mountForestWood} from '../../game/forest-dungeon-scene.mjs';
test('forest inspection and lightweight trees use the same species and trunk volumes',()=>{
 for(const kind of ['cedar','pine','maple']){
  const t=D.trees.find(t=>!t.planted&&!t.outer&&t.kind===kind&&t.sy>4.5),tree={...t,x:0,y:0,z:0,outer:false};
  const a=new T.Scene(),b=new T.Scene();mountForestWood(a,D,true,null,()=>0,[tree],true);mountForestWood(b,D,true,null,()=>0,[tree],'far');
  const A=new T.Box3().setFromObject(a),B=new T.Box3().setFromObject(b),as=A.getSize(new T.Vector3()),bs=B.getSize(new T.Vector3());
  assert.ok(Math.abs(as.y-bs.y)<.12*tree.sy,kind);assert.ok(Math.abs(as.x-bs.x)<.15*tree.sy,kind);assert.ok(Math.abs(as.z-bs.z)<.15*tree.sy,kind);
  assert.ok(A.min.y<0&&B.min.y<0,kind);assert.ok(as.y>.9*tree.sy,kind);
  let verticesA=0,verticesB=0;for(const [group,count] of [[a,0],[b,1]])group.traverse(n=>{if(n.isMesh){const v=n.geometry.attributes.position.count;if(count===0)verticesA+=v;else verticesB+=v;}});assert.ok(verticesB<verticesA,kind);
 }
});

import {forestSpriteKind,mountForestSpriteTrees} from '../../game/forest-sprite-trees.mjs';
test('local forest sprite variation retains the foothill tree family and replaces pine visuals in both sites',()=>{
 for(const l of [D,S]){
  const natural=l.trees.filter(t=>!t.outer&&!t.planted),types=new Set(natural.map(forestSpriteKind));
  for(const type of ['cedar','cedar-full','maple','momiji-red','momiji-green','kunugi'])assert.ok(types.has(type),`${l.id}: ${type}`);
  assert.ok(!types.has('pine'));assert.ok(natural.filter(t=>t.kind==='maple').every(t=>forestSpriteKind(t)==='maple'));
  assert.ok(l.trees.filter(t=>t.planted).every(t=>forestSpriteKind(t).startsWith('cedar')));
 }
});
test('all illustrated trees use shared camera-facing surfaces, rooted in the same anchor for both rendering budgets',()=>{
 const atlas={middle:new T.Texture(),cedar:new T.Texture()};
 const types=['cedar','maple','cedar-column','cedar-full','momiji-red','momiji-green','kunugi'];
 const trees=types.map((kind,i)=>({kind,x:i*8,z:0,y:2,sx:4,sy:5,sz:4,planted:false,outer:false,angle:0,r:.2}));
 for(const forceFar of [false,true]){
  const group=new T.Group();group.name='test';mountForestSpriteTrees(group,trees,()=>2,atlas,{far:()=>forceFar,textureFor:()=>new T.Texture()});
  let meshes=0;group.traverse(o=>{if(o.userData.canopyCameraFacing){meshes++;assert.equal(o.userData.canopyCameraFacing.value,1);const anchor=o.geometry.attributes.treeAnchor;assert.ok(anchor);for(let i=0;i<anchor.count;i++){assert.equal(anchor.getY(i),2);assert.ok(trees.some(t=>t.x===anchor.getX(i)));}}});
  assert.ok(meshes>=6,`all sprite materials enabled: ${meshes}`);
 }
});

import {bambooTreeReplacements,undergrowthPatches,FOREST_BAMBOO_POCKETS,FOREST_DUNGEON_BRUSH} from '../../game/forest-understory-layout.mjs';
import {mountUnderstorySprites} from '../../game/forest-understory.mjs';
test('bamboo groves reuse existing natural forest trunks without altering collision sites or managed cedar',()=>{
 const a=bambooTreeReplacements(D.trees,FOREST_BAMBOO_POCKETS),b=bambooTreeReplacements(D.trees,FOREST_BAMBOO_POCKETS);assert.ok(a.plants.length>=10);assert.deepEqual(a.plants,b.plants);
 for(const p of a.plants){assert.ok(a.used.has(p.tree));assert.ok(!p.tree.planted&&!p.tree.outer);assert.equal(p.x,p.tree.x);assert.equal(p.z,p.tree.z);assert.equal(p.radius,p.tree.r);assert.ok(!can(D.id,p.x,p.z,.12));}
});
test('brush and sasa form deterministic walkable off-road pockets with distinct painted profiles',()=>{
 const sample=(x,z)=>{const t=terrain(D.id,x,z);return t.road>1.8&&!t.water&&!t.bridge&&can(D.id,x,z,.12)?t.ground:null;},a=undergrowthPatches(FOREST_DUNGEON_BRUSH,sample);assert.deepEqual(a,undergrowthPatches(FOREST_DUNGEON_BRUSH,sample));assert.ok(a.length>70);assert.ok(a.some(p=>p.kind.startsWith('sasa'))&&a.some(p=>p.kind.startsWith('bush')));
 for(const p of a){assert.ok(can(D.id,p.x,p.z,.12));assert.ok(terrain(D.id,p.x,p.z).road>1.8);assert.ok(!terrain(D.id,p.x,p.z).water);}
 const group=mountUnderstorySprites(new T.Scene(),a,'qa',{textureFor:()=>new T.Texture()});assert.ok(group.children.length>=4);for(const m of group.children){assert.equal(m.userData.canopyCameraFacing.value,1);assert.ok(m.geometry.attributes.position.count>0);}
});

import {forestFloorWeights,forestFloorDetails} from '../../game/forest-floor-style.mjs';
import {FOREST_JIZO} from '../../game/forest-dungeon-layout.mjs';
test('forest floor varies between needle litter, green pockets and moist banks while keeping trafficked centrelines clear',()=>{
 const base={x:1,z:2,road:4,bank:12},dry=forestFloorWeights({...base,plantation:1}),natural=forestFloorWeights({...base,plantation:0}),trail=forestFloorWeights({...base,road:0}),water=forestFloorWeights({...base,water:true}),bank=forestFloorWeights({...base,bank:1.2});
 assert.ok(dry.dry>.8&&natural.dry<.1);assert.ok(trail.trail>.99&&trail.green===0&&trail.forest===0);assert.equal(water.forest,0);assert.ok(bank.wet>.8);
 const green=[];for(let x=-10;x<10;x+=.5)for(let z=-10;z<10;z+=.5)green.push(forestFloorWeights({...base,x,z,plantation:0}).green);assert.ok(Math.max(...green)-Math.min(...green)>.5);assert.ok(green.some(v=>v<.05)&&green.some(v=>v>.45));
});
test('roadside Jizo are visible adjacent to real forks, not on the walk line',()=>{
 assert.equal(FOREST_JIZO.length,4);
 for(const p of FOREST_JIZO){const t=terrain(D.id,p.x,p.z);assert.ok(t.road>1.45&&t.road<2.1&&!t.water&&!t.bridge,p.id);assert.equal(can(D.id,p.x,p.z,.16),false);assert.ok([[-1,0],[1,0],[0,-1],[0,1]].some(([x,z])=>can(D.id,p.x+x*.75,p.z+z*.75,.16)));}
});
test('forest floor detail clumps remain deterministic and away from central travel surfaces',()=>{
 const sample=(x,z)=>{const t=terrain(D.id,x,z);return t.road>1.13&&!t.water&&!t.bridge&&can(D.id,x,z,.10)?t.ground:null;},a=forestFloorDetails(D.trees,D.paths,sample);assert.deepEqual(a,forestFloorDetails(D.trees,D.paths,sample));assert.ok(a.length>60);assert.ok(a.some(p=>p.kind.startsWith('mushroom'))&&a.some(p=>p.kind==='leaf-pile')&&a.some(p=>p.kind==='twig-pile'));
 for(const p of a)assert.ok(terrain(D.id,p.x,p.z).road>1.13&&!terrain(D.id,p.x,p.z).water);
});

import {fallenTrunkConfig,longPropProjection,longPropGeometry} from '../../game/grounded-long-prop.mjs';
test('painted fallen wood follows two separate ground contacts without moving its footprint',()=>{
 const p=D.props.find(r=>r.id==='fallen'),cfg=fallenTrunkConfig(p,(x,z)=>h(D.id,x,z)),pr=longPropProjection(cfg),A=pr.point(...cfg.anchorA),B=pr.point(...cfg.anchorB);
 assert.ok(A.distanceTo(new T.Vector3(...cfg.a))<1e-6&&B.distanceTo(new T.Vector3(...cfg.b))<1e-6);
 assert.ok(Math.abs(A.y-h(D.id,A.x,A.z)-.023)<1e-5&&Math.abs(B.y-h(D.id,B.x,B.z)-.023)<1e-5);assert.ok(Math.abs(A.y-B.y)>.05,'both sloping contacts use their independent heights');assert.ok(Math.abs(A.x-B.x)>1.5,'log lies at a natural diagonal instead of foreshortening along the camera');
 assert.equal(longPropGeometry(cfg).attributes.position.count,4);assert.equal(can(D.id,p.x,p.z,.16),false);for(const side of [-1,1])assert.ok(can(D.id,p.x+Math.cos(p.angle)*side*.70,p.z-Math.sin(p.angle)*side*.70,.16),'walk around the actual oriented trunk');
});

test('distinct roadside bamboo groves and tall sasa stands supplement low undergrowth',async()=>{
 const layout=await import('../../game/forest-understory-layout.mjs');
 const bamboo=layout.bambooTreeReplacements(D.trees,layout.FOREST_BAMBOO_POCKETS).plants;
 assert.ok(bamboo.filter(p=>p.h>=6.5 && terrain(D.id,p.x,p.z).road<=3.5).length>=8,'visible tall bamboo along natural paths');
 assert.ok(layout.FOREST_DUNGEON_SASA?.length>=3 && layout.FOOTHILL_SASA?.length>=3,'distinct tall sasa patch data');
 const sample=(x,z)=>{const t=terrain(D.id,x,z);return t.road>1.8&&!t.water&&!t.bridge&&can(D.id,x,z,.12)?t.ground:null;};
 const all=layout.woodlandUndergrowth(layout.FOREST_DUNGEON_BRUSH,layout.FOREST_DUNGEON_SASA,sample);
 const stands=all.filter(p=>p.kind.startsWith('sasa')&&p.h>=1.05);
 const old=layout.undergrowthPatches(layout.FOREST_DUNGEON_BRUSH,sample);
 for(const p of old.filter(p=>!stands.some(t=>Math.hypot(p.x-t.x,p.z-t.z)<.8)))assert.ok(all.some(q=>q.x===p.x&&q.z===p.z&&q.kind===p.kind&&q.h===p.h));
 assert.ok(stands.length>=12);
 for(const p of stands){assert.ok(p.kind.startsWith('sasa')&&p.h>=1.05&&p.h<=1.6);assert.ok(can(D.id,p.x,p.z,.12));}
});

test('painted bamboo retains the source image aspect ratio at different heights and existing root sizes',()=>{
 const ratios=[237/512,400/512,433/512],rootFractions=[.329,.29,.203];
 for(let k=0;k<3;k++)for(const height of [4,6.5,8.6]){
  const group=mountUnderstorySprites(new T.Scene(),[{kind:'bamboo-'+k,x:0,y:0,z:0,h:height,radius:.24}],'qa',{textureFor:()=>new T.Texture()});
  const positions=group.children[0].geometry.attributes.position;
  const xs=[],ys=[];for(let i=0;i<positions.count;i++){xs.push(positions.getX(i));ys.push(positions.getY(i));}
  const w=Math.max(...xs)-Math.min(...xs),h=Math.max(...ys)-Math.min(...ys);
  assert.ok(w*rootFractions[k]<=.24*2.35+.001,'bamboo roots stay within the established footprint');
  assert.ok(h>0 && h<=height+.001,'fit uniformly without enlarging the height');
  assert.ok(Math.abs(w/h-ratios[k])<.001,`bamboo-${k}, ${height}m: ${w/h} != ${ratios[k]}`);
 }
});
