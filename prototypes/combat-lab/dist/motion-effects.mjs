import {actions,castAt,releaseAt,paperAt} from './new-motions.mjs?v=doreiGuardian1';
const clamp=n=>Math.max(0,Math.min(1,n));
const smooth=n=>{n=clamp(n);return n*n*(3-2*n)};
const mix=(a,b,t)=>a+(b-a)*t;
const TAU=Math.PI*2;
function glow(ctx,x,y,r,opacity,colors){
 if(opacity<=0||r<=0)return;
 const g=ctx.createRadialGradient(x,y,0,x,y,r);
 ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=opacity;
 g.addColorStop(0,colors[0]);g.addColorStop(.3,colors[1]);g.addColorStop(1,'transparent');
 ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.restore();
}
export function paintOchrePetal(ctx,x,y,i,size,angle){
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);
 ctx.fillStyle=i%3===0?'#fff3cf':i%3===1?'#f6d7bc':'#ffd4a1';
 ctx.beginPath();ctx.moveTo(0,-size*.9);ctx.quadraticCurveTo(size*.95,-size*.4,0,size);
 ctx.quadraticCurveTo(-size*.73,0,0,-size*.9);ctx.fill();ctx.restore();
}
function doll(ctx,x,y,roll,yaw,scale,a,tint){
 if(a<=0)return;
 ctx.save();ctx.translate(x,y);ctx.rotate(roll);ctx.scale(scale*(.22+.78*Math.abs(Math.cos(yaw))),scale);
 ctx.globalAlpha=a;ctx.beginPath();
 const outline=[[-4,-16],[4,-16],[6,-13],[5,-8],[14,-4],[13,0],[6,-1],[5,5],[10,13],[5,16],[0,9],[-5,16],[-10,13],[-5,5],[-6,-1],[-13,0],[-14,-4],[-5,-8],[-6,-13]];
 for(const [i,[u,v]] of outline.entries())i?ctx.lineTo(u,v):ctx.moveTo(u,v);
 ctx.closePath();ctx.fillStyle=tint??'#fff4db';ctx.fill();
 ctx.save();ctx.clip();ctx.fillStyle=tint?'#9dbd83':'#e4d2a7';ctx.fillRect(0,-16,16,34);ctx.restore();
 ctx.strokeStyle='#917752';ctx.lineWidth=.84;ctx.stroke();
 ctx.fillStyle='#ac5046';ctx.beginPath();ctx.moveTo(0,-5);ctx.lineTo(2.8,-1.7);ctx.lineTo(0,2.2);ctx.lineTo(-2.8,-1.7);ctx.closePath();ctx.fill();
 ctx.restore();
}
function burst(ctx,x,y,d,reduce,strong){
 const a=(1-smooth(d/(strong?430:290)))*smooth((d+12)/34);
 if(a<=0)return;
 const r=strong?72:42;
 glow(ctx,x,y,r,.8*a,['#fff5dd',strong?'#f5aa77':'#f0ce98']);
 if(reduce)return;
 ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=a;
 for(let i=0;i<(strong?13:7);i++){
  const theta=i*2.39996+.33, v=(.33+i%4*.12)*r*(1+d/230);
  paintOchrePetal(ctx,x+Math.cos(theta)*v,y+Math.sin(theta)*v*.67,i,1.9+i%3,theta+d*.013);
 }
 ctx.restore();
}
export function drawMotionEffect(ctx,mode,ms,palm,end,reduce,{tint,noGlow=false,skipImpact=false,scale=1}={}){
 const [hx,hy]=palm,[ex,ey]=end;
 if(mode==='paper'){
  if(ms<releaseAt){
   const a=smooth((ms-467)/145);
   doll(ctx,hx,hy-7*scale,-.49,0,.63*scale,a,tint);
  }else if(ms<paperAt){
   const t=clamp((ms-releaseAt)/(paperAt-releaseAt));
   const x=mix(hx,ex,t),y=mix(hy-7*scale,ey,t)-(reduce?0:40*scale*Math.sin(Math.PI*t));
   if(!noGlow)glow(ctx,x,y,23*scale,.34,['#fff3d3','#ecb573']);
   doll(ctx,x,y,mix(-.46,.37,t)+(reduce?0:.2*Math.sin(TAU*t)),reduce?0:9*t,mix(.68,1.02,t)*scale,1,tint);
  }else if(!skipImpact)burst(ctx,ex,ey,ms-actions.paper.impact,reduce,false);
 }else if(mode==='heroCast'){
  if(ms<castAt){
   const a=smooth((ms-435)/260);
   glow(ctx,hx,hy,28,.69*a,['#fff6db','#eca978']);
   if(!reduce&&a>0){ctx.save();ctx.globalAlpha=a;for(let i=0;i<4;i++){
    const theta=i*TAU/4+ms*.009;
    paintOchrePetal(ctx,hx+Math.cos(theta)*16,hy+Math.sin(theta)*13,i,2+i%2,theta);
   }ctx.restore();}
  }else if(ms<actions.heroCast.impact){
   const t=clamp((ms-castAt)/(actions.heroCast.impact-castAt)),x=mix(hx,ex,t),y=mix(hy,ey,t);
   glow(ctx,x,y,40,.96,['#fff9e4','#f0a477']);
   if(!reduce)for(let i=1;i<=6;i++){const z=Math.max(0,t-i*.055);paintOchrePetal(ctx,mix(hx,ex,z),mix(hy,ey,z)+Math.sin(i*2+t*8)*i*1.6,i,3+i*.19,i+t*6);}
  }else burst(ctx,ex,ey,ms-actions.heroCast.impact,reduce,true);
 }
}
