const clamp=v=>Math.min(1,Math.max(0,v));
const positions={hero:[.29,.74],white:[.73,.74],enemy:[.50,.47]};
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const ease=u=>{const v=clamp(u);return v*v*(3-2*v);};
export function bossWideSequence(s,now,p){
 if(s.victoryAt!==null)return {shot:'win',p:clamp((now-s.victoryAt)/1730)};
 if(s.mode==='attack'||s.mode==='heroCast')return {shot:s.mode,p};
 if(s.mode==='paper'||s.mode==='spell')return {shot:'spell',p};
 if(s.mode==='guard'||(s.mode==='enemy'&&s.enemyTarget!=='white'))return {shot:'enemy',p};
 if(s.mode==='whiteGuard'||s.mode==='enemy')return {shot:'enemyWhite',p};
 return {shot:s.mode==='lose'?'lose':'idle',p:0};
}
export function paintBossWide(ctx,assets,s,now,p,w,h,reduced){
 const {shot,p:progress}=bossWideSequence(s,now,p);
 const {meta,atlas}=assets,range=meta.shots[shot]??meta.shots.idle;
 const authored=range.times;
 let offset=0;
 if(reduced&&shot==='win')offset=range.count-1;
 else if(!reduced){
  if(authored){while(offset+1<authored.length&&progress>=(authored[offset]+authored[offset+1])/2)offset++;}
  else offset=Math.round(progress*(range.count-1));
 }
 const i=range.start+offset,{tileW,tileH,cols}=meta;
 ctx.drawImage(atlas,(i%cols)*tileW,Math.floor(i/cols)*tileH,tileW,tileH,0,0,w,h);
 if(reduced)return;
 const H=meta.anchors?.hero??positions.hero,W=meta.anchors?.white??positions.white,E=meta.anchors?.enemy??positions.enemy;
 function glow(a,r,col,alpha){
  if(alpha<=0)return;
  const x=a[0]*w,y=a[1]*h,g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,`rgba(${col},${alpha})`);g.addColorStop(1,`rgba(${col},0)`);
  ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);
 }
 if(s.mode==='useItem'){
  const a=s.queueIndex===0?H:W;
  glow(a,.10*h,'187,244,166',.65*ease((p-.2)/.35)*(1-ease((p-.58)/.42)));
 }
 if(s.mode==='heroCast'||s.mode==='spell'||s.mode==='paper'){
  const from=s.mode==='heroCast'?H:W,u=ease((p-.33)/.25),alpha=ease((p-.20)/.19)*(1-ease((p-.72)/.28));
  const a=mix(from,E,u);
  if(s.mode==='paper'&&alpha>0){
   const shape=[[-3,-12],[3,-12],[3,-7],[6,-7],[12,-2],[10,1],[4,-2],[4,3],[8,12],[3,12],[0,6],[-4,12],[-8,12],[-5,4],[-4,-2],[-10,1],[-12,-2],[-6,-7],[-3,-7]];
   ctx.save();ctx.globalAlpha=alpha;ctx.translate(a[0]*w,a[1]*h);ctx.rotate(.38*Math.sin(p*13));
   const k=h/660;ctx.scale(k,k);ctx.beginPath();shape.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle='#fff3de';ctx.fill();ctx.strokeStyle='#977fc4';ctx.lineWidth=2;ctx.stroke();ctx.restore();
  }else glow(a,(.07+.05*u)*h,s.mode==='heroCast'?'255,185,111':'218,188,255',alpha*.65);
 }
 if(['enemy','guard','whiteGuard'].includes(s.mode)){
  const u=ease((p-.26)/.43);
  if(u>0&&u<1){
   ctx.save();ctx.beginPath();ctx.ellipse(E[0]*w,E[1]*h+.12*h,(.045+.39*u)*w,(.026+.12*u)*h,0,0,Math.PI*2);
   ctx.strokeStyle=`rgba(247,206,119,${.68*(1-u)})`;ctx.lineWidth=3;ctx.stroke();ctx.restore();
  }
  if(s.mode==='guard'||s.mode==='whiteGuard')glow(s.mode==='guard'?H:W,.09*h,'172,218,255',.37*ease(p/.36)*(1-ease((p-.61)/.39)));
 }
 if(s.mode==='attack'){
  const a=ease((p-.43)/.05)*(1-ease((p-.52)/.20));glow(E,.085*h,'255,225,151',a*.47);
 }
}
