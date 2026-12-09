import {W,H,project,makeSoftware} from '../corner/render.mjs?v=field-cel1';
import {CAM,SEA,X,Z,clamp,support} from './model.mjs?v=ridge-rebuild1';
import {basinCenter,poolY} from './skybasin.mjs';
import {loadHizuki} from './hizuki-c2.mjs?v=field-cel1';
import {loadParty,PARTY_CAST} from './party-art.mjs?v=field-cel1';
export const MAG=8.85, ATLAS_SCALE=2.50, ACTOR_SCALE=.127, EAST_PADDING=184;
const DISPLAY_SCALE=MAG/ATLAS_SCALE;
export const ATLAS_W=Math.round((W+EAST_PADDING)*ATLAS_SCALE),ATLAS_H=Math.round(H*ATLAS_SCALE),CROP_W=W/DISPLAY_SCALE,CROP_H=H/DISPLAY_SCALE;
const anchorAt=(w,h,anchor=[.50,.56])=>[w*anchor[0],h*anchor[1]];
export function cameraTarget(a,viewScale=1){
 const [x,y]=project(CAM,a.x,a.foot,a.z);
 const [w,h]=[CROP_W/viewScale,CROP_H/viewScale],anchor=anchorAt(w,h,a.screenAnchor);
 return [clamp(x*ATLAS_SCALE-anchor[0],0,ATLAS_W-Math.ceil(w)),clamp(y*ATLAS_SCALE-anchor[1],0,ATLAS_H-Math.ceil(h))];
}
export function focusBoat([x,z]){return {x:X(x),foot:SEA+.009,z:Z(z)};}
export function lookoutFocus(hero){
 return {...hero,x:(hero.x+X(basinCenter[0]))*.5,z:(hero.z+Z(basinCenter[1]))*.5,
  foot:(hero.foot+poolY)*.5,viewScale:.68};
}
export function follow(prior,a,dt,snap=false,priorScale=1){
 const k=snap||!prior?1:1-Math.exp(-dt*14.5);
 const want=a.viewScale??1,viewScale=Math.abs(want-priorScale)<.002?want:priorScale+(want-priorScale)*k;
 const dest=cameraTarget(a,viewScale);
 const xy=(prior??dest).map((v,i)=>Math.abs(v-dest[i])<.35?dest[i]:v+(dest[i]-v)*k);
 return {xy,left:Math.round(xy[0]),top:Math.round(xy[1]),viewScale};
}
export function inView(cam,x,z,y=SEA+.009){
 const [u,v,d]=project(CAM,X(x),y,Z(z));
 const scale=DISPLAY_SCALE*(cam.viewScale??1);
 return [(u*ATLAS_SCALE-cam.left)*scale,(v*ATLAS_SCALE-cam.top)*scale,d];
}
function surface(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
export async function createAtlasRenderer(canvas,geom,grade,keepMesh=false,partyMode=false,highBridge=false,ink=false,cel=false){
 const [poseFor,...partyPoses]=partyMode?await loadParty(cel):[await loadHizuki(cel)];
 const inks={hizuki:[47,31,42],shirotae:[50,45,56],ainagi:[34,36,50]};
 const followerPose=new Map(PARTY_CAST.slice(1).map((entry,i)=>[entry.id,partyPoses[i]]));
 const atlas=surface(ATLAS_W,ATLAS_H),back=atlas.getContext('2d',{alpha:false}),out=canvas.getContext('2d',{alpha:false});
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
 const renderer=makeSoftware(back,null,ATLAS_SCALE,true,EAST_PADDING);
 const img=back.createImageData(ATLAS_W,ATLAS_H);
 const battleBuildings=keepMesh?[]:null,mesh=geom(true,battleBuildings);
 let sharedSun;
 const rootGrade=highBridge?(...a)=>{sharedSun=a[6];return grade(...a);}:grade;
 img.data.set(renderer.raster(mesh,CAM,[],null,rootGrade));back.putImageData(img,0,0);
 const detail=highBridge?bridgeTile(mesh,grade,sharedSun,highBridge===2):null;
 out.imageSmoothingEnabled=false;
 return {
  visible:renderer.visible,mesh:keepMesh?mesh:null,battleBuildings,
  paint(cam,p,party=[]){
   const zoom=cam.viewScale??1;
   out.drawImage(atlas,cam.left,cam.top,CROP_W/zoom,CROP_H/zoom,0,0,W,H);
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
   const subjects=[{id:'hizuki',p,pose:poseFor(p),lead:true},...party.filter(a=>a.opacity>0).map(a=>({id:a.id,p:a,pose:followerPose.get(a.id)(a)}))];
   for(const q of subjects)q.depth=project(CAM,q.p.x,q.p.foot,q.p.z)[2];
   subjects.sort((a,b)=>a.depth-b.depth);
   let leader;
   for(const [rank,{id,p:actorState,pose,lead}] of subjects.entries()){
    const layer=layers.get(id),g=layer?.ctx??patch;
    const {patch:data,x,y,blocked,drawn}=renderer.paintActor(g,{...actorState,pose,ink:ink?inks[id]:null,inkWidth:cel?1.02:undefined,actorScale:ACTOR_SCALE},0,cam.left,cam.top,DISPLAY_SCALE*zoom);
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
