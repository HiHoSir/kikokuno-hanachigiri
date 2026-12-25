import test from 'node:test';
import assert from 'node:assert/strict';
import {createWorldFramePacer} from '../../game/world-frame-pacing.mjs';
const fake=()=>{
 let status=1,issued=0,deleted=0,polls=0;
 const gl={SYNC_GPU_COMMANDS_COMPLETE:2,TIMEOUT_EXPIRED:1,WAIT_FAILED:3,ALREADY_SIGNALED:4,CONDITION_SATISFIED:5,
 fenceSync(){return ++issued;},clientWaitSync(_sync,flags,timeout){assert.equal(flags,0);assert.equal(timeout,0);polls++;return status;},deleteSync(){deleted++;},flush(){},isContextLost(){return false;}};
 return {gl,signal(v){status=v;},get issued(){return issued;},get deleted(){return deleted;},get polls(){return polls;}};
};
test('a slow GPU cannot accumulate world frames, simulation never waits on the GPU',()=>{
 const gpu=fake(),p=createWorldFramePacer(gpu.gl);let draws=0;
 const render=()=>{if(p.ready()){draws++;p.submitted();}};
 render();render();render();
 assert.equal(draws,1);assert.equal(gpu.issued,1);assert.equal(gpu.polls,2);
 gpu.signal(gpu.gl.CONDITION_SATISFIED);render();
 assert.equal(draws,2);assert.equal(gpu.deleted,1);
 p.reset();assert.equal(gpu.deleted,2);assert.equal(p.ready(),true);
});
test('webdriver and CPU fallback remain usable when GPU sync is unavailable or fails',()=>{
 assert.equal(createWorldFramePacer(null).ready(),true);
 const gpu=fake(),p=createWorldFramePacer(gpu.gl);p.submitted();
 gpu.signal(gpu.gl.WAIT_FAILED);assert.equal(p.ready(),true);assert.equal(gpu.deleted,1);
});
