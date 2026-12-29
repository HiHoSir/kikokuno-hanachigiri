// Opt-in diagnostics only. Never poll the GPU, request extra frames, infer
// device RAM, or report a renderer's most recent pass as total app cost.
const NOOP=Object.freeze({sample(){},snapshot(){return null;},setVisible(){},dispose(){}});
const WINDOW_MS=1000,MAX_INTERVALS=512,MIB=1024*1024;
const validCount=n=>Number.isFinite(n)&&n>=0?n:null;
const positive=n=>Number.isFinite(n)&&n>0;
const empty=Object.freeze({});

function intervals(){
 const samples=new Float64Array(MAX_INTERVALS);let cursor=0,count=0,sum=0;
 return {
  add(dt){if(!positive(dt))return;samples[cursor]=dt;cursor=(cursor+1)%MAX_INTERVALS;count++;sum+=dt;},
  clear(){cursor=count=sum=0;},
  read(){
   if(!count)return {avgMs:null,p90Ms:null};
   // Sort a bounded recent sample only when publishing (~1 Hz), never each frame.
   const sorted=samples.slice(0,Math.min(count,MAX_INTERVALS)).sort();
   return {avgMs:sum/count,p90Ms:sorted[Math.ceil(sorted.length*.9)-1]};
  }
 };
}
function javascriptHeap(clock){
 try{
  const mem=clock?.memory,used=mem?.usedJSHeapSize,limit=mem?.jsHeapSizeLimit;
  if(validCount(used)===null||!positive(limit))return null;
  return {usedBytes:used,limitBytes:limit,percent:used/limit*100};
 }catch{return null;}
}
function rendererCounters(renderer){
 let calls=null,triangles=null,wholeFrame=false;
 return {
  capture(){
   // Capture only the real render at this callback. A later skipped RAF
   // might reset counters before it reaches the one-second publication.
   try{
    const info=renderer?.info,render=info?.render;
    wholeFrame=info?.autoReset===false;
    calls=validCount(render?.calls);triangles=validCount(render?.triangles);
   }catch{calls=triangles=null;wholeFrame=false;}
  },
  read(hasDraw){
   let geometries=null,textures=null;
   try{const mem=renderer?.info?.memory;geometries=validCount(mem?.geometries);textures=validCount(mem?.textures);}catch{}
   return {geometries,textures,calls:hasDraw?calls:null,triangles:hasDraw?triangles:null,wholeFrame};
  },
  clear(){calls=triangles=null;wholeFrame=false;}
 };
}
function estimateShadows(actorShadowActive,targets){
 if(!Array.isArray(targets))return {actorShadowActive,count:null,estimatedBytes:null,unknownCount:null};
 let sum=0,known=0,unknown=0;
 for(const t of targets){
  const w=t?.width,h=t?.height,bpp=t?.bytesPerPixel;
  const bytes=w*h*bpp;
  if(positive(w)&&positive(h)&&positive(bpp)&&positive(bytes)&&Number.isSafeInteger(bytes)){sum+=bytes;known++;}
  else unknown++;
 }
 return {actorShadowActive,count:targets.length,estimatedBytes:known||!targets.length?sum:null,unknownCount:unknown};
}
const decimal=n=>Number.isFinite(n)?n.toFixed(1):'–';
const integer=n=>Number.isFinite(n)?String(n):'–';
function display(s){
 if(!s)return '性能計測中…';
 const heap=s.heap?decimal(s.heap.usedBytes/MIB)+'/'+decimal(s.heap.limitBytes/MIB)+' MiB ('+decimal(s.heap.percent)+'%)':'取得不可';
 const {actorShadowActive,count,estimatedBytes,unknownCount}=s.shadow;
 const actor=actorShadowActive===null?'':'人物影 '+(actorShadowActive?'ON':'OFF')+' / ';
 const targets=estimatedBytes===null?'不明':decimal(estimatedBytes/MIB)+' MiB'+(unknownCount?' +不明'+unknownCount:'');
 const {calls,triangles,geometries,textures,wholeFrame}=s.renderer;
 return [
  '描画 '+decimal(s.draw.fps)+' fps / RAF '+decimal(s.raf.fps),
  '描画間隔 平均 '+decimal(s.draw.avgMs)+' / P90 '+decimal(s.draw.p90Ms)+' ms',
  'JSヒープ '+heap,
  (wholeFrame?'1描画計':'直近パス')+' DC '+integer(calls)+' / 三角形 '+integer(triangles),
  'ジオメトリ '+integer(geometries)+' / テクスチャ '+integer(textures),
  actor+'影RT推定 '+targets+(count===null?'':' ('+count+'面)')
 ].join('\n');
}

/**
 * Creates a small, noninteractive diagnostics overlay. Call sample once per
 * outer animation callback, using its RAF timestamp; drawn means the app
 * actually presented a new frame (not the renderer.info.render.frame count).
 * Pass explicit, known shadow target descriptors; unknown bytes remain unknown.
 * Only the latest completed measurement window is exposed via snapshot().
 */
