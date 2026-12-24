// Render production ground and canopy materials against the pre-optimization
// weighted blend, with varying paint/forest weights and surface inclinations.
import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
const entry=new URL('game/debug.html',process.env.MAP_TEST_URL||'http://127.0.0.1:8765/classic.html').href;
for(const [name,type] of [['chromium',chromium],['webkit',webkit]]){
 const browser=await type.launch(name==='chromium'?{args:['--use-angle=swiftshader','--enable-unsafe-swiftshader'] }:{});
 const page=await browser.newPage({viewport:{width:393,height:852},isMobile:true,hasTouch:true,deviceScaleFactor:3});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error'&&/WebGLProgram|shader error|ERROR: 0:/i.test(m.text()))errors.push(m.text());});
 try{
  await page.goto(entry);
  const result=await page.evaluate(async()=>{
   const T=await import(new URL('./assets/three.mjs',location.href).href);
   const {groundFinishMaterial}=await import(new URL('./sawane-ground-finish.mjs?v=terrainWork1',location.href).href);
   const {canopyFinishMaterial}=await import(new URL('./natural-forest.mjs?v=terrainWork1',location.href).href);
   const {maps,loadMaterials}=await import(new URL('./materials.mjs?v=naturalForest1',location.href).href);
   await loadMaterials();
   if(!['grassmat','pathmat','forestmat','canopymat'].every(k=>maps[k]?.tx))throw Error('Production terrain textures missing');
   const canvas=document.createElement('canvas'),gl=canvas.getContext('webgl2',{antialias:false,preserveDrawingBuffer:true});
   if(!gl)return {skipped:'WebGL2 context unavailable'};
   const r=new T.WebGLRenderer({canvas,context:gl,antialias:false,preserveDrawingBuffer:true});
   r.setSize(128,128,false);r.outputColorSpace=T.SRGBColorSpace;
   const scene=new T.Scene(),cam=new T.OrthographicCamera(-4,4,4,-4,.1,100);
   const ground=groundFinishMaterial({forest:true}),canopy=canopyFinishMaterial();
   // Reference: same gradients and weights, but never omit endpoint texture reads.
   // Keep the previous weighted triplanar rule, including its near-flat threshold.
   const refGround=groundFinishMaterial({forest:true}),refCanopy=canopyFinishMaterial();
   const reference=(m,kind)=>{
    const original=m.onBeforeCompile;
    m.customProgramCacheKey=()=>kind+'-ungated-reference';
    m.onBeforeCompile=(s,ren)=>{
     original(s,ren);
     s.fragmentShader=s.fragmentShader.replace('if(soilWeight<1.)','').replace('if(soilWeight>0.)','')
      .replace('if(forestWeight>0.){','{').replaceAll('if(w.y>0.)','');
    };
   };
   reference(refGround,'ground');reference(refCanopy,'canopy');
   const rows=[],sample=()=>{
    r.render(scene,cam);const p=new Uint8Array(128*128*4);gl.readPixels(0,0,128,128,gl.RGBA,gl.UNSIGNED_BYTE,p);return p;
   };
   for(const [sx,sz] of [[0,0],[.28,.17],[1.4,.9],[5,2]]){
    // Keep each patch visible and preserve local-coordinate mapping.
    const geo=new T.PlaneGeometry(18,18,8,8);geo.rotateX(-Math.PI/2);
    const pos=geo.attributes.position,colors=[],soils=[],forests=[];
    for(let i=0;i<pos.count;i++){
     const x=pos.getX(i),z=pos.getZ(i);pos.setY(i,x*sx+z*sz);
     colors.push(.46,.54,.32);soils.push(Math.max(0,Math.min(1,(x+4)/8)));
     forests.push(Math.max(0,Math.min(1,(z+4)/8)));
    }
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geo.setAttribute('soilPaint',new T.Float32BufferAttribute(soils,1));
    geo.setAttribute('forestCover',new T.Float32BufferAttribute(forests,1));
    const normal=new T.Vector3(-sx,1,-sz).normalize();
    cam.position.copy(normal).multiplyScalar(30);cam.up.set(0,0,-1);cam.lookAt(0,0,0);
    const mesh=new T.Mesh(geo,ground);scene.add(mesh);
    for(const [label,m,ref] of [['ground',ground,refGround],['canopy',canopy,refCanopy]]){
     mesh.material=ref;const a=sample();mesh.material=m;const b=sample();
     let max=0,total=0;const colors=new Set();
     for(let i=0;i<a.length;i+=4){
      colors.add(b[i]+','+b[i+1]+','+b[i+2]);
      for(let k=0;k<3;k++){const delta=Math.abs(a[i+k]-b[i+k]);max=Math.max(max,delta);total+=delta;}
     }
     rows.push({label,sx,sz,max,mean:total/(128*128*3),colors:colors.size});
    }
    scene.remove(mesh);geo.dispose();
   }
   r.dispose();return {rows};
  });
  if(result.skipped){console.log(name+' terrain browser smoke: '+result.skipped);continue;}
  for(const row of result.rows){assert.ok(row.colors>8,JSON.stringify(row));assert.ok(row.max<=3&&row.mean<.15,JSON.stringify(row));}
  assert.deepEqual(errors,[],name+' terrain shader errors');
  console.log(name+' terrain browser smoke: '+JSON.stringify(result));
 }finally{await browser.close();}
}
