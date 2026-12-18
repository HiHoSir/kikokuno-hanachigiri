const ROOMS=Object.freeze({home:'漁師の家',tea:'湖畔の茶店',inn:'湖畔の宿'});
const styles='.lake-room{position:fixed;inset:0;width:100%;height:100%;height:100dvh;max-width:none;max-height:none;padding:0;margin:0;border:0;box-sizing:border-box;background:#202d28;color:#f4ead0;overflow:hidden;z-index:60}.lake-room[open]{display:grid;grid-template-rows:auto minmax(0,1fr)}.lake-room::backdrop{background:#202d28}.lake-room__bar{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:calc(env(safe-area-inset-top,0px) + 4px) max(8px,env(safe-area-inset-right,0px)) 4px max(8px,env(safe-area-inset-left,0px));min-height:52px;box-sizing:border-box;background:#26362eed}.lake-room__bar button{min-height:44px;padding:0 12px;border:1px solid #aaa27e;border-radius:7px;background:#304237;color:#f4ead0;white-space:nowrap;font:inherit;pointer-events:auto}.lake-room__frame{display:block;width:100%;height:100%;min-height:0;border:0;background:#202d28}';
export function createLakeRooms(host,{readShop,buyDumpling,innPrice,rest,onClose}){
 const doc=host.ownerDocument,dlg=doc.createElement('dialog'),bar=doc.createElement('div'),title=doc.createElement('b'),exit=doc.createElement('button'),style=doc.createElement('style');
 style.textContent=styles;dlg.className='lake-room';dlg.setAttribute('aria-label','湖畔の村の建物');bar.className='lake-room__bar';exit.type='button';exit.textContent='村へ戻る';bar.append(title,exit);dlg.append(bar);host.append(style,dlg);
 let id=null,frame=null,prior=null;
 const close=()=>{if(!id)return;const left=id;id=null;frame?.remove();frame=null;if(dlg.open)dlg.close();onClose?.(left);if(prior?.isConnected)prior.focus({preventScroll:true});prior=null;};
 exit.onclick=close;dlg.addEventListener('cancel',e=>{e.preventDefault();close();});dlg.addEventListener('close',close);
 function open(room,{rescueLoss=null}={}){
  if(id||!Object.hasOwn(ROOMS,room))return false;
  prior=doc.activeElement;id=room;
  const label=ROOMS[room];title.textContent=label;
  const f=doc.createElement('iframe');frame=f;f.className='lake-room__frame';f.title=label;
  const stillOpen=()=>frame===f&&id===room;
  const bridge={room};
  if(room==='tea'||room==='inn')bridge.readShop=()=>stillOpen()?readShop():null;
  if(room==='tea')bridge.buyDumpling=()=>stillOpen()?buyDumpling():'店は閉まっています。';
  if(room==='inn')Object.assign(bridge,{price:innPrice,rescueLoss,rest:()=>stillOpen()?rest():'宿は閉まっています。'});
  Object.defineProperty(f,'lakeRoomBridge',{value:Object.freeze(bridge)});
  f.addEventListener('load',()=>{
   if(!stillOpen())return;const inner=f.contentDocument;if(!inner)return;
   inner.title=label;
   inner.addEventListener('keydown',e=>{if(e.key==='Escape'&&!inner.querySelector('dialog[open]')){e.preventDefault();close();}});
  });
  const url=new URL('../prototypes/current/dist/lake-interior-3d/',import.meta.url);url.searchParams.set('live','lake');url.searchParams.set('v','lakeLive3d1');if(new URLSearchParams(doc.defaultView.location.search).has('qa'))url.searchParams.set('qa','1');
  f.src=url.href;dlg.append(f);dlg.showModal();exit.focus({preventScroll:true});return true;
 }
 return {open,close,get active(){return id;}};
}
