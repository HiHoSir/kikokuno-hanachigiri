import {globeHorizon} from './globe.mjs?v=cape-highland1';
import {cameras} from '../webgl/camera.mjs?v=cape-highland1';
import {W,H,S,project,makeSoftware} from '../corner/render.mjs?v=cape-highland1';
import {CAM,SEA,X,Z,clamp,support} from './model.mjs?v=cape-highland1';
import {basinCenter,poolY} from './skybasin.mjs';
import {loadHizuki} from './hizuki-c2.mjs?v=field-cel1';
import {loadParty,PARTY_CAST} from './party-art.mjs?v=field-cel1';
export const MAG=8.85, ATLAS_SCALE=2.50, ACTOR_SCALE=.127, EAST_PADDING=184;
const DISPLAY_SCALE=MAG/ATLAS_SCALE;
export const ATLAS_W=Math.round((W+EAST_PADDING)*ATLAS_SCALE),ATLAS_H=Math.round(H*ATLAS_SCALE),CROP_W=W/DISPLAY_SCALE,CROP_H=H/DISPLAY_SCALE;
const anchorAt=(w,h,anchor=[.50,.56])=>[w*anchor[0],h*anchor[1]];
export const skyLine=(c,s=S)=>c.lens.centerY-s*c.lens.distance*c.lens.zoom*Math.tan(c.pitch*Math.PI/180);
const coastalKey=key=>key==='islandHorizon'||Boolean(cameras[key]?.curvedSea);
const globeLines=Object.fromEntries(['islandGlobe','islandHighland'].map(key=>[key,globeHorizon(cameras[key])]));
const horizonScale=5.25;
const horizonRegion={left:Math.round(246*horizonScale),top:Math.round(107*horizonScale),width:Math.round(176*horizonScale),height:Math.round(121*horizonScale)};
// The south point needs extra crop room when the hero stays centered.
const highlandRegion={...horizonRegion,height:horizonRegion.height+Math.round(12*horizonScale)};
export const centerFocus=(actor,ground=actor.foot)=>({...actor,foot:ground+.15,centered:true});
export function atlasSettings(key){
 if(key==='islandHighland')return {scale:horizonScale,region:highlandRegion,w:highlandRegion.width,h:highlandRegion.height};
 if(coastalKey(key))return {scale:horizonScale,region:horizonRegion,w:horizonRegion.width,h:horizonRegion.height};
 return {scale:ATLAS_SCALE,region:null,w:ATLAS_W,h:ATLAS_H};
}
export function cameraTarget(a,viewScale=1,key=CAM){
 const [x,y]=project(key,a.x,a.foot,a.z),layout=atlasSettings(key);
 const crop=layout.scale/(MAG*viewScale),w=W*crop,h=H*crop,anchor=anchorAt(w,h,a.centered?[.50,.50]:a.screenAnchor);
 if(coastalKey(key)&&!a.centered){
  const curved=Boolean(cameras[key]?.curvedSea);
  const relative=(y-(curved?globeLines[key]:skyLine(cameras[key])))*layout.scale/h;
  anchor[1]=h*clamp((curved?.22:.30)+relative,curved?.49:.55,.89);
 }
 return [clamp(x*layout.scale-(layout.region?.left??0)-anchor[0],0,layout.w-Math.ceil(w)),clamp(y*layout.scale-(layout.region?.top??0)-anchor[1],0,layout.h-Math.ceil(h))];
}
export function horizonInput(p,x,y,key='islandHorizon'){
 if(!x&&!y)return [0,0];
 const [u,v]=project(key,p.x,p.foot,p.z);
 const [a,c]=project(key,p.x+.0001,p.foot,p.z);
 const [b,d]=project(key,p.x,p.foot,p.z+.0001);
 const j=a-u,k=b-u,l=c-v,m=d-v,det=j*m-k*l;
 return [.0001*(m*x-k*y)/det,.0001*(j*y-l*x)/det];
}
export function focusBoat([x,z]){return {x:X(x),foot:SEA+.009,z:Z(z)};}
export function lookoutFocus(hero){
 return {...hero,x:(hero.x+X(basinCenter[0]))*.5,z:(hero.z+Z(basinCenter[1]))*.5,
  foot:(hero.foot+poolY)*.5,viewScale:.68};
}
export function follow(prior,a,dt,snap=false,priorScale=1,key=CAM){
 const k=snap||!prior||a.centered?1:1-Math.exp(-dt*14.5);
 const want=a.viewScale??1,viewScale=Math.abs(want-priorScale)<.002?want:priorScale+(want-priorScale)*k;
 const dest=cameraTarget(a,viewScale,key);
 const xy=(prior??dest).map((v,i)=>Math.abs(v-dest[i])<.35?dest[i]:v+(dest[i]-v)*k);
 return {xy,left:Math.round(xy[0]),top:Math.round(xy[1]),viewScale,key};
}
export function inView(cam,x,z,y=SEA+.009){
 const [u,v,d]=project(cam.key??CAM,X(x),y,Z(z));
 const layout=atlasSettings(cam.key??CAM),scale=MAG/layout.scale*(cam.viewScale??1);
 return [(u*layout.scale-(layout.region?.left??0)-cam.left)*scale,(v*layout.scale-(layout.region?.top??0)-cam.top)*scale,d];
}
function surface(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
export async function createAtlasRenderer(canvas,geom,grade,keepMesh=false,partyMode=false,highBridge=false,ink=false,cel=false,key=CAM){
 const [poseFor,...partyPoses]=partyMode?await loadParty(cel):[await loadHizuki(cel)];
 const inks={hizuki:[47,31,42],shirotae:[50,45,56],ainagi:[34,36,50]};
 const followerPose=new Map(PARTY_CAST.slice(1).map((entry,i)=>[entry.id,partyPoses[i]]));
 const layout=atlasSettings(key),horizon=coastalKey(key),display=MAG/layout.scale;
 if(horizon)highBridge=false;
 const atlas=surface(layout.w,layout.h),back=atlas.getContext('2d',{alpha:false}),out=canvas.getContext('2d',{alpha:false});
 // Party actors write directly to separate canvases. In particular, never
 // queue canvas-as-image draws from a scratch buffer that is overwritten
 // as the next person is rendered in the same frame.
 const layers=new Map();
 if(partyMode){
  const group=document.createElement('div');group.className='layers';group.setAttribute('aria-hidden','true');group.style.isolation='isolate';
  for(const {id} of PARTY_CAST){
   const image=surface(W,H);image.className='layers';image.dataset.actor=id;
   group.append(image);layers.set(id,{image,ctx:image.getContext('2d'),rect:null});
  }
  canvas.after(group);
 }
 const actor=partyMode?null:surface(128,160),patch=actor?.getContext('2d');
 const renderer=makeSoftware(back,null,layout.scale,true,EAST_PADDING,layout.region);
 const img=back.createImageData(layout.w,layout.h);
 const battleBuildings=keepMesh?[]:null,mesh=geom(true,battleBuildings);
 let sharedSun;
 const rootGrade=highBridge?(...a)=>{sharedSun=a[6];return grade(...a);}:grade;
 img.data.set(renderer.raster(mesh,key,[],null,rootGrade));back.putImageData(img,0,0);
 const detail=highBridge?bridgeTile(mesh,grade,sharedSun,highBridge===2):null;
 out.imageSmoothingEnabled=horizon;
 return {
  visible:renderer.visible,mesh:keepMesh?mesh:null,battleBuildings,
  paint(cam,p,party=[]){
   const zoom=cam.viewScale??1;
   out.drawImage(atlas,cam.left,cam.top,W/(display*zoom),H/(display*zoom),0,0,W,H);
   if(detail&&overlaps(detail,cam,CROP_W/zoom,CROP_H/zoom)){
    const k=DISPLAY_SCALE*zoom;
    if(highBridge===2)out.imageSmoothingEnabled=true;
    out.drawImage(detail.image,(detail.x-cam.left)*k,(detail.y-cam.top)*k,detail.span*k,detail.span*k);
    out.imageSmoothingEnabled=false;
   }
   for(const layer of layers.values()){
    if(layer.rect)layer.ctx.clearRect(...layer.rect);
    layer.rect=null;
    layer.image.dataset.pose='';
   }
   if(!p)return;
   const screenPose=a=>horizon?{...a,dir:(a.dir+Math.round(cameras[key].yaw/45)+8)%8}:a;
   const subjects=[{id:'hizuki',p,pose:poseFor(screenPose(p)),lead:true},...party.filter(a=>a.opacity>0).map(a=>({id:a.id,p:a,pose:followerPose.get(a.id)(screenPose(a))}))];
   for(const q of subjects)q.depth=project(key,q.p.x,q.p.foot,q.p.z)[2];
   subjects.sort((a,b)=>a.depth-b.depth);
   let leader;
   for(const [rank,{id,p:actorState,pose,lead}] of subjects.entries()){
    const layer=layers.get(id),g=layer?.ctx??patch;
    const {patch:data,x,y,blocked,drawn}=renderer.paintActor(g,{...actorState,pose,ink:ink?inks[id]:null,inkWidth:cel?1.02:undefined,actorScale:horizon?ACTOR_SCALE/cameras[key].lens.zoom:ACTOR_SCALE},0,cam.left,cam.top,display*zoom);
    if(x+data.width>0&&y+data.height>0&&x<W&&y<H){
     if(layer){
      layer.image.style.zIndex=String(rank);
      layer.image.style.opacity=String(actorState.opacity??1);
      layer.image.dataset.pose=[pose.motion,pose.dir,pose.col].join(':');
      layer.ctx.putImageData(data,x,y);
      layer.rect=[x,y,data.width,data.height];
     }else{
      patch.putImageData(data,0,0);
      out.drawImage(actor,0,0,data.width,data.height,x,y,data.width,data.height);
     }
    }
    if(lead)leader={blocked,drawn,pose:[pose.motion,pose.dir,pose.col]};
   }
   return leader;
  }
 };
}

// Only the little bridge square receives a higher-density, once-baked texture.
// Its coordinates and sun map are the same as the main atlas.
const BRIDGE_REGION=96;
function overlaps(tile,cam,w,h){
 return tile.x+tile.span>cam.left&&tile.x<cam.left+w&&tile.y+tile.span>cam.top&&tile.y<cam.top+h;
}
function bridgeTile(mesh,grade,sun,finishingPass){
 const zoom=finishingPass?3:2;
 const pos=[33.45,24.25],span=BRIDGE_REGION,side=span*zoom;
 const [cx,cy]=project(CAM,X(pos[0]),support(...pos),Z(pos[1]));
 const x=Math.round(cx*ATLAS_SCALE)-span/2,y=Math.round(cy*ATLAS_SCALE)-span/2;
 const region={left:x*zoom,top:y*zoom,width:side,height:side};
 const image=surface(side,side),ctx=image.getContext('2d');
 const local=makeSoftware(ctx,null,ATLAS_SCALE*zoom,true,EAST_PADDING,region);
 const frame=ctx.createImageData(side,side);
 frame.data.set(local.raster(mesh,CAM,[],null,grade,sun));
 for(let j=0;j<side;j++)for(let i=0;i<side;i++){
  const d=Math.min(i,j,side-1-i,side-1-j);
  const t=clamp(d/(10*zoom));
  frame.data[(j*side+i)*4+3]=Math.round(255*t*t*(3-2*t));
 }
 ctx.putImageData(frame,0,0);
 return {image,x,y,span};
}
