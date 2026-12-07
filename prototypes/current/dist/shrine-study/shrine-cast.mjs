import {canStand,support,step,walkDistance} from './model.mjs?v=sanctum1';

// The older gate cells are mapped to the near edge of this trial's shallows.
// These are relative positions, not conversions of the earlier 32px tile grid.
export const castLayout=Object.freeze([
 {id:'shirotae',name:'白妙',x:-.69,z:-2.75,dir:0,art:'shirotae',line:'緋月さま。結ばれた縁がどこへ続くのか、わたしもこの目で確かめとうございます。'},
 {id:'guard-west',name:'社守',x:-.56,z:-3.47,dir:0,art:'guard',line:'ここは天妖の社。浅瀬をお通りの際は、石の切れ目にお気をつけください。'},
 {id:'guard-east',name:'社守',x:.56,z:-3.47,dir:0,art:'guard',line:'水上門はこの先です。いつでも渡れる門ではございません。'},
]);
export const guardHint=Object.freeze([.55,-3.05]);
export const shirotaeHint=Object.freeze([-.18,-2.16]);
export const standDirs=['S','SE','E','NE','N','NW','W','SW'];
const phases=4,cell={w:96,h:144,ax:48,ay:132};
const stride=.84;
const facing=(dx,dz)=>(8+Math.round(Math.atan2(dx,dz)/(Math.PI/4)))%8;
const near=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function posesFor(sheet,atlas){
 const {w,h,ax,ay}=cell,cache=new Map();
 return actor=>{
  const side=actor.look??actor.dir??0,key=atlas.motions.walk&&actor.moving?'walk':'stand';
  const col=key==='walk'?Math.floor(actor.dist/stride%1*phases):0;
  const row=key==='walk'?side+atlas.motions.walk.row:side,c=col+row*4;
  if(!cache.has(c))cache.set(c,{w,h,ax,ay,x:col*w,y:row*h,width:sheet.width,pixels:sheet.pixels,relative:.445});
  return cache.get(c);
 };
}
async function load(url){
 const image=new Image();image.src=url;await image.decode();
 const c=document.createElement('canvas');c.width=image.naturalWidth;c.height=image.naturalHeight;
 const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(image,0,0);
 return {width:c.width,height:c.height,pixels:g.getImageData(0,0,c.width,c.height).data};
}
export const assetMap=Object.freeze({
 shirotae:{file:'shirotae-v1.png',rows:16,motions:{stand:{row:0,frames:1},walk:{row:8,frames:4}}},
 guard:{file:'shrine-guard-v1.png',rows:8,columns:1,motions:{stand:{row:0,frames:1}}},
});
export async function loadCast(read=load){
 const out={};
 await Promise.all(Object.entries(assetMap).map(async ([id,a])=>{
  const sheet=await read(new URL('./assets/'+a.file,import.meta.url).href);
  if(sheet.width!==cell.w*(a.columns??4)||sheet.height!==cell.h*a.rows||sheet.pixels?.length!==sheet.width*sheet.height*4)throw Error('Unexpected shrine atlas '+id);
  out[id]=posesFor(sheet,a);
 }));
 return out;
}
export function createCast(open=false){
 let actors=castLayout.map(a=>({...a,foot:support(a.x,a.z,open),dist:0,moving:false,look:0}));
 const lead=actors[0];let active=false,trail=[];
 function reset(p){
  if(!active)return;
  const near=[{x:p.x-.49,z:p.z+.32},{x:p.x+.49,z:p.z+.32},{x:p.x,z:p.z+.60},{x:p.x,z:p.z-.60}].find(q=>canStand(q.x,q.z,open)&&!actors.slice(1).some(a=>Math.hypot(a.x-q.x,a.z-q.z)<.39))??p;
  Object.assign(lead,{x:near.x,z:near.z,foot:support(near.x,near.z,open),dir:p.dir,look:p.dir,moving:false});
  trail=[{x:p.x,z:p.z}];
 }
 function join(p){if(active)return false;active=true;lead.look=lead.dir;trail=[{x:p.x,z:p.z}];return true;}
 function canSpeak(p,a){
  if(near(p,a)>.89)return false;
  const n=Math.ceil(near(p,a)/.11),{x,z}=p;
  for(let i=1;i<n;i++){const k=i/n;if(!canStand(x+(a.x-x)*k,z+(a.z-z)*k,open))return false;}
  return true;
 }
 function nearby(p){
  return actors.filter(a=>canSpeak(p,a)).sort((a,b)=>near(p,a)-near(p,b));
 }
 function occupied(x,z){return actors.some(a=>a.id!==lead.id||!active?Math.hypot(x-a.x,z-a.z)<.35:false);}
 function update(p,dt,moved){
  let dirty=false;
  for(const a of actors){
   if(a===lead&&active)continue;
   const d=near(p,a),look=d>.16&&d<1.59?facing(p.x-a.x,p.z-a.z):0;
   if(look!==a.look){a.look=look;dirty=true;}
  }
  if(active){
   if(moved&&near(p,trail.at(-1))>.065){trail.push({x:p.x,z:p.z});if(trail.length>55)trail.shift();}
   const old=lead.moving;
   lead.moving=false;
   let q=trail.at(-1),back=0;
   for(let i=trail.length-2;i>=0&&back<.60;i--){back+=near(q,trail[i]);q=trail[i];}
   const d=walkDistance(lead.x-q.x,lead.z-q.z);
   if(near(lead,p)>.46&&d>.06){
    const a=Math.min(d,2.23*dt)/d,x=q.x-lead.x,z=q.z-lead.z,trial={...lead};
    if(step(trial,x*a,z*a,open)&&!actors.slice(1).some(k=>near(k,trial)<.36)){
     Object.assign(lead,trial);lead.look=lead.dir;dirty=true;
    }
   }
   dirty ||= old!==lead.moving;
  }
  return dirty;
 }
 return {actors,nearby,occupied,update,join,reset,isJoined:()=>active};
}
