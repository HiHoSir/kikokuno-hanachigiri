// The next mainland chapter uses the established world, village and cave
// controls. Metres, X east / Z south, shared height and collision.
export const EARTH_WORLD_GATE=Object.freeze({x:45,z:-3.2,r:.85});
export const EARTH_WORLD_RETURN=Object.freeze({x:43.4,z:-2.33});
export const EARTH_ENTRY=Object.freeze({x:0,z:13.6,r:.84});
export const EARTH_START=Object.freeze({x:0,z:12.1});
// World landmarks share coordinates with the actual field terrain.
export const CLAY_WORLD_GATE=Object.freeze({x:38,z:-15,r:.90});
export const CLAY_WORLD_RETURN=Object.freeze({x:38,z:-13.45});
export const EARTH_WORLD_NORTH=Object.freeze({x:47.7,z:-10.6,r:.85});
export const EARTH_WORLD_NORTH_RETURN=Object.freeze({x:47.65,z:-12.1});
export const EARTH_WORLD_CRACK=Object.freeze({x:48.8,z:-8.15,r:1.4});
export const EARTH_NEXT_GATE=Object.freeze({x:61.5,z:-10,r:.90});
export const EARTH_NEXT_RETURN=Object.freeze({x:59.95,z:-10});
// Old village mine coordinates retained only as a legacy save landmark.
export const CLAY_GATE=Object.freeze({x:-9.45,z:-10.8,r:.85});
export const CLAY_RETURN=Object.freeze({x:-9.45,z:-9.25});
export const CLAY_ENTRY=Object.freeze({x:0,z:24.5,r:.82});
export const CLAY_START=Object.freeze({x:0,z:22.95});
export const EARTH_EXIT=Object.freeze({x:3.5,z:-25.25,r:.82});
export const EAST_START=Object.freeze({x:0,z:8.8});
export const EAST_ENTRY=Object.freeze({x:0,z:10.3,r:.85});
export const EARTH_RETURN=Object.freeze({x:3.5,z:-23.7});
export const GUARDIAN_AT=Object.freeze({x:0,z:-10.0});
export const GUARDIAN_LOOK=Object.freeze({x:0,z:-3.55,r:1.25});
export const EARTH_CRACK_LOOK=Object.freeze({x:3.5,z:-15.05,r:1.15});
export const CLAY_SITE=Object.freeze({x:-4.65,z:-4.2,r:1.12});
export const CLAY_TRACE=Object.freeze({x:5.4,z:-6.3,r:1.12});
export const EARTH_BOSS='earth-guardian';
// Two optional dead-end galleries: a miner's purse and an emergency ration.
export const CLAY_CACHES=Object.freeze([
 {id:'clay-money',x:5.65,z:13.2,r:1.14,kind:'money'},
 {id:'clay-dumpling',x:-6.15,z:10.55,r:1.16,kind:'item'}
].map(Object.freeze));
export const EARTH_HOUSES=Object.freeze([
 {id:'inn',title:'土鈴の宿',x:-4.75,z:6.3,w:3.8,d:2.6,h:1.97},
 {id:'tea',title:'土鈴の茶店',x:4.8,z:5.55,w:3.25,d:2.15,h:1.94},
 {id:'gear',title:'鉄灯の兵具屋',x:-4.35,z:-2.85,w:3.08,d:2.16,h:1.91}
].map(p=>Object.freeze({...p,door:Object.freeze({x:p.x+p.w*.2,front:p.z+p.d/2+.075,z:p.z+p.d/2+.705})})));
export const EARTH_RESIDENTS=Object.freeze([
 {id:'potter',asset:'mill-keeper',geometryAsset:'fisher-indigo',x:2.55,z:-4.65,r:1.25,yaw:-.68},
 {id:'clay-worker',asset:'dyer-rust',x:-4.65,z:-8.12,r:1.25,yaw:.65},
 {id:'potter-child',asset:'shore-boy',x:2.65,z:2.15,r:1.05,yaw:-.42,child:true}
].map(Object.freeze));
export const WORKSHOPS=Object.freeze([
 {x:4.2,z:-5.10,w:4.45,d:2.50,h:2.12},
 {x:-7.0,z:-14.55,w:3.75,d:2.15,h:1.8}
]);
export const KILN=Object.freeze({x:8.75,z:-7.80,w:3.15,d:4.2});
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
const ROAD=[[0,16],[0,11],[-.8,5.6],[.3,0],[1,-6],[3.5,-12],[3.5,-27]];
const CAVE_ROAD=[[0,26],[0,22],[-1.2,18],[-1.8,14],[-.8,10],[-1.1,6],[-2.5,1],[0,-5],[0,-14]];
const LEFT_TRAIL=[[1,-6],[-3,-7],[-6.1,-8.2],[-6.5,-12.2]];
const EAST_ROAD=[[0,11],[0,7],[1.8,2],[4,-6],[6,-11]];
const paths=[...EARTH_HOUSES.map(p=>[[0,p.door.z+1.0],[p.door.x,p.door.z+1.0],[p.door.x,p.door.front]]),[[1,-6],[4.8,-3.9],[7.5,-3.1]]];
export const crackCenter=x=>-19.25+.58*Math.sin(x*.59)+.38*Math.cos(x*1.18);
export const crackHalf=x=>2.25+.30*Math.sin(x*.83+1)+.18*Math.cos(x*.37);
export const crackDist=(x,z)=>Math.abs(z-crackCenter(x))-crackHalf(x);
export const isEarthZone=zone=>['earth','clay','earthland'].includes(zone);
export const earthBounds=zone=>zone==='clay'?{w:-10.6,e:10.6,n:-16.8,s:26.8}:zone==='earthland'?{w:-14,e:14,n:-13,s:12.8}:{w:-17,e:17,n:-27,s:16.2};
export function caveProfile(z){
 const approach=ease(7.2,13.0,z),center=-1.65*Math.exp(-(((z-15)/4.2)**2));
 return {center,width:(7.45+.55*Math.sin(z*.41)+.38*Math.cos(z*.63))*(1-approach)+2.85*approach};
}
const MINE_BRANCHES=[
 {points:[[-1.5,17],[1.1,15.8],[3.7,15.2],[5.65,13.2]],width:2.10},
 {points:[[-1.8,14],[-4.2,13.3],[-6.15,10.55]],width:2.08}
];
export function earthTerrain(zone,x,z,restored=false){
 let path,y,wall=0,clay=0,crack=0;
 if(zone==='clay'){
  path=distance(x,z,CAVE_ROAD);
  const {center,width}=caveProfile(z);
  const branch=Math.max(...MINE_BRANCHES.map(p=>p.width-distance(x,z,p.points)));
  const rim=Math.min(Math.max(width-Math.abs(x-center),branch),z+15.2);
  // Thick solid rock rises outward from the walkable excavation, not a thin wall.
  wall=(7.8+.8*Math.sin(z*.36)+.55*Math.cos(x*.71))*(1-ease(-.55,1.45,rim));
  // A natural unexcavated spine divides the lower chamber into two galleries.
  const pillar=Math.hypot((x+.05)/2.38,(z-3.15)/4.35);
  wall=Math.max(wall,5.9*(1-ease(.57,1.03,pillar)));
  y=.12+.045*Math.sin(x*.65+z*.38)+.23*bell(x,z,6,-7,5,7)+.44*ease(11,25,z)+wall;
  clay=.80+.18*Math.sin(x*.91+z*.42);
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
  for(const p of [...EARTH_HOUSES,...WORKSHOPS,{...KILN,h:2}]){
   const g=Math.max(Math.abs(x-p.x)-p.w/2,Math.abs(z-p.z)-p.d/2);
   const a=1-ease(.35,1.45,g);
   if(a>pad){pad=a;padY=.3+.13*Math.sin(p.x*.31+p.z*.14);}
  }
  y+=(padY-y)*pad;
  crack=restored?0:1-ease(-.20,.31,crackDist(x,z));y-=crack*3.85;
  clay=.38+.25*Math.sin(x*.43-z*.16)**2;
 }
 return {y,path,wall,clay,crack};
}
export function earthWalkable(zone,x,z,r=.18,restored=false){
 const b=earthBounds(zone);
 if(x<b.w+r||x>b.e-r||z<b.n+r||z>b.s-r)return false;
 for(const [a,c] of [[0,0],[-r,0],[r,0],[0,-r],[0,r]]){
  const X=x+a,Z=z+c,t=earthTerrain(zone,X,Z,restored);
  if(zone==='earth'&&!restored&&(Z<crackCenter(X)||crackDist(X,Z)<.59))return false;
  if(t.wall>2.4&&t.path>2.15)return false;
  if(zone==='clay'&&t.wall>2.15)return false;
 }
 return true;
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
const route=(id,at,map,position,through,forward,caption)=>({id,at,map,position,through,forward,caption,label:caption});
export function earthTravelAt(zone,p,cross=false,heading=null,crossed=false,resolved=false){
 if(!crossed)return;
 const routes=zone==='world'?[
 route('earth-enter',EARTH_WORLD_GATE,'earth',EARTH_START,[.87,-.48],[0,-1],'土鈴の里'),
 route('clay-enter',CLAY_WORLD_GATE,'clay',CLAY_START,[0,-1],[0,-1],'粘土の洞窟'),
 ...(resolved?[route('earth-north-enter',EARTH_WORLD_NORTH,'earth',EARTH_RETURN,[0,1],[0,1],'土鈴の里'),
 route('earth-next',EARTH_NEXT_GATE,'earthland',EAST_START,[1,0],[0,-1],'山の向こうの大地')]:[])]:
 zone==='earth'?[route('earth-return',EARTH_ENTRY,'world',EARTH_WORLD_RETURN,[0,1],[-.87,.48],'北東の大陸・フィールド'),
 ...(resolved?[route('earth-east',EARTH_EXIT,'world',EARTH_WORLD_NORTH_RETURN,[0,-1],[0,-1],'北東の大陸・フィールド')]:[])]:
 zone==='clay'?[route('clay-return',CLAY_ENTRY,'world',CLAY_WORLD_RETURN,[0,1],[0,1],'北東の大陸・フィールド')]:
 zone==='earthland'&&resolved?[route('earthland-return',EAST_ENTRY,'world',EARTH_NEXT_RETURN,[0,1],[-1,0],'北東の大陸・フィールド')]:[];
 return routes.find(({at,through})=>Math.hypot(p.x-at.x,p.z-at.z)<at.r+(cross?0:.48)&&(!cross||!heading||through[0]*heading[0]+through[1]*heading[1]>.25));
}
export function crossedEarthRoom(from,to){
 if(to.z>=from.z)return;
 return EARTH_HOUSES.find(({door})=>{
  const line=door.front+.43;
  if(from.z<=line||to.z>line)return false;
  const x=from.x+(to.x-from.x)*(from.z-line)/(to.z-from.z);
  return Math.abs(x-door.x)<=.39;
 });
}
export function earthAction(zone,p,resolved=false){
 const targets=zone==='world'?[{...EARTH_WORLD_CRACK,id:'earth-crack'}]:zone==='earth'?[...EARTH_RESIDENTS, {...EARTH_CRACK_LOOK,id:'earth-crack'}]:
 zone==='clay'?[{...GUARDIAN_LOOK,id:'earth-guardian'},{...CLAY_SITE,id:'clay-site'}, {...CLAY_TRACE,id:'clay-trace'},...CLAY_CACHES]:[];
 const t=targets.filter(q=>Math.hypot(q.x-p.x,q.z-p.z)<q.r).sort((a,b)=>Math.hypot(p.x-a.x,p.z-a.z)-Math.hypot(p.x-b.x,p.z-b.z))[0];
 return t?{...t,label:zone==='earth'&&t.asset?'話す':'調べる'}:null;
}
export const EARTH_YAW=-.36;
export function earthPose(zone,p,height,aspect){
 const port=aspect<.8,dist=zone==='clay'?(port?4.8:4.2):(port?11.4:7.2),yaw=EARTH_YAW;
 const ground=height(p.x,p.z),x=p.x-Math.sin(yaw)*dist,z=p.z+Math.cos(yaw)*dist;
 const eye=[x,ground+(zone==='clay'?(port?9.4:8.3):port?9.25:6.6),z];
 // The cutaway cave walls and ridges cannot collide with the camera.
 eye[1]=Math.max(eye[1],height(x,z)+1.0);
 const focus=[p.x+.15,ground+.42,p.z-.65];
 if(zone==='clay'){
  // Smoothly widen the view as the guardian comes into sight, retaining
  // the established camera direction and visibility of the whole figure.
  const a=ease(0,3.2,-p.z),d=port?6.9:6.45;
  eye[0]+=a*(p.x-Math.sin(yaw)*d-eye[0]);
  eye[2]+=a*(p.z+Math.cos(yaw)*d-eye[2]);
  eye[1]+=a*(ground+(port?9.0:8.4)-eye[1]);eye[1]=Math.max(eye[1],height(eye[0],eye[2])+.8);
  focus[2]-=a*1.65;focus[1]+=a*.64;
  return {eye,focus,fov:port?43+6*a:44};
 }
 return {eye,focus,fov:port?47:44};
}
export const earthPages=(id,resolved,seen=false)=>({
 potter:resolved?[['陶工','土が戻った！ また器を焼けるよ。ありがとう。']]:[['陶工','この里は山の粘土で器を焼いて暮らしてる。洞窟へ入る前には、いつも土鈴を鳴らして土に挨拶していたんだ。'],['陶工','先日、窯出しで急いでいて、鈴を落として割ってしまってね。次の日から洞窟の土が石のように固くなったんだ。'],['陶工','里を出て西の分かれ道から北へ進むと、粘土の洞窟がある。あの山の奥で、何かが怒っているような音がして……。']],
 'clay-worker':resolved?[['土掘りの里人','また土が柔らかくなったよ。掘りすぎないよう大事に使うつもりさ。']]:[['土掘りの里人','洞窟の奥には昔から土を守る番人がいるという。土を借りる時は鈴を鳴らすのが習わしだった。'],['土掘りの里人','里の外、東の峠道まで大きく裂けちまって、向こうの土地へも行けないんだ。']],
 'potter-child':resolved?[['里の子供','また土のお人形を作れるね！']]:[['里の子供','新しい土鈴を作りたいのに、土が採れないんだ。']],
 'earth-crack':resolved?[['緋月','裂け目がすっかり消えてる。これなら先へ進めるね。']]:[['緋月','道が大きく裂けてる……。ここを通るのは無理そうだ。']],
 'clay-site':resolved?[['緋月','土が柔らかくなってる。これでまた、里で器を作れるね。']]:[['緋月','ここが粘土の採掘場所か。土が石みたいに固まってる。これじゃ掘れないね。']],
 'clay-trace':[['緋月','この石にも二枚の花びらの印がある。あの二人も、ここを訪れたんだ。']],
 'earth-guardian':resolved?[['石鈴の番人','土を借り、土に返す……。その小さな約束が、何より大切なのだ。']]:seen?[['石鈴の番人','土を借りる音は、もう聞こえぬ。これ以上、大地を傷つけさせはせぬ！']]:[['緋月','あれが、この土を守っている妖……。'],['石鈴の番人','いつしか鈴の音が途絶えた。わしとの約束も、忘れてしまったのか。'],['緋月','もう一度、里のみんなと話ができるはずだよ。']]
})[id]??[];
export const EARTH_BOND_PAGES=[
 ['緋月','鈴が割れたのは、あなたとの約束を忘れたからじゃない。'],
 ['石鈴の番人','そうか……。わしも、土を守ろうとして里の者たちの暮らしを忘れておった。'],
 ['緋月','花結び……大地と人の縁を、もう一度。','flower-bond'],
 ['石鈴の番人','土は再び恵みを宿す。裂けた大地も、もとの姿を取り戻すだろう。']
];
