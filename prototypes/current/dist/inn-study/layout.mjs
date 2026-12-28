export const W=808,H=670,RAD=7.4,STEP=6;
export const rooms=[
 {id:'kiri',name:'桐の間',x:306,y:194,w:146,h:201,side:'south',door:408,text:'桐の間。荷を下ろしてひと息つける、こぢんまりした客間。'},
 {id:'ume',name:'梅の間',x:452,y:194,w:146,h:201,side:'south',door:555,text:'梅の間。ふた組の布団と、梅の意匠の茶器が置かれている。'},
 {id:'kaede',name:'楓の間',x:598,y:194,w:145,h:201,side:'south',door:696,text:'楓の間。障子の向こうから、庭の水音が聞こえる。'}
];
export const lobby=[95,232,212,122], entry=[119,625,75,28], gardenBox=[95,354,648,272];
export const gardens=[[95,354,150,121],[95,475,648,153]];
export const halls=[[245,353,61,122],[305,395,438,80]];
export const staffSpot={x:149,y:274,radius:6};
export const desk=[108,287,85,22], tree=[703,537,13], pond=[491,548,96,47];
export const pathStones=[[151,612],[166,593],[149,574],[151,553],[165,541],[150,525],[151,507],[162,492],[147,477],[156,459],[151,441],[163,426],[150,413],[155,397],[150,382]];
export const pondOutline=[[397,542],[408,521],[432,506],[469,503],[521,502],[554,508],[577,525],[585,546],[578,572],[556,585],[526,593],[473,592],[435,584],[410,569]];
export const spawn={x:156,y:608,dir:0,dist:0};
export const doorPoint=r=>[r.door,r.y+r.h];
export const doorInside=r=>[r.door,r.y+r.h-22];
// Two 50-unit sliding leaves share a 100-unit bay on separate tracks.
// This trial keeps both leaves stacked on the left; the right half is the passage.
export function slidingBay(r){
 const [x,y]=doorPoint(r), left=x-75, split=x-25, right=x+25;
 return {left,split,right,y,tracks:[y-2.7,y+2.3],width:50,
  leaves:[{track:0,x:left,w:48,closedX:left},{track:1,x:left+1.5,w:48.5,closedX:split+.8}]};
}
export const areas=[lobby,entry,...halls,...gardens,...rooms.map(r=>[r.x,r.y,r.w,r.h])];
export const displayPier=[183,232,244,232,10,'plaster'];
export const walls=[
 [95,232,183,232,10,'shoji'],displayPier,[244,232,306,232,10,'shoji'],[95,232,95,354,9,'side'],[95,354,95,626,9,'cutside'],
 ...rooms.map(r=>[r.x,r.y,r.x+r.w,r.y,10,'shoji']),
 ...rooms.map(r=>[r.x,r.y,r.x,395,9,'side']),
 [743,232,743,395,9,'side'],[743,395,743,626,9,'cutside'],
 [95,353,126,353,7,'rail'],[184,353,245,353,7,'rail'],
 [245,353,245,475,7,'rail'],[245,475,641,475,7,'rail'],[702,475,743,475,7,'rail'],
 [95,626,119,626,8,'low'],[194,626,743,626,8,'low'],
 [119,626,119,653,7,'cutside'],[194,626,194,653,7,'cutside'],
 ...rooms.flatMap(r=>{const b=slidingBay(r);
  return [[r.x,b.y,b.left,b.y,7,'front'],[b.left,b.y,b.split,b.y,7,'fusuma'],[b.right,b.y,r.x+r.w,b.y,7,'front']];
 })
];
export const beds=rooms.map(r=>[r.x+15,r.y+25,43,67]);
export const extraBeds=rooms.slice(1).map(r=>[r.x+65,r.y+25,43,67]);
export const tables=rooms.map(r=>[r.x+16,r.y+r.h-41,41,25]);
export const rack=[239,238,56,19];
export const displayStand=[197,240,31,19];
export const foldingScreen={room:'kaede',points:[[611,344],[626,332],[643,346],[659,335]],height:53};
export const screenFootprint=[610,331,50,16];
export const guestShelf=[315,202,34,10];
export const lanterns=[
 {x:185,y:267,kind:'lobby',size:1.05,r:51},
 {x:258,y:415,kind:'hall',size:1.04,r:58},
 {x:590,y:462,kind:'hall',size:1.02,r:60},
 {x:729,y:446,kind:'hall',size:.96,r:46},
 {x:376,y:547,kind:'garden',size:.91,r:55,pedestal:true},
 {x:650,y:540,kind:'garden',size:.97,r:58,pedestal:true},
 ...rooms.map(r=>({x:r.x+r.w-25,y:r.y+105,kind:r.id,size:1.01,r:56}))
];
const lampBlocks=lanterns.map(l=>{const a=l.pedestal?8:5;return [l.x-a,l.y-a,2*a,2*a];});
export const blocks=[desk,[staffSpot.x-5,staffSpot.y-5,10,10],rack,guestShelf,displayStand,screenFootprint,...beds,...extraBeds,...tables,...lampBlocks,
 ...walls.map(([x,y,u,v,t])=>[Math.min(x,u)-t/2,Math.min(y,v)-t/2,Math.abs(u-x)+t,Math.abs(v-y)+t])];
