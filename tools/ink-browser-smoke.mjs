// Production ink shader, checked at real buffer sizes in both browser engines.
import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
const entry=new URL('game/debug.html',process.env.MAP_TEST_URL||'http://127.0.0.1:8765/classic.html').href;
for(const [name,type] of [['chromium',chromium],['webkit',webkit]]){
 const browser=await type.launch(name==='chromium'?{args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']}:{});
 const page=await browser.newPage({viewport:{width:393,height:852},isMobile:true,hasTouch:true,deviceScaleFactor:3});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/WebGLProgram|shader error|ERROR: 0:/i.test(m.text()))errors.push(m.text());});
 try{
  await page.goto(entry);
  const result=await page.evaluate(async()=>{
   const T=await import(new URL('./assets/three.mjs',location.href).href);
   const {makeInkPass}=await import(new URL('./ink-pass.mjs',location.href).href);
   const {renderPixelRatio}=await import(new URL('./ink-style.mjs',location.href).href);
   const canvas=document.createElement('canvas'),context=canvas.getContext('webgl2',{antialias:false,preserveDrawingBuffer:true});
   if(!context)return {skipped:'WebGL2 context unavailable'};
   const r=new T.WebGLRenderer({canvas,context,antialias:false,preserveDrawingBuffer:true});
   const draw=makeInkPass(r),scene=new T.Scene();scene.background=new T.Color(0xffffff);
   const cam=new T.PerspectiveCamera(44,1,.09,160);cam.position.set(0,0,4);cam.lookAt(0,0,0);
   const paper=new T.MeshBasicMaterial({color:0xffffff}),actor=new T.ShaderMaterial({vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(1.,1.,1.,.32);}'});
   const plane=new T.Mesh(new T.PlaneGeometry(20,20),paper);plane.position.x=-10;scene.add(plane);
   const rows=[];
   for(const [w,h] of [[129,192],[192,129]])for(const profile of ['standard','balanced']){
    const ratio=renderPixelRatio(3,profile);r.setPixelRatio(ratio);r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();
    const pixels=()=>{draw(scene,cam);const bw=canvas.width,bh=canvas.height,p=new Uint8Array(12*4);context.readPixels(Math.floor(bw/2)-6,Math.floor(bh/2),12,1,context.RGBA,context.UNSIGNED_BYTE,p);return Array.from({length:12},(_,i)=>p[i*4]);};
    plane.position.x=-10;plane.rotation.y=0;plane.material=paper;const edge=pixels();
    plane.material=actor;const actorEdge=pixels();
    plane.position.x=0;plane.rotation.y=.4;plane.material=paper;const slope=pixels();
    rows.push({w,h,ratio,bw:canvas.width,bh:canvas.height,edge,actorEdge,slope,dark:edge.filter(v=>v<230).length});
   }
   r.dispose();return {rows};
  });
  if(result.skipped){console.log(name+' ink browser smoke: '+result.skipped);continue;}
  for(const row of result.rows){
   assert.equal(row.bw,Math.floor(row.w*row.ratio));assert.equal(row.bh,Math.floor(row.h*row.ratio));
   assert.ok(row.dark>=1&&row.dark<=2,JSON.stringify(row));
   assert.ok(row.actorEdge.every(v=>v>=235),JSON.stringify(row));
   assert.ok(row.slope.every(v=>v>=235),JSON.stringify(row));
   assert.ok(row.edge.slice(7).every(v=>v>=235),JSON.stringify(row));
  }
  assert.deepEqual(errors,[],name+' ink shader errors');
  console.log(name+' ink browser smoke: '+JSON.stringify(result));
 }finally{await browser.close();}
}
