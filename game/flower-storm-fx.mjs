// Shared screen-space sprite painter. No extra canvas, render target, filters,
// or per-particle DOM. The existing battle brush canvas owns its lifetime.
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
const smooth=n=>{const t=clamp(n);return t*t*(3-2*t);};
const rnd=i=>{const n=Math.sin(i*127.1+311.7)*43758.5453;return n-Math.floor(n);};
export const STORM_START=-450,STORM_END=560;
// The whole textured sprite, not just its center, must stay out of the
// projected party envelopes. Fade individuals before they reach a hero;
// never erase a character-shaped hole in the rendered effect.
function spriteExtent(p,aspect){
 const hw=p.size*(p.flip??1)/2,hh=p.size*aspect/2,c=Math.abs(Math.cos(p.angle)),s=Math.abs(Math.sin(p.angle));
 return {rx:hw*c+hh*s+2,ry:hw*s+hh*c+2};
}
function guardGap(x,y,rx,ry,g){
 const dx=Math.max(g.left-x-rx,x-rx-g.right),dy=Math.max(g.top-y-ry,y-ry-g.bottom);
 return Math.max(dx,dy);
}
function keepPetal(p,guards){
 const {rx,ry}=spriteExtent(p,1);
 const gap=Math.min(...guards.map(g=>guardGap(p.x,p.y,rx,ry,g)));
 return {...p,alpha:p.alpha*smooth(gap/12)};
}
function fitStroke(p,guards,w,h,aspect){
 if(!guards.length)return p;
 // Candidate centers at the edges of each protected subject plus the
 // rotated sprite's full extents. Preserve size if there is nearby room;
 // otherwise choose a smaller whole brush stroke in the enemy-side gap.
 const unit=Math.min(w,h);
 let best=null,cost=Infinity;
 for(const turn of [0,-.85,.85])for(const scale of [1,.82,.64,.48,.35,.25]){
  const q={...p,size:p.size*scale,angle:p.angle+turn},{rx,ry}=spriteExtent(q,aspect);
  if(rx*2>w||ry*2>h)continue;
  const xs=[p.x,...guards.flatMap(g=>[g.left-rx-3,g.right+rx+3])];
  const ys=[p.y,...guards.flatMap(g=>[g.top-ry-3,g.bottom+ry+3])];
  for(const cx of xs)for(const cy of ys){
   const x=clamp(cx,rx,w-rx),y=clamp(cy,ry,h-ry);
   if(guards.some(g=>guardGap(x,y,rx,ry,g)<1))continue;
   const score=Math.hypot(x-p.x,y-p.y)+(1-scale)*unit*.22+Math.abs(turn)*unit*.045;
   if(score<cost){cost=score;best={...q,x,y};}
  }
 }
 return best;
}

export function flowerStormCue(state,age){
 if(state.mode!=='heroCast'||state.heroArt!=='flowerStorm'||age<STORM_START||age>=STORM_END)return null;
 const indices=state.acted?state.hitEnemyIndices??[]:state.enemies?state.enemies.flatMap((e,i)=>e.hp>0?[i]:[]):state.enemy>0?[0]:[];
 return indices.length?{age,indices}:null;
}
export function flowerStormLayout({age,points,source,w,h,reduced=false,guards=[],arcAspect=.42}){
 if(age<STORM_START||age>=STORM_END||!points.length)return {petals:[],strokes:[]};
 const unit=Math.min(w,h),time=clamp((age-STORM_START)/(STORM_END-STORM_START));
 const opacity=smooth((age-STORM_START)/180)*(1-smooth((age-220)/340));
 // A normal shared combat camera can crop the edge of a formed enemy,
 // particularly in portrait. Keep the 2D gust legible within the viewport
 // without re-framing the characters.
 const visible=points.map(([x,y])=>[clamp(x,w*.15,w*.85),clamp(y,h*.15,h*.78)]);
 const cx=visible.reduce((n,p)=>n+p[0],0)/visible.length,cy=visible.reduce((n,p)=>n+p[1],0)/visible.length;
 const dx=cx-source[0],dy=cy-source[1],angle=Math.atan2(dy,dx);
 const ex=Math.cos(angle),ey=Math.sin(angle),nx=-ey,ny=ex;
 const span=Math.max(...visible.map(p=>Math.hypot(p[0]-cx,p[1]-cy)),0);
 const width=clamp(unit*.73+span*1.25,unit*.58,Math.max(w,h)*.82);
 const strokes=Array.from({length:reduced?1:3},(_,i)=>{
  const q=reduced?.51:time+i*.13,alpha=opacity*(i===0?.76:.56);
  // The arc's broad painted curl is on its left; position that curl
  // on the opponents, rather than sweeping across the party's backs.
  const travel=width*.10+(q-.38)*width*.20,side=(i-1)*unit*.075;
  return {x:clamp(cx+ex*travel+nx*side,w*.20,w*.78),y:clamp(cy+ey*travel+ny*side,h*.15,h*.78),size:width*(1-i*.15),
   angle:angle+.42+(i-1)*.36+(reduced?0:.36*q),alpha};
 });
 const petals=Array.from({length:reduced?12:48},(_,i)=>{
  const r=rnd(i+1),u=rnd(i+61),v=rnd(i+121),f=rnd(i+181);
  const p=visible[i%visible.length],theta=r*2*Math.PI+(reduced?0:time*(3.6+u*1.5));
  const radius=unit*(.085+u*.31)*(reduced?1:.73+time*.55);
  const sweep=(reduced?0:(time-.40)*unit*.45)+(v-.5)*width*.30;
  const size=unit*(.016+f*.026);
  return {x:p[0]+Math.cos(theta)*radius+ex*sweep,y:p[1]+Math.sin(theta)*radius*.76+ey*sweep,
   size,angle:theta+v*2.3+(reduced?0:time*5*(i%2?-1:1)),alpha:opacity*(.57+.39*r),sprite:i%4,
   flip:.48+.52*Math.abs(Math.cos(theta*1.25))};
 });
 return guards.length?{strokes:strokes.map(p=>fitStroke(p,guards,w,h,arcAspect)).filter(Boolean),petals:petals.map(p=>keepPetal(p,guards))}:{strokes,petals};
}
export function createFlowerStormPainter(){
 // Preload two small compressed textures once. No fetch on the attack frame.
 const arc=new Image(),petals=new Image();
 arc.src=new URL('./assets/fx/flower-storm-arc.webp',import.meta.url).href;
 petals.src=new URL('./assets/fx/flower-storm-petals.webp',import.meta.url).href;
 const ready=img=>img.complete&&img.naturalWidth>0;
 return (ctx,input)=>{
  const layout=flowerStormLayout({...input,arcAspect:ready(arc)?arc.naturalHeight/arc.naturalWidth:.42});
  const draw=(p,img,sx,sw,sh)=>{
   if(!ready(img)||p.alpha<=0)return;
   const h=p.size*sh/sw,w=p.size*(p.flip??1);
   ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle);ctx.globalAlpha=p.alpha;
   ctx.drawImage(img,sx,0,sw,sh,-w/2,-h/2,w,h);ctx.restore();
  };
  if(ready(arc))for(const p of layout.strokes)draw(p,arc,0,arc.naturalWidth,arc.naturalHeight);
  if(ready(petals))for(const p of layout.petals){const cell=petals.naturalWidth/4;draw(p,petals,cell*p.sprite,cell,petals.naturalHeight);}
  return layout.petals.length;
 };
}