function inPoly(x,y,p){
 let inside=false;
 for(let i=0,j=p.length-1;i<p.length;j=i++){
 const [a,b]=p[i],[u,v]=p[j];if((b>y)!==(v>y)&&x<(u-a)*(y-b)/(v-b)+a)inside=!inside;
 }
 return inside;
}
function rect(x,y,[a,b,w,h]){return x>=a&&x<=a+w&&y>=b&&y<=b+h}
export function solid(x,y){
 if(!areas.some(r=>rect(x,y,r)))return true;
 if(blocks.some(r=>rect(x,y,r)))return true;
 return inPoly(x,y,pondOutline)||Math.hypot(x-tree[0],(y-tree[1])*1.15)<tree[2];
}
const samples=Array.from({length:12},(_,i)=>[Math.cos(i*Math.PI/6)*RAD,Math.sin(i*Math.PI/6)*RAD]);
export function clear(x,y){return !solid(x,y)&&samples.every(([a,b])=>!solid(x+a,y+b));}
export function move(p,dx,dy){
 const n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/3));let d=0;
 for(let i=0;i<n;i++){
  const sx=dx/n,sy=dy/n;let ox=p.x,oy=p.y;
  if(clear(ox+sx,oy+sy)){p.x+=sx;p.y+=sy;}
  else{if(clear(p.x+sx,p.y))p.x+=sx;if(clear(p.x,p.y+sy))p.y+=sy;}
  d+=Math.hypot(p.x-ox,p.y-oy);
 }
 return d;
}
export function segment(x,y,X,Y) {
 const n=Math.max(1,Math.ceil(Math.hypot(X-x,Y-y)/1.4));
 for(let i=1;i<=n;i++)if(!clear(x+(X-x)*i/n,y+(Y-y)*i/n))return false;
 return true;
}
const grid=new Map(),edges=new Map();
function gridClear(i,j){const k=j*160+i;if(!grid.has(k))grid.set(k,clear(i*STEP,j*STEP));return grid.get(k);}
export function route(x,y,X,Y){
 let qs=(x,y)=>[Math.round(x/STEP),Math.round(y/STEP)], [a,b]=qs(x,y),[c,e]=qs(X,Y),key=(i,j)=>j*160+i;
 if(!gridClear(c,e))return [];
 const first=key(a,b),last=key(c,e),pr=new Map([[first,-1]]),queue=[first];
 for(let cur=0;cur<queue.length&&queue.length<16000;cur++){
  let f=queue[cur];if(f===last){let out=[];while(f!==first){out.push([(f%160)*STEP,Math.floor(f/160)*STEP]);f=pr.get(f);}return out.reverse();}
  let u=f%160,v=Math.floor(f/160);
  for(const [du,dv] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
   const i=u+du,j=v+dv,g=key(i,j);if(pr.has(g)||!gridClear(i,j))continue;
   if(du&&dv&&(!gridClear(i,v)||!gridClear(u,j)))continue;
   if(f===first){if(!segment(x,y,i*STEP,j*STEP))continue;}
   else{const ekey=Math.min(f,g)*20000+Math.max(f,g);if(!edges.has(ekey))edges.set(ekey,segment(u*STEP,v*STEP,i*STEP,j*STEP));if(!edges.get(ekey))continue;}
   pr.set(g,f);queue.push(g);
  }
 }
 return [];
}
export const spots=[
 {x:153,y:324,name:'受付',kind:'desk',text:'いらっしゃいませ。道中、お疲れさまでございました。お部屋は右手の板廊下の奥でございます。'},
 {x:610,y:550,name:'室内庭園',kind:'pond',text:'屋根の下の石庭。足元の砂利と、小さな池の水音が聞こえる。'},
 ...rooms.map(r=>{const [x,y]=doorInside(r);return {x,y,name:r.name,kind:r.id,text:r.text}}),
];

// A prior save may now be within the enlarged pond. Keep the player on the
// nearest safe, connected courtyard floor rather than placing them in water.
export function recoverArrival(x,z){
 if(!Number.isFinite(x)||!Number.isFinite(z))return null;
 if(clear(x,z))return [x,z];
 for(let r=4;r<=100;r+=4)for(let i=0;i<32;i++){
  const a=i*Math.PI/16,X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r;
  if(clear(X,Z)&&route(spawn.x,spawn.y,X,Z).length)return [X,Z];
 }
 return null;
}
export const bounds=[95,194,648,459];
