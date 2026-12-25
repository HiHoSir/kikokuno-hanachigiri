// Shared dialogue lifetime and screen-space placement; no map or camera changes.
export function createDialogue(pages,onEnd=null,locked=false){
 if(!Array.isArray(pages)||!pages.length)throw Error('Dialogue needs at least one page');
 return {pages,i:0,onEnd,locked};
}
export function advanceDialogue(talk){
 if(!talk)return null;
 if(talk.i+1>=talk.pages.length)return null;
 talk.i++;return talk;
}
export const dialogueHint=talk=>talk&&talk.i===talk.pages.length-1?'閉じる':'次へ';
// Battle framing contract: statNames1 (d41acf6). This rectangle is passed
// to the perspective camera, so changing it is a camera change.
export function battleViewport(width,height){
 width=Math.max(1,Math.round(width));height=Math.max(1,Math.round(height));
 if(width>height){
  const w=Math.min(width-1,Math.max(Math.round(width*.28),Math.min(252,Math.round(width*.36))));
  return {side:'left',scene:{x:w,y:0,width:width-w,height},hud:{x:0,y:0,width:w,height}};
 }
 const h=Math.min(height-1,Math.max(Math.round(height*.30),Math.min(260,Math.round(height*.43))));
 return {side:'bottom',scene:{x:0,y:0,width,height:height-h},hud:{x:0,y:height-h,width,height:h}};
}
const intersection=(a,b)=>Math.max(0,Math.min(a.right,b.right)-Math.max(a.left,b.left))*Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top));
// Prefer the existing placement only if it does not hide a person. In a
// short landscape viewport even a small overlap is worse than a free side.
export function chooseMeasuredPlacement(options,subjects,previous='bottom'){
 const keys=Object.keys(options);
 if(!keys.length)return 'bottom';
 const costs=Object.fromEntries(keys.map(k=>[k,subjects.reduce((sum,r)=>sum+intersection(options[k],r),0)]));
 if(costs[previous]===0)return previous;
 for(const k of keys)if(costs[k]===0)return k;
 const best=keys.reduce((a,b)=>costs[a]<=costs[b]?a:b);
 return costs[previous]!==undefined&&costs[previous]<=costs[best]+12?previous:best;
}
export function chooseDialoguePlacement(view,panel,subjects,previous='bottom'){
 const width=view.width,height=view.height,w=Math.min(width,panel.width),h=Math.min(height,panel.height),left=(width-w)/2;
 const bottomGap=width>height?14:96;
 const options={top:{left,right:left+w,top:12,bottom:12+h},bottom:{left,right:left+w,top:height-bottomGap-h,bottom:height-bottomGap}};
 if(width>height){
  const side=Math.min(300,width*.34),end=Math.max(12,height-100);
  options.left={left:12,right:12+side,top:12,bottom:end};
  options.right={left:width-12-side,right:width-12,top:12,bottom:end};
 }
 return chooseMeasuredPlacement(options,subjects,previous);
}
export function dialogueSubjectBounds(camera,point,view,vector){
 const {x,y,z,height=1.58,radius=.33}=point;
 const projected=[];
 for(const dx of [-radius,radius])for(const dz of [-radius,radius])for(const dy of [0,height]){
  vector.set(x+dx,y+dy,z+dz).project(camera);
  if(vector.z>=-1&&vector.z<=1)projected.push([(vector.x+1)*view.width/2,(1-vector.y)*view.height/2]);
 }
 if(!projected.length)return null;
 return {left:Math.min(...projected.map(p=>p[0])),right:Math.max(...projected.map(p=>p[0])),top:Math.min(...projected.map(p=>p[1])),bottom:Math.max(...projected.map(p=>p[1]))};
}
const panelLayouts=new WeakMap();
function relativeBounds(view,panel){
 const o=view.getBoundingClientRect(),b=panel.getBoundingClientRect();
 return {left:b.left-o.left,right:b.right-o.left,top:b.top-o.top,bottom:b.bottom-o.top};
}
function readPanelLayouts(panel,view,size){
 // Measure the real CSS boxes (including safe area, ruby and wrapping) only
 // once per dialogue page/orientation. All options are measured synchronously
 // before painting; scroll and placement are restored to avoid flashes.
 const doc=panel.ownerDocument,key=JSON.stringify([size.width,size.height,panel.textContent,doc.documentElement.dataset.furigana,doc.fonts?.status]);
 const cached=panelLayouts.get(panel);if(cached?.key===key)return cached.options;
 const prior=panel.dataset.placement,scroll=panel.scrollTop;
 const keys=size.width>size.height?['top','bottom','left','right']:['top','bottom'];
 const options={};
 for(const k of keys){panel.dataset.placement=k;options[k]=relativeBounds(view,panel);}
 if(prior&&keys.includes(prior))panel.dataset.placement=prior;else panel.dataset.placement='bottom';
 panel.scrollTop=scroll;
 panelLayouts.set(panel,{key,options});return options;
}
// Re-evaluate projected subjects as the existing camera follows, without
// changing the camera or measuring layout on every retail frame.
export function placeDialogue(panel,view,camera,subjects,vector){
 if(panel.hidden)return;
 const size={width:view.clientWidth,height:view.clientHeight};
 if(!size.width||!size.height)return;
 camera.updateMatrixWorld();
 const rects=subjects.filter(Boolean).map(p=>dialogueSubjectBounds(camera,p,size,vector)).filter(Boolean);
 const selected=chooseMeasuredPlacement(readPanelLayouts(panel,view,size),rects,panel.dataset.placement||'bottom');
 if(panel.dataset.placement!==selected)panel.dataset.placement=selected;
 if(panel.ownerDocument.defaultView.location.search.includes('qa=1')){const bounds=relativeBounds(view,panel);panel.dataset.subjectOverlap=String(Math.round(rects.reduce((sum,r)=>sum+intersection(bounds,r),0)));}
}

// A tap on conversation text advances once; a scrolling/dragging gesture never does.
export function bindDialogueTap(panel,advance){
 let start=null;
 panel.addEventListener('pointerdown',e=>{
  start=e.isPrimary!==false&&e.button===0&&!e.target.closest?.('button')?{id:e.pointerId,x:e.clientX,y:e.clientY,scroll:panel.scrollTop}:null;
 });
 panel.addEventListener('pointercancel',()=>{start=null;});
 panel.addEventListener('pointerup',e=>{
  const p=start;start=null;
  if(!p||p.id!==e.pointerId||panel.hidden||Math.hypot(e.clientX-p.x,e.clientY-p.y)>10||Math.abs(panel.scrollTop-p.scroll)>3)return;
  advance();
 });
}
