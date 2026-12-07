// The authored names and walking marks are from the active 花結び
// data/maps/hozuki-village/residents.json @ ca2720a.  Coordinates are source
// pixels divided by 100.  No source dialogue, images, or quest scripts are used.
const assets=new URL('./assets/',import.meta.url);
const CELL_W=96,CELL_H=144;
const WALK_ROWS=[1,1,2,2,3,3,4,4]; // cardinal actions, keyed to the canonical four-leg route
const TAU=Math.PI*2;
export const TALK_RADIUS=.72;
export const RESIDENT_LAYOUT=[
 {id:'chief',name:'里長',art:'elder',relative:.47,route:[[10.36,6.70]],speed:0,dir:0,
  lines:['おお、緋月。鐘の下まで登ってごらん。桜の向こうに、村じゅうの屋根が見えるぞ。',
         '夕方の鐘が鳴れば、畑の者も手を休める。昔から変わらん、この村の時刻だ。']},
 {id:'satoko',name:'さとこ',art:'walker',relative:.45,route:[[12.28,6.90],[13.20,6.90],[13.20,7.38],[12.28,7.38]],speed:.38,dir:0,
  lines:['緋月さま、聞いて！　橋の真ん中で耳をすますと、川の音にまじって鐘も聞こえるんだよ。',
         'ひと休みなら花見茶屋へ。桜を見ながらお団子を食べるのが、わたしの楽しみ！']},
 {id:'osumi',name:'お澄',art:'grower',relative:.452,route:[[9.48,14.52],[10.36,14.52]],speed:0,dir:0,
  lines:['お帰りなさい、緋月さま。南西の畑の鬼灯も、日に当たるほうから色づいてきましたよ。',
         '朝露のついた鬼灯は、小さな提灯みたいでね。畑へ行くなら、道からでもよく見えます。']},
];
// Compact outdoor-only sheets. The clothing and silhouette come from each
// villager's original character art, not from the inn/tea/gear shop sprites.
const sheets={
 elder:{file:'chief-v2.png',rows:1},
 walker:{file:'satoko-v2.png',rows:5},
 grower:{file:'osumi-v2.png',rows:1},
};
async function loadPixels(url){
 const image=new Image();image.src=url.href;await image.decode();
 const width=image.naturalWidth,height=image.naturalHeight,c=document.createElement('canvas');
 c.width=width;c.height=height;
 const g=c.getContext('2d',{willReadFrequently:true});
 g.drawImage(image,0,0);
 return {width,height,pixels:g.getImageData(0,0,width,height).data};
}
function matchesLayout(sheet,art){
 const columns=8,rows=sheets[art].rows;
 return sheet?.width===columns*CELL_W&&sheet?.height===rows*CELL_H&&sheet.pixels?.length===sheet.width*sheet.height*4;
}
function sharedPose(sheet,relative){
 const cache=new Map(),w=CELL_W,h=CELL_H,ax=48,ay=132;
 return (col,row,nod=0)=>{
  const key=col+64*row+512*nod;
  if(!cache.has(key)){
   let art={w,h,ax,ay,x:col*w,y:row*h,width:sheet.width,pixels:sheet.pixels,relative};
   if(nod){
    // Gently lower head and shoulders, with laid-out feet staying planted.
    // The source and its palette stay the same; cache only the small cell.
    const pixels=new Uint8ClampedArray(w*h*4);
    for(let j=0;j<h;j++){
     const t=Math.max(0,Math.min(1,(99-j)/61)),sy=j-Math.round(nod*t);
     if(sy<0)continue;
     const i=((art.y+sy)*art.width+art.x)*4;
     pixels.set(art.pixels.subarray(i,i+w*4),j*w*4);
    }
    art={...art,x:0,y:0,width:w,pixels};
   }
   cache.set(key,art);
  }
  return cache.get(key);
 };
}
const distance=(p,a)=>Math.hypot(p.x-a.x,p.z-a.z);
const direction=(x,z)=>((Math.round(Math.atan2(x,z)*8/TAU)%8)+8)%8;
const easeGaitTime=.93;

