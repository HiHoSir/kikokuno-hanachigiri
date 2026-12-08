import {at,END} from './timing.mjs';
const lines=[
 ['道端の旅人','探してた花なら、この先に咲いてるよ。'],
 ['緋月','えっ、本当に？ ……行こう、白妙！'],
 ['白妙','……ええ。楽しみですね。']
];
const q=s=>document.querySelector(s), play=q('#play'),restart=q('#restart'),exp=q('#expression');
const portraits=['hero','white'].map(n=>({n,view:q(`figure[data-actor="${n}"]`),img:new Image(),frame:-1}));
for(const p of portraits)p.ctx=p.view.querySelector('canvas').getContext('2d',{alpha:false});
const speakers=['','hero','white'];
let time=0,playing=false,last=null,request=0,prior=-1;
function paint(){
 const s=at(time,exp.checked);
 if(s.line!==prior){
  [q('#speaker').textContent,q('#line').textContent]=lines[s.line];
  for(const p of portraits)p.view.classList.toggle('is-speaking',speakers[s.line]===p.n);
  prior=s.line;
 }
 for(const p of portraits){
  const frame=s[p.n];if(p.frame===frame)continue;
  p.ctx.drawImage(p.img,(frame%4)*460,Math.floor(frame/4)*415,460,415,0,0,460,415);
  p.frame=frame;
 }
}
function stop(){playing=false;last=null;cancelAnimationFrame(request);play.textContent=time>=END?'もう一度見る':time>0?'続きから':'会話を再生';}
function tick(now){
 if(!playing)return;
 if(last!==null)time=Math.min(END,time+now-last);
 last=now;paint();
 if(time<END)request=requestAnimationFrame(tick);else stop();
}
function start(reset=false){
 if(reset||time>=END){time=0;paint();}
 playing=true;last=null;play.textContent='一時停止';request=requestAnimationFrame(tick);
}
try{
 await Promise.all(portraits.map(async p=>{p.img.src='./'+p.n+'.webp';await p.img.decode();}));
 paint();q('#status').textContent='';play.disabled=restart.disabled=exp.disabled=false;
 play.addEventListener('click',()=>playing?stop():start());
 restart.addEventListener('click',()=>{stop();start(true);});
 exp.addEventListener('change',paint);
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)stop();});
}catch(e){q('#status').textContent='表情を読み込めませんでした。ページを再読み込みしてください。';}
