// Compile and exercise the new production foreground shaders on a small
// deterministic scene, without altering the game or requiring a test map.
import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
const base=process.env.MAP_TEST_URL||'http://127.0.0.1:8765/classic.html';
const entry=new URL('game/debug.html',base).href;
for(const [name,type] of [['chromium',chromium],['webkit',webkit]]){
 const browser=await type.launch(name==='chromium'?{args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']}:{});
 const page=await browser.newPage({viewport:{width:393,height:852},isMobile:true,hasTouch:true,deviceScaleFactor:3});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/WebGLProgram|shader error|ERROR: 0:/i.test(m.text()))errors.push(m.text());});
 try{
  await page.goto(entry);
  const result=await page.evaluate(async()=>{
   const T=await import(new URL('./assets/three.mjs',location.href).href);
   const {createObjectFade}=await import(new URL('./foreground-clearance.mjs',location.href).href);
   const {regionalWoodland}=await import(new URL('./sawane-regional-tree.mjs',location.href).href);
   const canvas=document.createElement('canvas'),context=canvas.getContext('webgl2',{antialias:false,preserveDrawingBuffer:true});
   if(!context)return {skipped:'WebGL2 context unavailable'};
   const renderer=new T.WebGLRenderer({canvas,context,antialias:false,preserveDrawingBuffer:true});renderer.setSize(64,64,false);
   const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,20);cam.position.set(0,0,5);cam.lookAt(0,0,0);
   const plane=(color,z,opts={})=>{const m=new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({color,...opts}));m.position.z=z;scene.add(m);return m;};
   plane(0x0000ff,-.8);
   const front=plane(0xff0000,0),back=plane(0xff0000,-.2),fadeFront=createObjectFade(front),fadeBack=createObjectFade(back);
   const pixel=()=>{renderer.render(scene,cam);const p=new Uint8Array(4);context.readPixels(32,32,1,1,context.RGBA,context.UNSIGNED_BYTE,p);return Array.from(p);};
   fadeFront(.46);fadeBack(.46);const once=pixel();fadeFront(1);fadeBack(1);const restored=pixel();
   front.visible=back.visible=false;
   const map=new T.DataTexture(new Uint8Array([0,255,0,204]),1,1);map.needsUpdate=true;
   const cut=plane(0xffffff,.1,{map,alphaTest:.7});createObjectFade(cut)(.46);const tested=pixel();
   const forestScene=new T.Scene(),treeCam=new T.PerspectiveCamera(52,1,.09,50);treeCam.position.set(0,3,9);treeCam.lookAt(0,1,0);
   const atlas=new T.DataTexture(new Uint8Array([0,255,0,255]),1,1);atlas.needsUpdate=true;
   const tree={kind:'maple',x:0,y:0,z:5,sx:4,sy:4,sz:4,angle:0,tone:1};
   const grove=regionalWoodland([tree,{...tree,x:28}],{middle:atlas,cedar:atlas},'smoke');forestScene.add(grove);
   const main=grove.children[0];main.userData.canopyCameraFacing.value=1;main.userData.updateOccludingCanopy(new T.Vector3(0,1,0),treeCam.position);
   renderer.render(forestScene,treeCam);
   const selected=main.getObjectByName(main.name+'-fade-color').geometry.drawRange.count;
   renderer.dispose();return {once,restored,tested,selected,total:main.geometry.index.count};
  });
  if(result.skipped){console.log(name+' foreground browser smoke: '+result.skipped);continue;}
  assert.ok(result.once[0]>90&&result.once[0]<145&&result.once[2]>100&&result.once[2]<165,JSON.stringify(result));
  assert.ok(result.restored[0]>240&&result.restored[2]<15,JSON.stringify(result));
  assert.ok(result.tested[1]>40&&result.tested[2]>90,JSON.stringify(result));
  assert.ok(result.selected>0&&result.selected<result.total,JSON.stringify(result));
  assert.deepEqual(errors,[],name+' foreground shader errors');
  console.log(name+' foreground browser smoke: '+JSON.stringify(result));
 }finally{await browser.close();}
}
