// The approved diagram, in centimetres from the left/rear corner.
// The exterior facade stays at z=-8.55; the added depth grows rearward.
import {crossesLine} from './contact-line.mjs?v=contactLine1';
export const SAWANE_HOUSE=Object.freeze({x:8,z:-10.95,w:7.7,d:4.8});
export const SAWANE_ROOM='sawane-home';
export const SAWANE_FRONT=-8.55, SAWANE_LEFT=4.15,SAWANE_PARTITION=6.80;
export const SAWANE_PORCH=Object.freeze({left:SAWANE_PARTITION,right:11.85,near:SAWANE_FRONT+.84,far:SAWANE_FRONT+.07,stairX:8.05,stairHalf:.72});
export const SAWANE_PRIMARY=Object.freeze({key:'primary',x:SAWANE_LEFT+1.29,line:SAWANE_FRONT+.43,halfWidth:.43,returnPoint:{x:SAWANE_LEFT+1.29,z:SAWANE_FRONT+.61}});
export const SAWANE_VERANDA=Object.freeze({key:'veranda',x:SAWANE_LEFT+3.77,line:SAWANE_FRONT+.43,halfWidth:.67,returnPoint:{x:SAWANE_PORCH.stairX,z:SAWANE_FRONT+1.77}});
export const SAWANE_PORTALS=Object.freeze([SAWANE_PRIMARY,SAWANE_VERANDA]);
export const SAWANE_HOUSE_PLOT=Object.freeze({...SAWANE_HOUSE,id:SAWANE_ROOM,title:'沢音の家',door:{x:SAWANE_PRIMARY.x,z:SAWANE_PRIMARY.returnPoint.z-.075,front:SAWANE_FRONT},portals:SAWANE_PORTALS});
export const SAWANE_RAISED=35;
const R=16;
const wallLines=[
 [12,12,265,12,'side'],[265,12,758,12,'side'],
 [12,12,12,468,'side'],[12,468,70,468,'front'],[188,468,265,468,'front'],
 [265,12,265,278,'side'],[265,396,265,468,'side'],
 [265,225,326,225,'side'],[442,225,555,225,'fusuma'],[555,225,758,225,'side'],
 [758,12,758,120,'side'],[758,120,758,225,'sawane-side-window'],[758,225,758,305,'side'],[758,305,758,425,'sawane-side-window'],[758,425,758,468,'side'],
 [265,468,292,468,'front'],[462,468,484,468,'front'],[484,468,608,468,'sawane-shoji'],[618,468,748,468,'sawane-shoji'],[608,468,618,468,'front'],[748,468,758,468,'front']
];
const props=[
 ['sawane-kamado',27,27,120,81,0],['sawane-jar',172,25,66,67,0],['sawane-logs',32,172,58,86,0],['sawane-veg',28,304,57,54,0],
 ['sawane-futon',294,30,183,77,35],['sawane-futon',496,30,183,77,35],['sawane-chest',684,30,56,73,35],
 ['sawane-table',504,298,143,83,35],['sawane-cushion',548,255,50,32,35],['sawane-cushion',654,323,50,32,35],['sawane-cushion',548,385,50,32,35],['sawane-vase',696,236,46,46,35]
];
const inside=(x,z,a,b,c,d)=>x>=a&&x<=c&&z>=b&&z<=d;
// Positive walking spaces: upper room, ground floor, and the two actual
// access aprons. A 12cm contact strip separates each wall/entry footprint.
function clear(x,z){
 if(!Number.isFinite(x)||!Number.isFinite(z))return false;
 const room=inside(x,z,12+R,12+R,758-R,468-R);
 const entry=inside(x,z,70+R,436,188-R,507);
 const shoji=inside(x,z,292+R,436,462-R,500);
 const porch=inside(x,z,265+R,480,770-R,564);
 const stairs=inside(x,z,318+R,548,462-R,640);
 if(!room&&!entry&&!shoji&&!porch&&!stairs)return false;
 if(z<468&&Math.abs(x-265)<R+5&&!(z>=278+R&&z<=396-R))return false;
 if(x>=265&&Math.abs(z-225)<R+5&&!(x>=326+R&&x<=442-R))return false;
 if(z>=468&&z<480&&!entry&&!shoji)return false;
 for(const [id,a,b,w,d] of props){
  // Cushions are low, intentionally traversable floor accessories.
  if(id==='sawane-cushion')continue;
  if(x>a-R&&x<a+w+R&&z>b-R&&z<b+d+R)return false;
 }
 return true;
}
const level=(x,z)=>{
 if(z>=564&&x>=318&&x<=462)return z>=616?5:z>=590?15:25;
 if(x>=265)return 35;
 if(x>=246&&z>=278&&z<=396)return 17;
 return 0;
};
function move(p,dx,dz){
 const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/3));
 for(let i=0;i<n;i++){
  const a=dx/n,b=dz/n;
  if(clear(p.x+a,p.y+b)){p.x+=a;p.y+=b;}
  else if(clear(p.x+a,p.y)){p.x+=a;}
  else if(clear(p.x,p.y+b)){p.y+=b;}
 }
 return p;
}
function path(x,z,X,Z){
 if(!clear(x,z)||!clear(X,Z))return [];
 const direct=(a,b,c,d)=>{const n=Math.max(1,Math.ceil(Math.hypot(c-a,d-b)/4));for(let i=0;i<=n;i++)if(!clear(a+(c-a)*i/n,b+(d-b)*i/n))return false;return true;};
 if(direct(x,z,X,Z))return [[X,Z]];
 const grid=10,queue=[[x,z,[]]],seen=new Set([Math.round(x/grid)+','+Math.round(z/grid)]);
 for(let i=0;i<queue.length&&i<18000;i++){
  const [a,b,steps]=queue[i];
  if(Math.hypot(a-X,b-Z)<30&&direct(a,b,X,Z))return [...steps,[X,Z]];
  for(const [dx,dz] of [[grid,0],[-grid,0],[0,grid],[0,-grid]]){
   const u=a+dx,v=b+dz,k=Math.round(u/grid)+','+Math.round(v/grid);
   if(!seen.has(k)&&direct(a,b,u,v)){seen.add(k);queue.push([u,v,[...steps,[u,v]]]);}
  }
 }
 return [];
}
const floors=[
 ['earth',12,12,253,456,0],['stone',70,468,118,40,0],
 ['base',265,12,493,456,34],['tatami',277,13,480,211,35],['tatami',277,227,480,191,35],
 ['wood',265,418,493,50,35],['wood',246,278,19,118,17],
 ['wood',265,468,505,96,35],['stone',318,564,144,26,25],['stone',318,590,144,26,15],['stone',318,616,144,26,5]
];
export const SAWANE_EXITS=Object.freeze([{key:'primary',line:[86,172,492]},{key:'veranda',line:[334,446,630]}]);
export function sawaneExitKey(from,to){return SAWANE_EXITS.find(({line:[left,right,z]})=>crossesLine(from,to,{x:(left+right)/2,z},[0,1],(right-left)/2))?.key??null;}
export function makeSawanePlan(){
 return {id:SAWANE_ROOM,title:'沢音の家',scale:.01,origin:[385,240],bounds:[0,0,770,642],
  spawn:[129,433],entry:[70,468,118,40],door:[70,188],arrivals:{primary:[129,433],veranda:[377,440]},exit:SAWANE_EXITS[0].line,exits:SAWANE_EXITS,
  clear,move,path,level,floors,walls:wallLines,props,windows:[],staff:[],targets:[
   ['かまど',89,128,'鍋を掛けるかまど。薪で炊事をしていたようだ。'],
   ['水甕',200,112,'沢から汲んだ水を蓄えている。'],
   ['薪',108,215,'暮らしに必要な薪や農具が整えてある。'],
   ['野菜籠',104,336,'畑で採れた野菜が入っている。'],
   ['座卓',477,340,'湯呑みが二つ。穏やかな暮らしが感じられる。'],
   ['布団',385,143,'二人分の布団。よく日に干したようだ。'],
   ['納戸',707,123,'衣類や日用品をしまっている。']
  ]};
}
