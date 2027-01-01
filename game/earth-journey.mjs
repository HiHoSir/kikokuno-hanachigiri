import {landEdgeFences,gateWingFences,fenceBlocks} from './local-settlement-boundary.mjs?v=localFences1';
import {EARTH_FIELD_SITE} from './field-settlement.mjs?v=fieldAudit1';
import {markedReach,preciseMarkedReach,markerNear,MARK_REACH} from './interaction-range.mjs?v=fieldAudit1';
import {crossesLine} from './contact-line.mjs?v=contactLine1';
import {clayTerrain,springRadius} from './clay-layout.mjs?v=caveNetwork1';
// The next mainland chapter uses the established world, village and cave
// controls. Metres, X east / Z south, shared height and collision.
export const EARTH_WORLD_GATE=Object.freeze({x:EARTH_FIELD_SITE.north.x,z:EARTH_FIELD_SITE.north.z,r:.85});
export const EARTH_WORLD_RETURN=Object.freeze({x:EARTH_WORLD_GATE.x-EARTH_FIELD_SITE.frame.u*1.8,z:EARTH_WORLD_GATE.z-EARTH_FIELD_SITE.frame.v*1.8});
export const EARTH_ENTRY=Object.freeze({x:0,z:13.6,r:.84});
export const EARTH_START=Object.freeze({x:0,z:12.1});
// World landmarks share coordinates with the actual field terrain.
export const CLAY_WORLD_GATE=Object.freeze({x:38,z:-15,r:.90});
export const CLAY_WORLD_RETURN=Object.freeze({x:38,z:-13.45});
const rear=EARTH_FIELD_SITE.south,dir=EARTH_FIELD_SITE.frame;
export const EARTH_WORLD_NORTH=Object.freeze({x:rear.x,z:rear.z,r:.85});
export const EARTH_WORLD_NORTH_RETURN=Object.freeze({x:rear.x+dir.u*1.55,z:rear.z+dir.v*1.55});
export const EARTH_WORLD_CRACK=Object.freeze({x:48.8,z:-8.15,r:1.4});
export const EARTH_NEXT_GATE=Object.freeze({x:61.5,z:-10,r:.90});
export const EARTH_NEXT_RETURN=Object.freeze({x:59.95,z:-10});
// Chapter exit and the wind region share one untranslated scale and one seam.
export const WEST_REGION_OFFSET=Object.freeze({x:85,z:175});
export const EARTH_WIND_JOIN=Object.freeze({x:EARTH_NEXT_GATE.x+WEST_REGION_OFFSET.x,z:EARTH_NEXT_GATE.z+WEST_REGION_OFFSET.z});
export const EARTH_WIND_START=Object.freeze({x:EARTH_WIND_JOIN.x+1.55,z:EARTH_WIND_JOIN.z});
// Old village mine coordinates retained only as a legacy save landmark.
export const CLAY_GATE=Object.freeze({x:-9.45,z:-10.8,r:.85});
export const CLAY_RETURN=Object.freeze({x:-9.45,z:-9.25});
export const CLAY_ENTRY=Object.freeze({x:0,z:24.5,r:.82});
export const CLAY_START=Object.freeze({x:0,z:22.95});
export const EARTH_EXIT=Object.freeze({x:3.5,z:-25.25,r:.82});
export const EAST_START=Object.freeze({x:0,z:8.8});
export const EAST_ENTRY=Object.freeze({x:0,z:10.3,r:.85});
export const EARTH_RETURN=Object.freeze({x:3.5,z:-23.7});
export const GUARDIAN_AT=Object.freeze({x:0,z:-21.0});
export const GUARDIAN_LOOK=Object.freeze({x:0,z:-14.55,r:1.25});
export const EARTH_CRACK_LOOK=Object.freeze({x:3.5,z:-15.05,r:1.15});
export const CLAY_WORKSITE=Object.freeze({x:-13.7,z:12,r:1.25});
export const CLAY_SITE=Object.freeze({x:-10.35,z:-.75,r:1.12});
export const CLAY_TRACE=Object.freeze({x:8.0,z:-9,r:1.12});
export const EARTH_BOSS='earth-guardian';
// The wide mouth of the deepest room, including both route approaches.
// Membership also handles resuming a save already inside the chamber.
export const guardianArrival=(zone,p,briefed,resolved)=>zone==='clay'&&briefed&&!resolved&&p.z<=-14.55&&Math.abs(p.x)<=6.5;
export const earthBriefedFromSave=slot=>Boolean(slot?.earthBriefed||slot?.earthBell||slot?.earthSeen||slot?.earthResolved);
export const EARTH_BRIEFING_IDS=Object.freeze(['potter','clay-worker']);
export const EARTH_BEFORE_BATTLE_PAGES=[
 ['土鈴の番人','……何をしに来た。'],
 ['緋月','里で使う粘土が採れなくなって、みんなが困っているの。何か知っている？'],
 ['土鈴の番人','……また土か。帰れ！ もう誰もここへ来るな！'],
 ['緋月','待って！ 話を聞かせて！']
];
export const EARTH_AFTER_BATTLE_PAGES=[
 ['土鈴の番人','なんで……。なんで……。なんで……。なんで……。']
];
export const EARTH_DISPLAY_BELL=Object.freeze({x:2.47,z:-2.6});
export const EARTH_BELL_RING_SECONDS=2.6;
// Two supplies on the separate mining and spring routes.
export const CLAY_CACHES=Object.freeze([
 {id:'clay-money',x:9.25,z:13.15,r:1.14,kind:'money'},
 {id:'clay-dumpling',x:-7.9,z:13.1,r:1.16,kind:'item'},
 {id:'clay-water',x:15.9,z:9.2,r:1.16,kind:'item'},
 {id:'clay-brace',x:-15.3,z:13.9,r:1.16,kind:'gear'}
].map(Object.freeze));
export const EARTH_HOUSES=Object.freeze([
 {id:'inn',title:'土鈴の宿',x:-4.75,z:6.3,w:3.8,d:2.6,h:1.97},
 {id:'tea',title:'土鈴の茶店',x:4.8,z:5.55,w:3.25,d:2.15,h:1.94},
 {id:'gear',title:'鉄灯の兵具屋',x:-4.35,z:-2.85,w:3.08,d:2.16,h:1.91}
].map(p=>Object.freeze({...p,door:Object.freeze({x:p.x+p.w*.2,front:p.z+p.d/2+.075,z:p.z+p.d/2+.705})})));
export const EARTH_RESIDENTS=Object.freeze([
 {id:'potter',asset:'mill-keeper',geometryAsset:'fisher-indigo',x:2.55,z:-4.65,r:1.25,yaw:-.68},
 {id:'clay-worker',asset:'dyer-rust',x:-4.65,z:-8.12,r:1.25,yaw:.65},
 {id:'earth-traveller',asset:'fisher-indigo',wardrobe:'inn-traveller',x:3.45,z:-3.65,r:1.2,yaw:-.85},
 {id:'potter-child',asset:'shore-boy',x:2.65,z:2.15,r:1.05,yaw:-.42,child:true}
].map(Object.freeze));
export const WORKSHOPS=Object.freeze([
 {x:4.2,z:-5.10,w:4.45,d:2.50,h:2.12},
 {x:-7.0,z:-14.55,w:3.75,d:2.15,h:1.8}
]);
export const KILNS=Object.freeze([
 {x:7.5,z:-8.8,dx:2.22,dz:-.72,count:4},
 {x:6.45,z:-13.1,dx:2.48,dz:-.73,count:3}
].map(Object.freeze));
export const kilnCenters=bank=>Array.from({length:bank.count},(_,i)=>({x:bank.x+i*bank.dx,z:bank.z+i*bank.dz}));
export const KILN=KILNS[0];
const clamp=t=>Math.max(0,Math.min(1,t)),ease=(a,b,t)=>{const k=clamp((t-a)/(b-a));return k*k*(3-2*k);};
const bell=(x,z,a,b,w,d)=>Math.exp(-(((x-a)/w)**2+((z-b)/d)**2));
function distance(x,z,line){
 let best=Infinity;
 for(let i=1;i<line.length;i++){
  const [a,b]=line[i-1],[u,v]=line[i],dx=u-a,dz=v-b,k=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz));
  best=Math.min(best,Math.hypot(x-a-k*dx,z-b-k*dz));
 }
 return best;
}
const ROAD=[[0,16],[0,11],[-.8,5.6],[.3,0],[1,-6],[3.5,-12],[3.5,-29.0]];
const LEFT_TRAIL=[[1,-6],[-3,-7],[-6.1,-8.2],[-6.5,-12.2]];
const EAST_ROAD=[[0,11],[0,7],[1.8,2],[4,-6],[6,-11]];
const kilnPaths=KILNS.map((bank,i)=>[[i?3.5:1,i?-12:-6],[i?5.0:5.6,i?-11.6:-6.9],...kilnCenters(bank).map(p=>[p.x,p.z+1.55])]);
const paths=[...EARTH_HOUSES.map(p=>[[0,p.door.z+1.0],[p.door.x,p.door.z+1.0],[p.door.x,p.door.front]]),[[1,-6],[4.8,-3.9],[7.5,-3.1]],...kilnPaths];
export const crackCenter=x=>-19.25+.58*Math.sin(x*.59)+.38*Math.cos(x*1.18);
export const crackHalf=x=>2.25+.30*Math.sin(x*.83+1)+.18*Math.cos(x*.37);
export const crackDist=(x,z)=>Math.abs(z-crackCenter(x))-crackHalf(x);
export const isEarthZone=zone=>['earth','clay','earthland'].includes(zone);
export const earthBounds=zone=>zone==='clay'?{w:-18.2,e:18.2,n:-28.2,s:26.8}:zone==='earthland'?{w:-14,e:14,n:-13,s:12.8}:{w:-17,e:17,n:-27,s:16.2};
export function earthTerrain(zone,x,z,restored=false){
 let path,y,wall=0,clay=0,crack=0;
 if(zone==='clay'){
  return clayTerrain(x,z);
 }else if(zone==='earthland'){
  path=distance(x,z,EAST_ROAD);
  wall=5.8*bell(x,z,-11,-3,4.7,10)+4.6*bell(x,z,13,-1,5,12);
  y=.18+.13*Math.sin(x*.38+z*.29)+.14*Math.cos(z*.55)+wall*ease(1,4,path);
  clay=.22+.22*Math.sin(x*.34+z*.28)**2;
 }else{
  path=Math.min(distance(x,z,ROAD),distance(x,z,LEFT_TRAIL),...paths.map(p=>distance(x,z,p)));
  wall=5.5*bell(x,z,-16,-10,5.1,12)+4.25*bell(x,z,16,-14,4.8,11)+3.5*bell(x,z,-15,10,5,9)+2.1*bell(x,z,15,10,5,9);
  y=.28+.17*Math.sin(x*.31+z*.14)+.12*Math.cos(z*.47)+wall*ease(1.2,4.8,path);
  // Pad only the houses and their thresholds; paths remain smooth.
  let pad=0,padY=y;
  for(const p of [...EARTH_HOUSES,...WORKSHOPS,...KILNS.flatMap((p,i)=>kilnCenters(p).map(q=>({...q,w:2.1,d:1.9,h:2,kiln:true,terrace:i})))]){
   const g=Math.max(Math.abs(x-p.x)-p.w/2,Math.abs(z-p.z)-p.d/2);
   const a=1-ease(.35,1.45,g);
   if(a>pad){pad=a;padY=.3+.13*Math.sin(p.x*.31+p.z*.14)+ (p.kiln?.14+.26*Math.floor((p.x-6)/2)+p.terrace*.56:0);}
  }
  y+=(padY-y)*pad;
  crack=restored?0:1-ease(-.20,.31,crackDist(x,z));y-=crack*3.85;
  clay=.38+.25*Math.sin(x*.43-z*.16)**2;

 }
 return {y,path,wall,clay,crack};
}
export function earthTerrainWalkable(zone,x,z,r=.18,restored=false){
 const b=earthBounds(zone);
 if(x<b.w+r||x>b.e-r||z<b.n+r||z>b.s-r)return false;
 for(const [a,c] of [[0,0],[-r,0],[r,0],[0,-r],[0,r]]){
  const X=x+a,Z=z+c,t=earthTerrain(zone,X,Z,restored);
  if(zone==='earth'&&!restored&&(Z<crackCenter(X)||crackDist(X,Z)<.59))return false;
  if(t.wall>2.4&&t.path>2.15)return false;
  if(zone==='clay'&&(t.wall>1.7||springRadius(X,Z)<1.03))return false;
 }
 return true;
}
const frontWing=gateWingFences(EARTH_ENTRY,[0,1],1.35,[4.5,4.5],p=>earthTerrainWalkable('earth',p.x,p.z,.02,true));
const earthFenceCache=new Map();
export function earthLocalFenceSegments(restored=false){
 if(!earthFenceCache.has(restored))earthFenceCache.set(restored,Object.freeze([...landEdgeFences(earthBounds('earth'),['north','south','west','east'],(inside,outside)=>{
  const t=earthTerrain('earth',outside.x,outside.z,restored);
  return earthTerrainWalkable('earth',inside.x,inside.z,.02,restored)&&t.crack<.08&&t.wall<2.4;
 },(x,z)=>earthTerrain('earth',x,z,restored).y),...frontWing]));
 return earthFenceCache.get(restored);
}
export function earthWalkable(zone,x,z,r=.18,restored=false){
 return earthTerrainWalkable(zone,x,z,r,restored)&&(zone!=='earth'||!fenceBlocks(earthLocalFenceSegments(restored),x,z,r));
}
// A pre-fix save may stand inside a visible solid that used to lack a
// collider. Keep all normal saves unchanged; move invalid saves only as far
// as the nearest clear local floor, using the live scene's actual obstacles.
export function earthResumePosition(zone,p,obstacles,restored=false){
 const clear=(x,z)=>earthWalkable(zone,x,z,.18,restored)&&!obstacles?.blocks(x,z,x,z,.16);
 if(clear(p.x,p.z))return p;
 for(let radius=.10;radius<=3.01;radius+=.10){
  const count=Math.max(12,Math.ceil(Math.PI*2*radius/.10));
  for(let i=0;i<count;i++){
   const a=i*Math.PI*2/count,x=p.x+Math.cos(a)*radius,z=p.z+Math.sin(a)*radius;
   if(clear(x,z))return {...p,x,z};
  }
 }
 const start=zone==='clay'?CLAY_START:zone==='earthland'?EAST_START:EARTH_START;
 return {...p,x:start.x,z:start.z};
}
export function walkEarth(zone,p,u,v,len,obstacles,restored=false){
 const n=Math.max(1,Math.ceil(len/.06)),dx=u*len/n,dz=v*len/n,ok=(x,z)=>earthWalkable(zone,x,z,.18,restored)&&!obstacles?.blocks(p.x,p.z,x,z);
 let moved=0;
 for(let i=0;i<n;i++){
  let x=p.x+dx,z=p.z+dz;
  if(!ok(x,z)){if(dx&&ok(x,p.z))z=p.z;else if(dz&&ok(p.x,z))x=p.x;else break;}
  moved+=Math.hypot(x-p.x,z-p.z);p.x=x;p.z=z;
 }
 return moved;
}
const route=(id,at,map,position,through,forward,caption,halfWidth)=>({id,at,map,position,through,forward,caption,label:caption,halfWidth});
export function earthTravelOptions(zone,crossed=false,resolved=false){
 if(!crossed)return [];
 return zone==='world'?[
 route('earth-enter',EARTH_WORLD_GATE,'earth',EARTH_START,[.87,-.48],[0,-1],'土鈴の里',EARTH_FIELD_SITE.north.halfWidth),
 route('clay-enter',CLAY_WORLD_GATE,'clay',CLAY_START,[0,-1],[0,-1],'粘土の洞窟',0.92),
 ...(resolved?[route('earth-north-enter',EARTH_WORLD_NORTH,'earth',EARTH_RETURN,[-dir.u,-dir.v],[0,1],'土鈴の里',rear.halfWidth)]:[])]: 
 zone==='earth'?[route('earth-return',EARTH_ENTRY,'world',EARTH_WORLD_RETURN,[0,1],[-.87,.48],'北東の大陸・フィールド',1.35),
 ...(resolved?[route('earth-east',EARTH_EXIT,'world',EARTH_WORLD_NORTH_RETURN,[0,-1],[dir.u,dir.v],'北東の大陸・フィールド',1.35)]:[])]: 
 zone==='clay'?[route('clay-return',CLAY_ENTRY,'world',CLAY_WORLD_RETURN,[0,1],[0,1],'北東の大陸・フィールド',1.35)]:
 zone==='earthland'&&resolved?[route('earthland-return',EAST_ENTRY,'world',EARTH_NEXT_RETURN,[0,1],[-1,0],'北東の大陸・フィールド',1.25)]:[];
}
// Proximity lookup is retained for tests and landmark previews only.
export function earthTravelAt(zone,p,cross=false,heading=null,crossed=false,resolved=false){
 return earthTravelOptions(zone,crossed,resolved).find(({at,through})=>Math.hypot(p.x-at.x,p.z-at.z)<at.r+(cross?0:.48)&&(!cross||!heading||through[0]*heading[0]+through[1]*heading[1]>.25));
}
export function crossedEarthRoom(from,to){
 return EARTH_HOUSES.find(({door})=>crossesLine(from,to,{x:door.x,z:door.front+.43},[0,-1],.39));
}
export function earthAction(zone,p,resolved=false,face,handled=[],clear){
 const targets=zone==='world'?[{...EARTH_WORLD_CRACK,id:'earth-crack'}]:zone==='earth'?[...EARTH_RESIDENTS, {...EARTH_CRACK_LOOK,id:'earth-crack'}]:
 zone==='clay'?[...(resolved?[{...GUARDIAN_LOOK,id:'earth-guardian'}]:[]),{...CLAY_SITE,id:'clay-site'},{...CLAY_WORKSITE,id:'clay-worksite'}, {...CLAY_TRACE,id:'clay-trace'},...CLAY_CACHES]:[];
 const t=targets.filter(q=>q.asset?(Math.hypot(p.x-q.x,p.z-q.z)<q.r||!!face&&markerNear(p,q,Math.max(q.r,1.60))&&(!clear||clear(p,q))):CLAY_CACHES.includes(q)?(handled.includes(q.id)?Math.hypot(q.x-p.x,q.z-p.z)<q.r:preciseMarkedReach(p,q,MARK_REACH.earth,face,q.r)):markedReach(p,q,zone==='world'?MARK_REACH.world:MARK_REACH.earth,face,q.r,undefined,clear)).sort((a,b)=>Math.hypot(p.x-a.x,p.z-a.z)-Math.hypot(p.x-b.x,p.z-b.z))[0];
 return t?{...t,label:zone==='earth'&&t.asset?'話す':'調べる'}:null;
}
export const earthPages=(id,resolved,seen=false,bell=false)=>({
 potter:resolved?[['陶工','土が戻った！ また器も焼ける。'],['陶工','今度は土鈴も焼こう。大地の精霊に感謝を伝えなくちゃな。']]:[['陶工','この里の器は、山から採れる粘土で作っているんだ。'],['陶工','日々使う器はよく売れてね。今ではあちこちの里から買いに来るんだよ。'],['陶工','困ったことに、最近は洞窟の粘土が石のように固くなっちまった。なぜなのか、さっぱり分からないんだ。'],['陶工','里を出て西の分かれ道から北へ進むと、粘土の洞窟がある。この前も、あの山の奥から妙な音が聞こえてきてね……。']],
 'earth-traveller':resolved?[['旅人','土鈴の音、また聞けるようになったね。旅のよい思い出になりそうだ。']]:[['旅人','湖を渡って、ようやくここまで来られたよ。この里の焼き物を見て回っているんだ。']],
 'clay-worker':resolved?[['土掘りの里人','また採掘を再開できるよ。土を大事に使って、精霊への感謝も忘れないようにしよう。'],['土掘りの里人','泉の西の岩場から斜め奥を見ると、石の花が光ることがあるらしい。']]:[['土掘りの里人','あの洞窟は今も使っている採掘場だ。土が固くなってからは、掘ることさえできなくてね。'],['土掘りの里人','このところ洞窟の奥から、不思議な地鳴りが聞こえてくるんだ。何が起きているのやら。'],['土掘りの里人','このままじゃ窯に運ぶ粘土もなくなっちまう。早くまた採れるようになるといいんだが。'],['土掘りの里人','泉の西の岩場から斜め奥を見ると、石の花が光ることがあるらしい。']],
 'potter-child':resolved?[['里の子供','土鈴を作ってみたいな。精霊さまに、どんな音が届くのかな？']]:[['里の子供','ぼく、器を焼くところを見るのが好きなんだ。でも今は窯の火が消えちゃってるんだよ。']],
 'clay-worksite':resolved?[['緋月','道具も籠もそのままだ。これなら里の人たちも採掘を再開できるね。']]:[['緋月','ツルハシや籠が置いてある。つい最近まで採掘していたみたい。'],['緋月','土が固くなってしまって、作業を続けられなくなったんだね。']],
 'earth-crack':resolved?[['緋月','裂け目がすっかり消えてる。これなら先へ進めるね。']]:[['緋月','道が大きく裂けてる……。ここを通るのは無理そうだ。']],
 'clay-site':resolved?[['緋月','土が柔らかくなってる。これでまた、里で器や土鈴を作れるね。']]:[['緋月','ここが粘土の採掘場所か。土が石みたいに固まってる。これじゃ掘れないね。']],
 'clay-trace':[['緋月','この石にも二枚の花びらの印がある。あの二人も、ここを訪れたんだ。']],
 'earth-guardian':resolved?[['土鈴の番人','土鈴の音に、土への感謝がこもっておる。その心が何より大切なのだ。']]:EARTH_AFTER_BATTLE_PAGES
})[id]??[];
export const EARTH_TRAVELLER_PAGES=[
 ['旅人','この里には、いい焼き物がたくさんあるね。'],
 ['旅人','おや？ これはなんだい？','clay-discovery'],
 ['陶工','これは……土鈴だ。そういえば、ずいぶん長い間、土鈴は作っていなかったな。','clay-bell-look'],
 ['旅人','土鈴？ どんな音がするんだい？','clay-bell-look'],
 ['陶工','昔は土鈴を作り、大地の精霊へ祈りを捧げていたんだ。土の恵みに感謝してな。それがこの里の始まりだった。'],
 ['陶工','売れる器のことばかり考えて、里の始まりを忘れていたよ。大地の恵みがあってこその器なのに。'],
 ['陶工','また土鈴を焼こう。ああ、懐かしいな。どうぞ、鳴らしてみておくれ。','clay-bell-look'],
 ['旅人','……優しい音色だね。','clay-bell']
];
export const EARTH_BOND_PAGES=[
 ['土鈴の番人','……なつかしい。'],
 ['緋月','花結び……大地と人の縁を、もう一度。','flower-bond'],
 ['土鈴の番人','ああ……また土鈴の音が聞けるのだな。嬉しいのう。']
];
