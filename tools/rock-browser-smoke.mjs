// Actual shared rock shader, instance and small-geometry paths in both engines.
import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
const entry=new URL('game/debug.html',process.env.MAP_TEST_URL||'http://127.0.0.1:8765/classic.html').href;
for(const [name,type] of [['chromium',chromium],['webkit',webkit]]){
 const browser=await type.launch(name==='chromium'?{args:['--use-angle=swiftshader','--enable-unsafe-swiftshader'] }:{});
 const page=await browser.newPage({viewport:{width:480,height:320},hasTouch:true,deviceScaleFactor:1});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/WebGLProgram|shader error|ERROR: 0:/i.test(m.text()))errors.push(m.text());});
 try{
  await page.goto(entry);
  const result=await page.evaluate(async()=>{
   const T=await import(new URL('./assets/three.mjs',location.href).href);
   const {loadRockPaint}=await import(new URL('./rock-paint.mjs?v=rockPaint1',location.href).href);
   const {inkRockLibrary,placeLibrary}=await import(new URL('./ink-props.mjs?v=rockPaint1',location.href).href);
   await loadRockPaint();
   const canvas=document.createElement('canvas'),gl=canvas.getContext('webgl2',{antialias:false,preserveDrawingBuffer:true});
   if(!gl)return {skipped:'WebGL2 context unavailable'};
   const r=new T.WebGLRenderer({canvas,context:gl,antialias:false,preserveDrawingBuffer:true});
   r.setSize(480,320,false);
   document.body.replaceChildren(canvas);document.body.style.margin='0';
   const scene=new T.Scene();scene.background=new T.Color(0x879d65);
   const camera=new T.OrthographicCamera(-4.4,4.4,2.93,-2.93,.1,40);camera.position.set(0,5.8,7);camera.lookAt(0,.1,0);
   const plane=new T.Mesh(new T.PlaneGeometry(25,25),new T.MeshBasicMaterial({color:0x879d65}));plane.rotation.x=-Math.PI/2;plane.position.y=-.12;scene.add(plane);
   const sites=['bank','brook','moss'].map((kind,i)=>({kind,x:(i-1)*2.55,y:0,z:-.38,sx:.93,sy:1.08,sz:.88,angle:.28+i*.72,tone:1}));
   for(let i=0;i<15;i++)sites.push({kind:['bank','brook','moss'][i%3],x:-3.3+i*.46,y:0,z:1.15+(i%2)*.26,sx:.14+(i%4)*.022,sy:.17+(i%3)*.035,sz:.13,angle:i*.71});
   const group=placeLibrary(inkRockLibrary(),sites,false,'rock-study');scene.add(group);
   const oldMaterials=group.children.map(o=>o.material);
   const textured=oldMaterials.every(m=>m.customProgramCacheKey()==='weathered-rock-paint-v1');
   const snap=()=>{r.render(scene,camera);const p=new Uint8Array(480*320*4);gl.readPixels(0,0,480,320,gl.RGBA,gl.UNSIGNED_BYTE,p);return p;};
   const painted=snap();
   for(const o of group.children)o.material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
   const flat=snap();group.children.forEach((o,i)=>o.material=oldMaterials[i]);snap();
   let changed=0;const colors=new Set();
   for(let i=0;i<painted.length;i+=4){
    colors.add(painted[i]+','+painted[i+1]+','+painted[i+2]);
    if(Math.abs(painted[i]-flat[i])+Math.abs(painted[i+1]-flat[i+1])+Math.abs(painted[i+2]-flat[i+2])>2)changed++;
   }
   return {textured,changed,colors:colors.size,draws:group.children.length,count:group.children.reduce((n,o)=>n+o.count,0)};
  });
  if(result.skipped){console.log(name+' rock browser smoke: '+result.skipped);continue;}
  assert.equal(result.textured,true);assert.equal(result.count,18);assert.ok(result.draws<=6);
  assert.ok(result.changed>300&&result.colors>100,JSON.stringify(result));
  assert.deepEqual(errors,[],name+' rock shader errors');
  await page.screenshot({path:'test-results/'+name+'-weathered-rocks.png'});
  console.log(name+' rock browser smoke: '+JSON.stringify(result));
 }finally{await browser.close();}
}
