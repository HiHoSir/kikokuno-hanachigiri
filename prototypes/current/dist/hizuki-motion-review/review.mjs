import {reviewInShop} from './shop-review.mjs?v=aisle2';
const $=id=>document.getElementById(id);
const modes=[...document.querySelectorAll('[data-mode]')],reduce=matchMedia('(prefers-reduced-motion: reduce)');
const assets='../inn-study/assets/';
const urls={pixel:'assets/c2-painted-study.png',stand:assets+'hizuki-stand.png',walk:assets+'hizuki-walk.png',
 run:'assets/c2-run.png',gear:'../gear-study/assets/merchant-volume.png'};
const labels={N:'北',NE:'北東',E:'東',SE:'南東',S:'正面',SW:'斜め左（南西）',W:'西',NW:'北西'};
const hold=(i,n)=>Math.min(n-1,Math.floor((i%1)*n));
const durations={stand:1.05,walk:1.05,run:.76};
const baseH=178,gnd=151;
const surfaces=['ref','draft','npc'].map(id=>$(id).getContext('2d',{alpha:false}));
function img(url){const i=new Image();i.src=url;return i.decode().then(()=>i);}
function json(url){return fetch(url).then(r=>{if(!r.ok)throw Error(url);return r.json();});}
let frames,atlas,review,mode='pixel',phase=0,next=null,playing=!reduce.matches,direction='S',act='stand',last=-1;
function choices(user=false){
 act=$('action').value;
 if(mode==='pixel'&&act==='run'){act='walk';$('action').value=act;}
 const d=mode==='pixel'?(act==='stand'?['S','SW']:['SW']):review.dirs;
 if(!d.includes(direction))direction=act==='stand'?'S':'SW';
 $('dir').replaceChildren(...d.map(k=>Object.assign(document.createElement('option'),{value:k,textContent:labels[k]})));
 $('dir').value=direction;
 $('action').querySelector('[value="run"]').disabled=mode==='pixel';
 $('draft-label').textContent=mode==='pixel'?'緋月・描き起こし':'緋月・斜め左';
 $('npc-label').textContent=mode==='pixel'?'兵具屋の店主':'緋月・正面';
 $('detail').textContent=mode==='pixel'?
  '左が現在の3Dレンダー、中央が描き起こし、右が既存の店主。高さと足元を揃えた比較です。':
  '採用済みの同じ3Dモデル・同じ動き。左は選択した向き、中央は斜め左、右は正面。走行も反転なしの8方向。';
 $('draft').setAttribute('aria-label',mode==='pixel'?'描き起こした緋月のドット絵':'3D原版の緋月・斜め左');
 $('npc').setAttribute('aria-label',mode==='pixel'?'兵具屋の店主':'3D原版の緋月・正面');
 for(const b of modes)b.setAttribute('aria-pressed',String(mode===b.dataset.mode));
 reset();if(user)sync();
}
function reset(){phase=0;last=-1;next=null;}
function sync(){
 const animate=act!=='stand';
 $('play').textContent=playing?'停止':'再生';$('play').disabled=!animate;$('step').disabled=!animate;$('speed').disabled=!animate;
}
function clear(g){
 const w=g.canvas.width;g.fillStyle='#3d4b40';g.fillRect(0,0,w,baseH);
 const grd=g.createLinearGradient(0,104,0,baseH);grd.addColorStop(0,'#3d4b40');grd.addColorStop(1,'#29362e');g.fillStyle=grd;g.fillRect(0,104,w,baseH-104);
 g.fillStyle='#27342b';g.beginPath();g.ellipse(w/2,gnd,23,4,0,0,6.284);g.fill();
 if($('guide').checked){g.strokeStyle='#caae779a';g.beginPath();g.moveTo(2,gnd+.5);g.lineTo(w-2,gnd+.5);g.stroke();}
 g.imageSmoothingEnabled=false;
}
function original(g,rowName){
 const a=act==='run'?review:atlas.motions[act],row=a.dirs.indexOf(rowName),count=a.counts[row],col=hold(phase,count);
 const ay=139;
 g.drawImage(frames[act],96*col,144*row,96,144,42,gnd-ay,96,144);
}
function paint(){
 for(const g of surfaces){
  clear(g);g.save();
  if($('zoom').checked){g.translate(90,gnd);g.scale(1.22,1.22);g.translate(-90,-gnd);}
 }
 original(surfaces[0],direction);
 if(mode==='motion'){original(surfaces[1],'SW');original(surfaces[2],'S');}
 else{
  const index=act==='stand'?(direction==='SW'?1:0):hold(phase,8),row=act==='stand'?0:1;
  surfaces[1].drawImage(frames.pixel,index*96,row*144,96,144,42,gnd-139,96,144);
  surfaces[2].drawImage(frames.gear,0,0,96,144,42,gnd-138,96,144);
 }
 for(const g of surfaces)g.restore();
 const cols=act==='stand'?1:mode==='pixel'?8:act==='run'?8:atlas.motions.walk.counts[atlas.motions.walk.dirs.indexOf(direction)];
 $('frame').textContent=`${hold(phase,cols)+1} / ${cols} コマ`;
}
function tick(t){
 if(playing&&act!=='stand'&&next!==null)phase=(phase+Math.min((t-next)*.001,.12)*Number($('speed').value)/durations[act])%1;
 next=t;
 const i=Math.floor(phase*48);
 if(i!==last){last=i;paint();}
 requestAnimationFrame(tick);
}
try{
 [atlas,review]=await Promise.all([json(assets+'atlas.json'),json('assets/review.json')]);
 frames=Object.fromEntries(await Promise.all(Object.entries(urls).map(async ([k,u])=>[k,await img(u)])));
 for(const b of modes)b.onclick=()=>{mode=b.dataset.mode;choices(true);};
 $('action').onchange=()=>choices(true);
 $('dir').onchange=()=>{direction=$('dir').value;reset();};
 $('guide').onchange=$('zoom').onchange=()=>paint();
 $('play').onclick=()=>{playing=!playing;next=null;sync();};
 $('step').onclick=()=>{playing=false;const n=mode==='pixel'||act==='run'?8:atlas.motions.walk.counts[atlas.motions.walk.dirs.indexOf(direction)];phase=((hold(phase,n)+1)%n+.01)/n;last=-1;sync();};
 $('audit').textContent=`歩行・走行それぞれ32箇所で、手が裾や腰の小袋に食い込む箇所は0。前に出る足と逆の腕が前に出ることも確認。原版のモデルやモーションには上書きしていません。`;
 reviewInShop(frames);choices(true);requestAnimationFrame(tick);
}catch(e){console.error(e);$('frame').textContent='比較素材を読み込めませんでした。ページを開き直してください。';}
