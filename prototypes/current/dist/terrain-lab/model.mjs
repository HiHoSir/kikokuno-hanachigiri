import {BODY_RADIUS,supportsDisk} from '../contact.mjs';
import {W,H,project} from '../corner/render.mjs';
export const clamp=(x)=>Math.max(0,Math.min(1,x));
export const smooth=x=>{const t=clamp(x);return t*t*(3-2*t);};
export const mix=(a,b,v)=>a+(b-a)*v;
export function nearest(path,x,z){
 let d=Infinity,y=0;
 for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i],u=b[0]-a[0],v=b[1]-a[1],t=clamp(((x-a[0])*u+(z-a[1])*v)/(u*u+v*v));
  const g=Math.hypot(x-a[0]-t*u,z-a[1]-t*v);
  if(g<d){d=g;y=mix(a[2]??0,b[2]??0,t);}
 }
 return {d,y};
}
export const WATER=.17, shore=z=>2.23+.60*Math.sin(z*.57-.42)+.17*Math.cos(z*1.09);
export const sandbar=x=>.33+.15*x+.17*Math.sin(x*.85);
const seaRoute=[[4.65,2.60],[3.20,1.26],[2.12,sandbar(2.12)],[.65,sandbar(.65)],[-.78,sandbar(-.78)],[-2.3,sandbar(-2.3)],[-3.23,sandbar(-3.23)],[-3.84,-.52],[-4.76,-.29]];
const bluffRoute=[[4.96,2.85,.16],[4.08,1.40,.40],[4.10,-.35,.78],[3.72,-2.24,1.20],[2.45,-3.93,1.68],[.75,-4.34,2.15],[-.83,-3.76,2.65],[-2.32,-2.78,3.15],[-3.55,-1.80,3.15]];
const groveRoute=[[2.67,3.28],[1.32,2.26],[.14,.94],[-.77,-.30],[-.78,-1.79],[.05,-2.40],[1.45,-2.25],[2.59,-3.09]];
export const groveFork=[[-.77,-.30],[-2.14,-.46],[-3.28,.37],[-3.56,1.50],[-3.47,2.67]];
const seaRocks=[[-5.60,-.98,.34],[-5.31,.41,.38],[-6.34,-1.32,.35],[-5.01,-1.69,.33],[-3.93,-1.31,.24],[-6.05,.54,.37],[-5.01,1.32,.24],[3.97,-3.56,.45],[5.22,-4.08,.65],[6.40,-3.5,.53],[6.52,1.48,.32],[1.72,4.41,.30],[.78,5.52,.48]];
const spires=[[-5.62,.42,.62,2.10],[-6.55,.79,.68,2.46],[.34,-1.20,.65,1.84],[1.43,-.69,.54,2.71],[2.24,-1.29,.40,1.51],[.37,1.96,.76,1.46],[1.16,2.23,.64,1.56],[-.51,2.65,.42,1.00],[6.40,-2.00,.65,2.42],[5.65,-3.65,.57,2.24],[-3.61,-5.16,.69,2.69],[-5.0,-5.84,.67,2.32],[-4.55,-.75,.41,.78],[-3.23,3.01,.30,.83],[-6.23,3.1,.57,1.11]];
const cedar=[
 [-4.73,3.18,.14,2.62],[-4.57,.82,.27,3.34],[-5.78,1.48,.34,4.25],[-6.54,2.88,.34,4.55],[-5.97,-.84,.34,4.35],
 [-4.28,-2.29,.38,4.6],[-5.72,-3.48,.3,4.3],[-3.53,-3.20,.25,3.77],[-2.32,-3.64,.32,4.4],[-3.22,-5.57,.28,4.8],[-.72,-5.28,.34,4.41],
 [1.02,-5.24,.26,4.62],[2.65,-4.93,.24,3.9],[3.88,-5.59,.27,4.2],[4.65,-3.49,.35,4.5],[4.69,-1.41,.29,4.4],
 [2.66,-.91,.25,4.08],[3.49,.14,.25,4.34],[4.74,.80,.34,4.5],[5.93,2.20,.36,4.2],
 [2.06,.39,.26,3.48],[-2.16,1.41,.27,4.60],[-.82,2.24,.30,4.16],[-.04,4.24,.35,4.6],[4.21,3.75,.27,3.95],
 [6.73,-5.37,.31,4.35],[-7.58,-5.18,.25,4.6],[7.48,-1.06,.35,3.95],[-7.25,-1.79,.30,4.46],[-2.24,-7.39,.28,4.54],[4.66,-7.25,.33,4.85]
];
export const scenes={
 coast:{title:'汐の小径',tag:'水辺・浅瀬',hints:'干潮の砂州を歩いて小島へ。水色の浅瀬は渡れますが、青い深場には入れません。',focus:'砂州へ渡る',arrival:'沖の小島に到着',route:seaRoute,spot:[.24,sandbar(.24)],spotLabel:'浅瀬を見る',solid:seaRocks,cam:'angled'},
 rock:{title:'風削りの赤岩台地',tag:'荒地・高低差',hints:'赤岩を巻く坂道を登って、台地の上へ。急な崖は登れません。',focus:'岩棚まで登る',arrival:'見晴らしの岩棚に到着',route:bluffRoute,spot:[-3.42,-2.05],spotLabel:'岩棚を見る',solid:spires,cam:'terrainRock'},
 wood:{title:'木漏れ日の杉ノ森',tag:'森林・遮蔽',hints:'杉の間を抜けて奥の空き地へ。木の陰に入ると緋月の姿がうっすら見えます。',focus:'森の奥まで歩く',arrival:'杉ノ森の奥に到着',route:groveRoute,spot:[-.28,-1.97],spotLabel:'木漏れ日の空き地',solid:cedar,cam:'angled',reveal:true}
};
export function field(id,x,z){
 if(id==='coast'){
  // Keep the tide contour in place, but spread the beach's descent across
  // a long sand apron. Its outer bank steepens only below the shallows.
  const d=x-(shore(z)-.77);
  const coast=WATER+.54*Math.tanh(.54*d)-.90*smooth((-d-1.10)/2.8);
  const isle=.56-1.84*smooth((Math.hypot((x+5.0)/1.36,(z+.38)/1.02)-.70)/.79);
  const bar=-.097-1.19*smooth((Math.abs(z-sandbar(x))-.57)/1.13)-1.32*smooth((-x-5.86)/1.15);
  const ripples=.012+.013*smooth((Math.abs(d)-1.10)/1.24);
  return Math.max(coast,isle,bar)+ripples*Math.sin(x*3.4+z*2.1);
 }
 if(id==='rock'){
  const g=nearest(bluffRoute,x,z);
  const r=Math.hypot((x+3.02)/2.07,(z+1.68)/1.87)+.045*Math.sin(x*4.1-z*2.6);
  const mesa=.16+2.99*smooth((1.14-r)/.24);
  const ramp=.16+(g.y-.16)*smooth((1.47-g.d)/.59);
  const rough=(1-smooth((.73-g.d)/.52))*(.035*Math.sin(z*2+x*2.4)+.07*Math.sin(x*.84-z*1.7));
  const distant=.16+1.42*smooth((-z-5.8+.30*Math.sin(x*1.4))/1.25);
  return Math.max(mesa,ramp,distant)+rough;
 }
 return .39+.10*Math.sin(x*.62+z*.86)+.08*Math.cos(z*1.18-x*.47)+.79*smooth((Math.abs(x+.43)-4.62)/1.6)+.66*smooth((-z-4.51)/1.7);
}
export function canStand(id,x,z){
 const h=field(id,x,z),[sx,sy]=project(scenes[id].cam,x,h,z);
 if(sx<23||sx>W-23||sy<59||sy>H-10)return false;
 if(x<-7||x>7||z<-5||z>5.6||(id==='coast'&&h<-.28))return false;
 return supportsDisk(BODY_RADIUS+.025,(dx,dz)=>{
  const k=field(id,x+dx,z+dz);
  return Math.abs(k-h)<(id==='rock'?.249:id==='coast'?.64:.39)&&(id!=='coast'||k>-.28);
 })&&!scenes[id].solid.some(([xx,zz,r])=>Math.hypot(x-xx,z-zz)<r+BODY_RADIUS);
}
export function place(id,x,z){
 const y=field(id,x,z);
 return id==='coast'?(y<WATER?'砂州の浅瀬':x<0?'沖の小島':'浜辺'):id==='rock'?(y>2.85?'台地の岩棚':y>.66?'岩肌を回る坂道':'谷底'):(Math.hypot(x+.53,z+1.61)<1.68?'木漏れ日の空き地':'杉木立');
}
export function avatar(id,[x,z]){
 if(!canStand(id,x,z))throw Error('blocked checkpoint '+[id,x,z]);
 return {x,z,foot:field(id,x,z),dir:0,dist:0,moving:false};
}
export function move(id,p,dx,dz){
 let ok=false;
 function take(a,b){
  if((!a&&!b)||!canStand(id,p.x+a,p.z+b))return false;
  p.x+=a;p.z+=b;p.foot=field(id,p.x,p.z);p.dist+=Math.hypot(a,b);
  p.dir=(Math.round(Math.atan2(a,b)/(Math.PI/4))+8)%8;ok=true;return true;
 }
 const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.031));
 for(let i=0;i<n;i++)if(!take(dx/n,dz/n)&&dx&&dz){take(dx/n,0);take(0,dz/n);}
 p.moving=ok;return ok;
}
