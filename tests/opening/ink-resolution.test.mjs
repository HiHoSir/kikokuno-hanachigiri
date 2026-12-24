import test from 'node:test';
import assert from 'node:assert/strict';
import {renderPixelRatio,inkSampling,inkDepth,inkDepthTransform,inkEdgeWeight,INK_STYLE} from '../../game/ink-style.mjs';

test('standard and opt-in balanced caps never upscale a low-DPR device',()=>{
 for(const dpr of [1,1.1,1.25,1.5,2,3]){
  assert.equal(renderPixelRatio(dpr),Math.min(dpr,1.5));
  assert.equal(renderPixelRatio(dpr,'balanced'),Math.min(dpr,1.25));
 }
 assert.equal(renderPixelRatio(NaN),1);
 assert.equal(renderPixelRatio(3,'unexpected'),1.5);
});
test('CSS stroke sampling is stable in portrait, landscape, and capped CPU buffers',()=>{
 for(const [w,h] of [[393,852],[852,393],[1280,720]])for(const cap of [.55,1,1.25,1.5]){
  const bw=Math.floor(w*cap),bh=Math.floor(h*cap),p=inkSampling(w,h,bw,bh);
  assert.ok(p.xTexels>=1&&p.yTexels>=1);
  assert.equal(p.xTexels,p.yTexels,'odd CSS dimensions must not skew horizontal and vertical strokes');
  assert.equal(p.xUV,p.xTexels/bw);assert.equal(p.yUV,p.yTexels/bh);
  const perceived=p.strength*Math.max(p.xTexels*w/bw,p.yTexels*h/bh);
  assert.ok(perceived>=.79&&perceived<=1.01,JSON.stringify(p));
 }
});
test('GPU perspective depth and CPU inverse depth have the same reference scale',()=>{
 for(const [near,far] of [[.09,160],[.2,100]])for(const z of [1,3,9,20,50]){
  const depth01=(1/near-1/z)/(1/near-1/far);
  const [scale,offset]=inkDepthTransform(near,far);
  assert.ok(Math.abs(inkDepth(1/z)-Math.max(0,(1-depth01)*scale+offset))<1e-12);
 }
});
test('only the near side of a genuine edge is inked, not continuous slopes or distant skylines',()=>{
 const near=inkDepth(.3),far=inkDepth(.07);
 assert.ok(inkEdgeWeight(near,far,near,near,near)>.5);
 assert.equal(inkEdgeWeight(far,near,far,far,far),0);
 assert.equal(inkEdgeWeight(near,near+.008,near-.008,near+.008,near-.008),0);
 assert.equal(inkEdgeWeight(near,near-.008,near+.008,near,near),0,'steep slope along one axis is still continuous');
 assert.ok(inkEdgeWeight(near,0,near,near,near)>.5);
 assert.equal(inkEdgeWeight(inkDepth(.019),0,0,0,0),0);
 assert.equal(INK_STYLE.actorAlpha,.65);
});

test('existing ink pass uses exactly one target and two renders across DPR and rotations',async()=>{
 const {makeInkPass}=await import('../../game/ink-pass.mjs');
 let size=[393,852],dpr=1.5,target=null,firstTarget=null,calls=[];
 const renderer={getDrawingBufferSize(v){v.set(...size.map(x=>Math.floor(x*dpr)));},getSize(v){v.set(...size);},setRenderTarget(t){target=t;if(t){firstTarget??=t;assert.equal(t,firstTarget);}},render(scene){calls.push(target);if(!target){const u=scene.children[0].material.uniforms,p=inkSampling(...size,...size.map(x=>Math.floor(x*dpr)));assert.deepEqual(u.stepUV.value.toArray(),[p.xUV,p.yUV]);assert.equal(u.strokeStrength.value,p.strength);}}};
 const draw=makeInkPass(renderer),camera={near:.09,far:160,isPerspectiveCamera:true};
 for(const [w,h,ratio] of [[393,852,1.5],[852,393,1.25],[852,393,1.25],[393,852,1]]){
  size=[w,h];dpr=ratio;calls=[];draw({},camera);assert.deepEqual(calls,[firstTarget,null]);assert.equal(firstTarget.width,Math.floor(w*ratio));assert.equal(firstTarget.height,Math.floor(h*ratio));
 }
});
