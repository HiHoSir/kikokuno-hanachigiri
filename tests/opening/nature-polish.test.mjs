import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {canopyShade,waterTint,polishNature,addMeadowPockets} from '../../game/nature-polish.mjs';
test('canopy shade falls away from the sun, fades at the edges and never accumulates to black',()=>{
 const tree={x:0,z:0,sx:5,sy:5,sz:5,kind:'cedar'};
 const shade=canopyShade([tree,tree],{x:-20,y:30,z:20});
 assert.ok(shade(1.45,-1.45)>shade(-1.45,1.45));
 assert.ok(shade(1.45,-1.45)<=1);
 assert.equal(shade(15,15),0);
});
test('near-shore water is lighter than deep water and clamps the inputs',()=>{
 const at=d=>waterTint('lake',d,12,11);
 assert.ok(at(0).r>at(8).r);
 assert.deepEqual(at(0).toArray(),at(-500).toArray());
 for(const kind of ['lake','sea','brook','paddy']) assert.ok(waterTint(kind,2,12,11).toArray().every(n=>n>=0&&n<=1));
});
test('surface polish is opt-in and never changes vertex positions or other props',()=>{
 const scene=new T.Scene();scene.background=new T.Color(0xdbdaba);scene.fog=new T.FogExp2(0xdbdaba,.01);
 const make=name=>{
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute([0,0,0,1,0,1,1,0,0],3));
  g.setAttribute('color',new T.Float32BufferAttribute(Array(9).fill(.4),3));
  const m=new T.Mesh(g);m.name=name;scene.add(m);return m;
 };
 const ground=make('soil'),house=make('house');ground.userData.surface=true;
 assert.deepEqual(polishNature(scene,'valley',false),{ground:0,water:0});
 scene.userData.naturePolish=true;
 assert.deepEqual(polishNature(scene,'valley',false),{ground:1,water:0});
 assert.deepEqual([...ground.geometry.attributes.position.array],[0,0,0,1,0,1,1,0,0]);
 assert.notDeepEqual(ground.geometry.attributes.color.array,house.geometry.attributes.color.array);
});

test('plants only appear on approved ground and sit directly on the sampled terrain',()=>{
 const a=new T.Scene(), b=new T.Scene(), pockets=[[2,-3,.75,.75,34,2]];
 assert.equal(addMeadowPockets(a,pockets,()=>12),0);
 a.userData.naturePolish=b.userData.naturePolish=true;
 const ground=(x,z)=>x>2?2:undefined;
 const n=addMeadowPockets(a,pockets,ground);
 assert.ok(n>0&&n<34);
 assert.equal(addMeadowPockets(b,pockets,ground),n);
 const attrs=scene=>scene.children[0].geometry.attributes.position;
 assert.deepEqual(attrs(a).array,attrs(b).array);
 for(let i=0;i<attrs(a).count;i++)assert.ok(attrs(a).getY(i)>=1.97&&attrs(a).getY(i)<2.35);
});
