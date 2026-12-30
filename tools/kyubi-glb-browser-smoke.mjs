// Real browser decoding and morph playback of the approved GLB, without a game save.
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)('playwright');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN||'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage();
 await page.goto((process.env.KYUBI_BASE||'http://127.0.0.1:8898')+'/game/assets/LICENSE-three.txt');
 const result=await page.evaluate(async()=>{
  const [{GLTFLoader},{prepareKyubiModel,KYUBI_MODEL},T]=await Promise.all([import('/game/assets/gltf/GLTFLoader.mjs'),import('/game/tenyo-kyubi.mjs'),import('/game/assets/three.mjs')]);
  const gltf=await new GLTFLoader().loadAsync('/game/assets/'+KYUBI_MODEL.file);
  const {model,tails,mixer}=prepareKyubiModel(gltf,false);
  const first=tails.map(t=>[...t.morphTargetInfluences]);mixer.update(.8);
  const second=tails.map(t=>[...t.morphTargetInfluences]);model.updateMatrixWorld(true);
  const box=new T.Box3().setFromObject(model,true);
  return {first,second,minY:box.min.y,height:box.max.y-box.min.y};
 });
 assert.equal(result.first.length,9);
 assert.ok(result.first.every((r,i)=>r.some((x,j)=>Math.abs(x-result.second[i][j])>.001)),'every tail morph changes');
 assert.ok(Math.abs(result.minY)<.02&&Math.abs(result.height-2)<.08);
 console.log('Decoded GLB, all nine morph tracks advanced independently; grounded model:',result.minY,'height:',result.height);
}finally{await browser.close();}
