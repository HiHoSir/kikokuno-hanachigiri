// The approved diagram, in centimetres from the left/rear corner.
// The exterior facade stays at z=-8.55; the added depth grows rearward.
import {crossesLine} from './contact-line.mjs?v=contactLine1';
export const SAWANE_HOUSE=Object.freeze({x:8,z:-10.95,w:7.7,d:4.8});
export const SAWANE_ROOM='sawane-home';
export const SAWANE_FRONT=-8.55, SAWANE_LEFT=4.15,SAWANE_PARTITION=6.80;
export const SAWANE_REAR=SAWANE_FRONT-SAWANE_HOUSE.d;
export const SAWANE_RAISED=35; // centimetres above the dirt-floor datum
const R=16;
const cmX=x=>Math.round((x-SAWANE_LEFT)*100),cmZ=z=>Math.round((z-SAWANE_REAR)*100);
export const SAWANE_OPENINGS=Object.freeze({
 primary:Object.freeze({left:70,right:188}),
 veranda:Object.freeze({left:292,right:462})
});
export const SAWANE_PORCH=Object.freeze({left:SAWANE_PARTITION,right:SAWANE_LEFT+SAWANE_HOUSE.w,near:SAWANE_FRONT+.84,far:SAWANE_FRONT+.07,stairX:8.05,stairHalf:.72});
// Both scenes use one four-tread profile, beginning beyond the board edge.
// The lowest tread is below the interior dirt floor, because the yard slopes.
const stairCount=4,stairDepth=.26,riseCM=12;
const stairEdges=Array.from({length:stairCount+1},(_,i)=>SAWANE_PORCH.near+i*stairDepth);
export const SAWANE_TREADS=Object.freeze(Array.from({length:stairCount},(_,i)=>Object.freeze({
 far:stairEdges[stairCount-1-i],near:stairEdges[stairCount-i],heightCM:SAWANE_RAISED-(stairCount-i)*riseCM,rise:riseCM*.01
})));
const stairLeft=SAWANE_PORCH.stairX-SAWANE_PORCH.stairHalf,stairRight=SAWANE_PORCH.stairX+SAWANE_PORCH.stairHalf;
const stairEnd=cmZ(SAWANE_TREADS[0].near),deckLeft=cmX(SAWANE_PORCH.left),deckRight=cmX(SAWANE_PORCH.right),deckFar=cmZ(SAWANE_PORCH.far),deckNear=cmZ(SAWANE_PORCH.near);
const frontCM=cmZ(SAWANE_FRONT),insideFront=frontCM-12;
const entryApronEnd=frontCM+46,primaryLineCM=frontCM+30;
export const SAWANE_PRIMARY_APRON=Object.freeze({left:SAWANE_LEFT+SAWANE_OPENINGS.primary.left*.01,right:SAWANE_LEFT+SAWANE_OPENINGS.primary.right*.01,far:SAWANE_FRONT,near:SAWANE_REAR+entryApronEnd*.01});
// The yard-facing line crosses the actual doorway apron in both views.
const portal=(key,line,returnPoint)=>{
 const {left,right}=SAWANE_OPENINGS[key],x=SAWANE_LEFT+(left+right)*.005,halfWidth=(right-left)*.005-R*.01;
 return Object.freeze({key,x,line,halfWidth,returnPoint:Object.freeze(returnPoint??{x,z:SAWANE_FRONT+.61})});
};
export const SAWANE_PRIMARY=portal('primary',SAWANE_REAR+primaryLineCM*.01);
export const SAWANE_VERANDA=portal('veranda',SAWANE_FRONT+.43,{x:SAWANE_PORCH.stairX,z:SAWANE_TREADS[0].near+.18});
export const SAWANE_PORTALS=Object.freeze([SAWANE_PRIMARY,SAWANE_VERANDA]);
export const SAWANE_HOUSE_PLOT=Object.freeze({...SAWANE_HOUSE,id:SAWANE_ROOM,title:'沢音の家',door:{x:SAWANE_PRIMARY.x,z:SAWANE_PRIMARY.returnPoint.z-.075,front:SAWANE_FRONT},portals:SAWANE_PORTALS});
export const sawaneDomaDatum=terrain=>terrain(SAWANE_PRIMARY.x,SAWANE_FRONT+.40).y+.025;
// Actual world support relative to the same datum; null denotes real yard.
export function sawaneSupportLevel(x,z){
 const apron=SAWANE_PRIMARY_APRON;
 if(x>=apron.left&&x<=apron.right&&z>=apron.far&&z<=apron.near)return 0;
 if(x>=SAWANE_PORCH.left&&x<=SAWANE_PORCH.right&&z>=SAWANE_PORCH.far&&z<=SAWANE_PORCH.near)return SAWANE_RAISED;
 if(x>=stairLeft&&x<=stairRight)for(const t of SAWANE_TREADS)if(z>t.far&&z<=t.near)return t.heightCM;
 return null;
}
export const SAWANE_SIDE_WINDOWS=Object.freeze([
 {startCM:120,endCM:225,sillCM:101,topCM:178,columns:5,rows:3},
 {startCM:305,endCM:425,sillCM:101,topCM:178,columns:5,rows:3}
].map(Object.freeze));
const eastWallX=cmX(SAWANE_PORCH.right)-12;
const eastWallLines=[];
let eastCursor=12;
for(const w of SAWANE_SIDE_WINDOWS){
 eastWallLines.push([eastWallX,eastCursor,eastWallX,w.startCM,'side']);
 eastWallLines.push([eastWallX,w.startCM,eastWallX,w.endCM,'sawane-side-window']);
 eastCursor=w.endCM;
}
eastWallLines.push([eastWallX,eastCursor,eastWallX,insideFront,'side']);
const wallLines=[
 [12,12,265,12,'side'],[265,12,758,12,'side'],
 [12,12,12,468,'side'],[12,468,70,468,'front'],[188,468,265,468,'front'],
 [265,12,265,278,'side'],[265,396,265,468,'side'],
 [265,225,326,225,'side'],[442,225,555,225,'fusuma'],[555,225,758,225,'side'],
 ...eastWallLines,
 [265,468,292,468,'front'],[462,468,484,468,'front'],[484,468,608,468,'sawane-shoji'],[618,468,748,468,'sawane-shoji'],[608,468,618,468,'front'],[748,468,758,468,'front']
];
const props=[
 ['sawane-kamado',27,27,120,81,0],['sawane-jar',172,25,66,67,0],['sawane-logs',32,172,58,86,0],['sawane-veg',28,304,57,54,0],['sawane-water-bucket',28,390,60,52,0],
 ['sawane-futon',294,30,183,77,35],['sawane-futon',496,30,183,77,35],['sawane-chest',684,30,56,73,35],
 ['sawane-table',504,298,143,83,35],['sawane-cushion',548,255,50,32,35],['sawane-cushion',654,323,50,32,35],['sawane-cushion',548,385,50,32,35],['sawane-vase',696,236,46,46,35]
];
const inside=(x,z,a,b,c,d)=>x>=a&&x<=c&&z>=b&&z<=d;
// Positive walking spaces: upper room, ground floor, and the two actual
// access aprons. A 12cm contact strip separates each wall/entry footprint.
function clear(x,z){
 if(!Number.isFinite(x)||!Number.isFinite(z))return false;
 const room=inside(x,z,12+R,12+R,758-R,468-R);
 const entry=inside(x,z,SAWANE_OPENINGS.primary.left+R,436,SAWANE_OPENINGS.primary.right-R,entryApronEnd);
 const shoji=inside(x,z,SAWANE_OPENINGS.veranda.left+R,436,SAWANE_OPENINGS.veranda.right-R,deckFar+R);
 const porch=inside(x,z,deckLeft+R,frontCM,deckRight-R,deckNear);
 const stairs=inside(x,z,cmX(stairLeft)+R,deckNear-R,cmX(stairRight)-R,stairEnd);
 if(!room&&!entry&&!shoji&&!porch&&!stairs)return false;
 if(z<468&&Math.abs(x-265)<R+5&&!(z>=278+R&&z<=396-R))return false;
 if(x>=265&&Math.abs(z-225)<R+5&&!(x>=326+R&&x<=442-R))return false;
 if(z>=insideFront&&z<frontCM&&!entry&&!shoji)return false;
 for(const [id,a,b,w,d] of props){
  // Cushions are low, intentionally traversable floor accessories.
  if(id==='sawane-cushion')continue;
  if(x>a-R&&x<a+w+R&&z>b-R&&z<b+d+R)return false;
 }
 return true;
}
const level=(x,z)=>{
 if(z>deckNear&&x>=cmX(stairLeft)&&x<=cmX(stairRight)){
  const tread=SAWANE_TREADS.find(t=>z>cmZ(t.far)&&z<=cmZ(t.near));
  if(tread)return tread.heightCM;
 }
 if(x>=deckLeft)return SAWANE_RAISED;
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
 ['earth',12,12,253,456,0],
 ['stone',SAWANE_OPENINGS.primary.left,insideFront,SAWANE_OPENINGS.primary.right-SAWANE_OPENINGS.primary.left,entryApronEnd-insideFront,0],
 ['base',265,12,493,456,SAWANE_RAISED-1],['tatami',277,13,480,211,SAWANE_RAISED],['tatami',277,227,480,191,SAWANE_RAISED],
 ['wood',265,418,493,50,SAWANE_RAISED],['wood',246,278,19,118,17],
 // The wall/threshold throat is not part of the actual 77cm veranda boards.
 ['wood',deckLeft,insideFront,deckRight-deckLeft,deckFar-insideFront,SAWANE_RAISED],
 ['wood',deckLeft,deckFar,deckRight-deckLeft,deckNear-deckFar,SAWANE_RAISED],
 ...SAWANE_TREADS.map(t=>['stone',cmX(stairLeft),cmZ(t.far),cmX(stairRight)-cmX(stairLeft),cmZ(t.near)-cmZ(t.far),t.heightCM])
];
export const SAWANE_EXITS=Object.freeze([
 {key:'primary',line:[SAWANE_OPENINGS.primary.left+R,SAWANE_OPENINGS.primary.right-R,primaryLineCM]},
 {key:'veranda',line:[cmX(stairLeft)+R,cmX(stairRight)-R,stairEnd-10]}
]);
export function sawaneExitKey(from,to){return SAWANE_EXITS.find(({line:[left,right,z]})=>crossesLine(from,to,{x:(left+right)/2,z},[0,1],(right-left)/2))?.key??null;}
export function makeSawanePlan(){
 return {id:SAWANE_ROOM,title:'沢音の家',scale:.01,origin:[385,240],bounds:[0,0,770,stairEnd],
  spawn:[129,433],entry:[SAWANE_OPENINGS.primary.left,insideFront,SAWANE_OPENINGS.primary.right-SAWANE_OPENINGS.primary.left,entryApronEnd-insideFront],door:[SAWANE_OPENINGS.primary.left,SAWANE_OPENINGS.primary.right],arrivals:{primary:[129,433],veranda:[377,440]},exit:SAWANE_EXITS[0].line,exits:SAWANE_EXITS,
  clear,move,path,level,floors,walls:wallLines,props,windows:[],sideWindows:SAWANE_SIDE_WINDOWS,stairFloorStart:deckNear,staff:[],targets:[
   ['かまど',89,128,'鍋を掛けるかまど。薪で炊事をしていたようだ。'],
   ['水甕',200,112,'沢から汲んだ水を蓄えている。'],
   ['薪',108,215,'薪と、畑で使う鍬や箒が整えてある。'],
   ['野菜籠',104,336,'畑で採れた大根や茄子、芋が入っている。'],
   ['水汲み桶',107,414,'沢から水を汲むための木の桶。底が少しすり減っている。'],
   ['座卓',477,340,'湯呑みが二つ。茶を淹れて一息つく場所のようだ。'],
   ['布団',385,143,'二人分の布団。よく日に干したようだ。'],
   ['納戸',707,123,'衣類や裁縫道具を大切にしまっている。']
  ]};
}