export function createPerformanceHUD({container,renderer,performance:clock=globalThis.performance,enabled=false,comparison=null}={}){
 if(!enabled||!container)return NOOP;
 const doc=container.ownerDocument??globalThis.document;
 if(!doc)return NOOP;
 const hud=doc.createElement('div');
 hud.className='performance-hud';
 hud.setAttribute('data-no-furigana','');
 if(!comparison)hud.setAttribute('aria-hidden','true');
 Object.assign(hud.style,{
  position:'absolute',zIndex:'9',
  top:'max(8px, calc(env(safe-area-inset-top, 0px) + 6px), clamp(8px, calc(30dvh - 30dvw), 135px))',
  left:'max(8px, calc(env(safe-area-inset-left, 0px) + 6px))',
  maxWidth:'calc(100% - 16px)',boxSizing:'border-box',
  padding:'5px 7px',border:'1px solid #e8e1c653',borderRadius:'5px',background:'#152019de',color:'#fbf3d4',
  font:'11px/1.35 system-ui, sans-serif',fontVariantNumeric:'tabular-nums',
  whiteSpace:'pre-wrap',pointerEvents:'none',userSelect:'none',webkitUserSelect:'none',contain:'layout paint style'
 });
 const readout=comparison?doc.createElement('div'):hud;
 let toggleButton=null;
 if(comparison){
  readout.setAttribute('aria-hidden','true');hud.appendChild(readout);
  toggleButton=doc.createElement('button');toggleButton.type='button';toggleButton.className='actor-shadow-toggle';
  Object.assign(toggleButton.style,{position:'static',pointerEvents:'auto',display:'block',width:'100%',padding:'5px 8px',marginTop:'4px',border:'1px solid #daedc5',borderRadius:'4px',background:'#405a43',color:'#fff',font:'inherit',minHeight:'32px',touchAction:'manipulation'});
  toggleButton.setAttribute('aria-label','人物の方向影を切り替える');
  toggleButton.onclick=e=>{e.stopPropagation();comparison.toggle();reset();readout.textContent=display(null);syncToggle();};
  function syncToggle(){const on=comparison.enabled();toggleButton.textContent=on?'山裾の人物影を OFF':'山裾の人物影を ON';toggleButton.setAttribute('aria-pressed',String(on));}
  syncToggle();hud.appendChild(toggleButton);
 }
 readout.textContent=display(null);
 container.appendChild(hud);

 const raf=intervals(),draw=intervals(),counters=rendererCounters(renderer);
 let requestedVisible=true,visible=doc.visibilityState!=='hidden',disposed=false;
 let windowAt=null,lastRAF=null,lastDraw=null,drawFrames=0,rafFrames=0,last=null;
 let shadowTargets=null,actorShadowActive=null;
 hud.hidden=!visible;
 function reset(){
  windowAt=lastRAF=lastDraw=null;drawFrames=rafFrames=0;raf.clear();draw.clear();last=null;
  shadowTargets=null;actorShadowActive=null;counters.clear();
 }
 function reconcileVisibility(){
  if(disposed)return;
  const next=requestedVisible&&doc.visibilityState!=='hidden';
  if(next===visible)return;
  visible=next;hud.hidden=!visible;reset();
  if(visible)readout.textContent=display(null);
 }
 doc.addEventListener?.('visibilitychange',reconcileVisibility);
 function sample(timestamp,options=empty){
  if(disposed||!visible)return;
  const t=timestamp===undefined?clock?.now?.():timestamp;
  if(!Number.isFinite(t))return;
  const drawn=options.drawn!==false;
  if(typeof options.actorShadowActive==='boolean')actorShadowActive=options.actorShadowActive;
  if(drawn&&Array.isArray(options.shadowTargets))shadowTargets=options.shadowTargets;
  else if(drawn&&options.shadowTargets===null)shadowTargets=null;
  if(drawn)counters.capture();
  if(windowAt===null||t<lastRAF){
   windowAt=lastRAF=t;lastDraw=drawn?t:null;rafFrames=drawFrames=0;raf.clear();draw.clear();
   return;
  }
  if(t===lastRAF)return;
  raf.add(t-lastRAF);lastRAF=t;rafFrames++;
  if(drawn){if(lastDraw!==null)draw.add(t-lastDraw);lastDraw=t;drawFrames++;}
  const elapsed=t-windowAt;
  if(elapsed<WINDOW_MS)return;
  last={
   windowMs:elapsed,
   raf:{frames:rafFrames,fps:1000*rafFrames/elapsed,...raf.read()},
   draw:{frames:drawFrames,fps:1000*drawFrames/elapsed,...draw.read()},
   heap:javascriptHeap(clock),
   renderer:counters.read(drawFrames>0),
   shadow:estimateShadows(actorShadowActive,shadowTargets)
  };
  readout.textContent=display(last);
  windowAt=t;drawFrames=rafFrames=0;raf.clear();draw.clear();
  return last;
 }
 return {
  sample,snapshot:()=>last,
  setVisible(on){const next=Boolean(on);if(next!==requestedVisible){requestedVisible=next;reconcileVisibility();}},
  dispose(){if(disposed)return;disposed=true;doc.removeEventListener?.('visibilitychange',reconcileVisibility);hud.remove();reset();}
 };
}
