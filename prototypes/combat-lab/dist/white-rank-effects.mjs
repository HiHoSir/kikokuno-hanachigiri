import {whiteRankFrames,whiteRankTile,whiteRankPalms} from './white-rank-data.mjs';
const clamp=v=>Math.max(0,Math.min(1,v));
const ease=(a,b,t)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u);};
const cut=[[-2.3,-7],[-2.3,-4],[-4,-4],[-7,-1],[-5.6,1.1],[-2.7,-.8],[-2.9,2.2],[-4,7],[-1.7,7.4],[.1,3.1],[1.4,7.3],[4,7],[2.9,2.1],[2.8,-.8],[5.8,1],[7,-1.2],[4,-4],[2.3,-4],[2.3,-7]];
export function whiteRankFrameAt(elapsed,reduced=false){
 if(reduced)return whiteRankFrames.length-1;
 const f=1+Math.max(0,elapsed)*.03;
 let i=0;while(i<whiteRankFrames.length-1&&f>=(whiteRankFrames[i]+whiteRankFrames[i+1])/2)i++;
 return i;
}
export function whiteRankPapers(ms,index,x,y,k){
 const t=1+ms*.03, fade=ease(16,23,t)*(1-ease(50,63,t));
 if(fade<=0)return [];
 const [px,py]=whiteRankPalms[index];
 const hx=x+k*(px-whiteRankTile.w/2),hy=y+k*(py-whiteRankTile.sole);
 const spread=ease(18,31,t),vanish=ease(47,63,t);
 return [-98,88,119].map((shift,i)=>{
  const u=(t-18-i*2.4)/12;
  const hop=Math.sin(Math.PI*clamp(u))*.66+Math.sin(Math.PI*clamp(u-1.05))*.43;
  const alpha=fade*ease(16+i*2,23+i*2,t);
  return {x:hx+k*(shift*spread*(1-.12*i)+[0,16,-12][i]*vanish),
          y:hy-k*([39,49,12][i]*spread+48*hop+32*vanish),
          scale:(1.42-.16*i)*1.32*k*(.55+.45*spread),angle:-.2+i*.17+.29*Math.sin(t*.28+i),alpha};
 }).filter(p=>p.alpha>0);
}
export function drawWhiteRankPapers(ctx,ms,index,x,y,k){
 for(const p of whiteRankPapers(ms,index,x,y,k)){
  ctx.save();ctx.globalAlpha=p.alpha;
  ctx.translate(p.x,p.y);ctx.rotate(p.angle);ctx.scale(p.scale,p.scale);
  ctx.beginPath();cut.forEach(([u,v],i)=>i?ctx.lineTo(u,v):ctx.moveTo(u,v));ctx.closePath();
  ctx.fillStyle='#fff7db';ctx.fill();ctx.lineWidth=.68;ctx.strokeStyle='#795b9c';ctx.stroke();
  ctx.beginPath();ctx.moveTo(-.7,-1);ctx.lineTo(.45,.4);ctx.lineTo(-.35,1.3);ctx.strokeStyle='#b48057';ctx.stroke();
  ctx.restore();
  ctx.save();ctx.globalAlpha=.65*p.alpha;ctx.fillStyle='#f3d793';
  for(const [dx,dy] of [[12,-7],[-15,11]]){
   const cx=p.x+k*dx,cy=p.y+k*dy,r=2.4*k;
   ctx.beginPath();ctx.moveTo(cx,cy-r);ctx.lineTo(cx+r*.26,cy-r*.23);ctx.lineTo(cx+r,cy);ctx.lineTo(cx+r*.26,cy+r*.23);ctx.lineTo(cx,cy+r);ctx.lineTo(cx-r*.26,cy+r*.23);ctx.lineTo(cx-r,cy);ctx.lineTo(cx-r*.26,cy-r*.23);ctx.closePath();ctx.fill();
  }
  ctx.restore();
 }
}
