import {getDoor,returnHref,sceneHref} from '../doors.mjs?v=homes1';

const params=new URLSearchParams(location.search);
const door=getDoor(params.get('door'));
const scene=document.getElementById('scene');
const status=document.getElementById('status');
const exit=document.getElementById('exit');
if (!door){
  status.textContent='村の戸口から室内に入れます。';
} else {
  document.title=door.title+'｜鬼哭の花契り';
  document.getElementById('name').textContent=door.title;
  document.getElementById('description').textContent=door.note;
  exit.href=returnHref(door.id);
  const frame=document.createElement('iframe');
  frame.title=door.title+'の歩行・会話画面';
  frame.src=sceneHref(door.id,params.has('qa'));
  const trimStudyNavigation=async()=>{
    const content=frame.contentDocument;
    if(!content?.querySelector('#game'))return;
    // Same-origin studies are loaded in a full interactive viewport. Keep their
    // own canvas, shop dialogs, confirmations and accessibility, but remove
    // destinations and variant selectors which aren't doors in this village.
    const css=content.createElement('style');
    css.textContent='.brand,#picks,.next-shop,header nav a{display:none!important}.bar,header{justify-content:flex-end!important;pointer-events:none}.toggles,header nav{pointer-events:auto}#action{white-space:nowrap;font-size:12px}';
    content.head.append(css);
    content.title=door.title+'｜鬼哭の花契り';
    // The imported room modules await their atlases before wiring the controls;
    // iframe load is not a reliable signal that top-level awaits have settled.
    const game=content.querySelector('#game');
    for(let n=0;n<180&&game.width===300;n++)await new Promise(requestAnimationFrame);
    if(door.scene.startsWith('home-study/')) content.querySelector('#view')?.click();
    if(door.kind==='inn'){
      if(scene.clientWidth>scene.clientHeight) content.querySelector('#zoom')?.click();
      const speaker=content.querySelector('#who');
      if(speaker){
        const retitle=()=>{if(speaker.textContent==='こもれびの宿')speaker.textContent=door.title;};
        new MutationObserver(retitle).observe(speaker,{childList:true});
        retitle();
      }
    }
    status.hidden=true;
    scene.dataset.door=door.id;
  };
  frame.addEventListener('load',trimStudyNavigation);
  scene.append(frame);
}
