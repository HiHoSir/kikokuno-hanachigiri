import {appearance,clips} from './timing.mjs';
const q=s=>document.querySelector(s),hold=q('#hold'),actor=q('#actor');
const buttons=[...document.querySelectorAll('[data-motion]')];
const portraits=['hero','white'].map(n=>({n,view:q(`figure[data-actor="${n}"]`),img:new Image(),frame:-1}));
for(const p of portraits)p.ctx=p.view.querySelector('canvas').getContext('2d',{alpha:false});
let mode='neutral',start=null,token=0;
function paint(t){
 const frames=appearance(mode,t,hold.checked,actor.value);
 for(const p of portraits){
  const frame=frames[p.n];p.view.classList.toggle('is-speaking',frame!==0);
  if(p.frame===frame)continue;
  p.ctx.drawImage(p.img,(frame%4)*460,Math.floor(frame/4)*415,460,415,0,0,460,415);
  p.frame=frame;p.view.dataset.frame=String(frame);
 }
}
function render(now){
 start??=now;
 const t=Math.min(clips[mode].end,now-start);
 paint(t);
 if(t<clips[mode].end&&!hold.checked)token=requestAnimationFrame(render);
}
function replay(key){
 mode=key;start=null;cancelAnimationFrame(token);
 q('#speaker').textContent=clips[mode].name;q('#line').textContent=clips[mode].detail;
 for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.motion===mode));
 if(hold.checked||mode==='neutral')paint(0);else token=requestAnimationFrame(render);
}
try{
 await Promise.all(portraits.map(async p=>{p.img.src=p.n==='hero'?'./hero-hit-r2.webp':'./white-hit-r2.webp';await p.img.decode();}));
 replay('neutral');q('#status').textContent='';
 for(const b of buttons){b.disabled=false;b.addEventListener('click',()=>replay(b.dataset.motion));}
 actor.disabled=hold.disabled=false;
 actor.addEventListener('change',()=>replay(mode));hold.addEventListener('change',()=>replay(mode));
}catch(e){q('#status').textContent='表情を読み込めませんでした。ページを再読み込みしてください。';}
