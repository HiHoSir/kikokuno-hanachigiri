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
export function chooseDialoguePlacement(view,panel,subjects,previous='bottom'){
 const width=view.width,height=view.height,w=Math.min(width,panel.width),h=Math.min(height,panel.height),left=(width-w)/2;
 const bottomGap=width>height?14:96;
 const options={top:{left,right:left+w,top:12,bottom:12+h},bottom:{left,right:left+w,top:height-bottomGap-h,bottom:height-bottomGap}};
 const cost=which=>subjects.reduce((sum,s)=>sum+intersection(options[which],s),0);
 const other=previous==='top'?'bottom':'top';
 // Keep the current edge if comparable to avoid flickering as the camera settles.
 return cost(previous)<=cost(other)+Math.max(0,w*h*.015)?previous:other;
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
const panelSizes=new WeakMap();
function readPanelSize(panel){
 let entry=panelSizes.get(panel);
 if(!entry){entry={width:panel.offsetWidth,height:panel.offsetHeight};panelSizes.set(panel,entry);if(typeof ResizeObserver==='function')new ResizeObserver(()=>{entry.width=panel.offsetWidth;entry.height=panel.offsetHeight;}).observe(panel);}
 if(!entry.width||!entry.height){entry.width=panel.offsetWidth;entry.height=panel.offsetHeight;}
 return entry;
}
// Measurement only on panel resize. Re-evaluate geometry as the existing camera follows,
// but do not write styles unless the chosen edge actually changes.
export function placeDialogue(panel,view,camera,subjects,vector){
 if(panel.hidden)return;
 const size={width:view.clientWidth,height:view.clientHeight};
 if(!size.width||!size.height)return;
 camera.updateMatrixWorld();
 const rects=subjects.filter(Boolean).map(p=>dialogueSubjectBounds(camera,p,size,vector)).filter(Boolean);
 const selected=chooseDialoguePlacement(size,readPanelSize(panel),rects,panel.dataset.placement||'bottom');
 if(panel.dataset.placement!==selected)panel.dataset.placement=selected;
 // QA-only screenshot geometry; the retail frame does not read layout here.
 if(panel.ownerDocument.defaultView.location.search.includes('qa=1')){const o=view.getBoundingClientRect(),b=panel.getBoundingClientRect(),bounds={left:b.left-o.left,right:b.right-o.left,top:b.top-o.top,bottom:b.bottom-o.top};panel.dataset.subjectOverlap=String(Math.round(rects.reduce((sum,r)=>sum+intersection(bounds,r),0)));}
}
