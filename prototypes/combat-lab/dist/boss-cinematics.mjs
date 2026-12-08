// Shared runtime calls this only on the independent boss presentation page.
export function createBossCinematics({layer,video,title,skip,now,onBusy,reduced}){
 let task=null,serial=0,limit=null;
 const clips={
  intro:{url:'./review/guardian-3d/orbit.mp4',label:'石鈴の番人',max:6500},
  enemy:{url:'./review/boss-battle-demo/media/boss-ring.mp4',label:'石鈴の響き',max:5500},
 };
 const visible=()=>onBusy?.();
 function finish(id){
  if(!task||task.id!==id)return;
  const {done,hadFocus}=task;task=null;clearTimeout(limit);
  video.pause();layer.hidden=true;visible();done?.();
  if(hadFocus?.isConnected&&!hadFocus.disabled&&hadFocus.getClientRects().length)hadFocus.focus({preventScroll:true});
 }
 function play(shot,done,manual=false){
  if(task)return false;
  if(reduced()&&!manual){done?.();return false;}
  const clip=clips[shot];if(!clip){done?.();return false;}
  const id=++serial;
  task={id,shot,done,hadFocus:document.activeElement,start:now()};
  layer.dataset.shot=shot;
  title.textContent=clip.label;
  layer.hidden=false;
  video.src=clip.url;video.load();
  const settle=()=>finish(id);
  video.onended=settle;video.onerror=settle;
  limit=setTimeout(settle,clip.max);
  visible();
  if(manual)skip.focus({preventScroll:true});
  video.play().catch(settle);
  return true;
 }
 skip.onclick=()=>{if(task)finish(task.id);};
 return {play,get active(){return task!==null;},get shot(){return task?.shot??'';}};
}