function choosePose(n,player){
 const near=player&&distance(player,n)<1.2;
 const aim=near&&distance(player,n)>.10?direction(player.x-n.x,player.z-n.z):n.dir;
 if(n.walking&&n.art==='walker'){
  const phase=n.stride/(n.speed*easeGaitTime)%1;
  return n.frame(Math.floor(phase*4),WALK_ROWS[n.dir]);
 }
 const nod=n.bow>0&&[0,1,2,6,7].includes(aim)?2*Math.round(3*Math.sin(Math.PI*n.bow/.82)):0;
 return n.frame(aim,0,nod);
}
function approachable(n,p,canStand){
 if(!Number.isFinite(p.u)||!Number.isFinite(p.v))return true;
 // Talk to the person beside the road, never through a wall or across water.
 const d=Math.hypot(p.u-n.u,p.v-n.v);
 const samples=Math.ceil(d/.045);
 for(let i=1;i<samples;i++){
  const t=i/samples;
  if(!canStand(p.u+(n.u-p.u)*t,p.v+(n.v-p.v)*t))return false;
 }
 return true;
}
export async function createResidents({X,Z,floor,canStand},{loadImage=loadPixels}={}){
 const loaded=await Promise.allSettled(Object.entries(sheets).map(async ([art,{file}])=>{
  const image=await loadImage(new URL(file,assets));
  if(!matchesLayout(image,art))throw Error('Unexpected village resident atlas: '+art);
  return [art,image];
 }));
 // One stale image must not break the entire playable map.
 const artByName=new Map(loaded.filter(k=>k.status==='fulfilled').map(k=>k.value));
 const errors=loaded.filter(k=>k.status==='rejected').map(k=>k.reason);
 const actors=RESIDENT_LAYOUT.flatMap(spec=>{
  const sheet=artByName.get(spec.art);
  const [u,v]=spec.route[0];
  if(!sheet||!canStand(u,v))return [];
  const n={...spec,u,v,x:X(u),z:Z(v),foot:floor(u,v),index:1,wait:1.9,hold:0,bow:0,speech:0,stride:0,walking:false,frame:sharedPose(sheet,spec.relative)};
  n.pose=choosePose(n,null);
  return [n];
 });
 function nearest(player,radius=TALK_RADIUS){
  let found=null,dist=radius+1e-7;
  if(!player)return found;
  for(const n of actors){
   const d=distance(player,n);
   if(d<dist&&approachable(n,player,canStand)){dist=d;found=n;}
  }
  return found;
 }
 function interact(player,radius){
  const n=nearest(player,radius);
  if(!n)return null;
  n.hold=2.25;
  n.bow=.82;
  n.walking=false;
  n.pose=choosePose(n,player);
  const text=n.lines[n.speech++%n.lines.length];
  return {id:n.id,name:n.name,text};
 }
 function update(dt,player){
  if(!Number.isFinite(dt)||dt<=0)return false;
  dt=Math.min(dt,.06);
  let changed=false;
  for(const n of actors){
   const old=n.pose;
   n.bow=Math.max(0,n.bow-dt);
   n.hold=Math.max(0,n.hold-dt);n.walking=false;
   if(n.speed&&!n.hold&&(!player||distance(player,n)>.40)){
    n.wait=Math.max(0,n.wait-dt);
    if(!n.wait){
     const [u,v]=n.route[n.index],dx=X(u)-n.x,dz=Z(v)-n.z,d=Math.hypot(dx,dz);
     const travel=Math.min(n.speed*dt,d),f=d?travel/d:1,a=n.u+(u-n.u)*f,b=n.v+(v-n.v)*f;
     if(canStand(a,b)){
      n.u=a;n.v=b;n.x=X(a);n.z=Z(b);n.foot=floor(a,b);n.stride+=travel;
      if(travel>.00001){n.dir=direction(dx,dz);n.walking=true;changed=true;}
      if(d<=travel+.00001){n.index=(n.index+1)%n.route.length;n.wait=n.index===1?2.4:.40;}
     }else{
      // Build edits may alter a walk mark. Freeze and retry instead of
      // teleporting or creating an obstacle in the player's navigation grid.
      n.wait=1.5;
     }
    }
   }
   n.pose=choosePose(n,player);
   changed ||= old!==n.pose;
  }
  return changed;
 }
 return {actors,update,nearest,interact,errors};
}
