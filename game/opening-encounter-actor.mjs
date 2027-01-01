import {FOREST_MODEL_VARIANTS} from './forest-enemies.mjs';
import {makeContactShadow,placeContactShadow,actorLightProfile} from './contact-light.mjs';
import {WIND_DISPLAY,hasEnemyModel,acquireEnemyModel,makeEnemyModel} from './enemy-models.mjs?v=seaBattle1';
// Feet are the sprite origin, so foreground, depth and local grade still apply.
import {ENEMY_SIZES} from './enemy-sizes.mjs?v=enemyRegions1';
import * as T from './assets/three.mjs';
import {celSprite} from './character-cel.mjs?v=contactGrade1';
import {createEarthGuardian} from './earth-guardian-3d.mjs?v=earthChapter1';
import {createTenguModel} from './tengu-3d.mjs?v=tenguBond1';
import {createWarajiSpirit} from './waraji-spirit.mjs?v=tsukumo1';
import {createMirrorSpirit} from './mirror-spirit-3d.mjs?v=seaBattle1';
import {createMizuchiModel} from './mizuchi-3d.mjs?v=contactGrade1';

const specs=Object.freeze({
 flyingFish:{file:'flyingFish.webp',views:{left:'flyingFish-left.webp',right:'flyingFish-right.webp',back:'flyingFish-back.webp'},anchor:[.5,.981]},
 seaJelly:{file:'seaJelly.webp',views:{left:'seaJelly-left.webp',right:'seaJelly-right.webp',back:'seaJelly-back.webp'},anchor:[.5,.981]},
 tideSnake:{file:'tideSnake.webp',views:{left:'tideSnake-left.webp',right:'tideSnake-right.webp',back:'tideSnake-back.webp'},anchor:[.5,.981]},
 waveOctopus:{file:'waveOctopus.webp',views:{left:'waveOctopus-left.webp',right:'waveOctopus-right.webp',back:'waveOctopus-back.webp'},anchor:[.5,.981]},
 windWoman:{file:'windWoman.webp',views:{left:'windWoman-left.webp',right:'windWoman-right.webp',back:'windWoman-back.webp'},anchor:[.5,.981]},
 frog:{file:'mischief-frog-cel.webp',views:{left:'frog-left.webp',right:'frog-right.webp',back:'frog-back.webp'},anchor:[.5,.968]},
 crab:{file:'river-stone-crab-cel.webp',views:{left:'crab-left.webp',right:'crab-right.webp',back:'crab-back.webp'},anchor:[.5,.968]},
 redCrab:{file:'redCrab.webp',views:{left:'redCrab-left.webp',right:'redCrab-right.webp',back:'redCrab-back.webp'},anchor:[.5,.968]},
 susuki:{file:'susuki-kaburi.webp',asset:'./runtime/combat-lab/review/grassland-enemy/susuki-kaburi.webp',views:{left:'susuki-left.webp',right:'susuki-right.webp',back:'susuki-back.webp'},anchor:[.5,.981]},
 kodama:{file:'kodama.webp',views:{left:'kodama-left.webp',right:'kodama-right.webp',back:'kodama-back.webp'},anchor:[.5,.981]},
 kawahime:{file:'kawahime.webp',views:{left:'kawahime-left.webp',right:'kawahime-right.webp',back:'kawahime-back.webp'},anchor:[.5,.981]},
 tanuki:{file:'tanuki-front.webp',asset:'./runtime/combat-lab/review/legacy-tanuki/tanuki-front.webp',views:{left:'tanuki-left.webp',right:'tanuki-right.webp',back:'tanuki-back.webp'},anchor:[.5,.981]},
 nurikabe:{file:'nurikabe.webp',views:{left:'nurikabe-left.webp',right:'nurikabe-right.webp',back:'nurikabe-back.webp'},anchor:[.5,.981]},
 moguri:{file:'moguri.webp',views:{left:'moguri-left.webp',right:'moguri-right.webp',back:'moguri-back.webp'},anchor:[.5,.981]},
 mirrorSpirit:{file:'mirrorSpirit.webp',views:{left:'mirrorSpirit-left.webp',right:'mirrorSpirit-right.webp',back:'mirrorSpirit-back.webp'},anchor:[.5,.981]},
 stonePrincess:{file:'stonePrincess.webp',views:{left:'stonePrincess-left.webp',right:'stonePrincess-right.webp',back:'stonePrincess-back.webp'},anchor:[.5,.981]},
 mouse:{file:'sasa-mouse-cel.webp',views:{left:'mouse-left.webp',right:'mouse-right.webp',back:'mouse-back.webp'},anchor:[.5,.968]},
});
const sizedSpecs=Object.freeze(Object.fromEntries(Object.entries(specs).map(([id,s])=>[id,Object.freeze({...s,...WIND_DISPLAY[id],...ENEMY_SIZES[id]})])));
export const enemySpriteSpec=id=>id==='warajiSpirit'?{height:1.44,shadow:[.54,.30]}:FOREST_MODEL_VARIANTS[id]?{...sizedSpecs[FOREST_MODEL_VARIANTS[id].source],...ENEMY_SIZES[id]}:sizedSpecs[id]??WIND_DISPLAY[id];
// Only one encounter may be active at a time (app.startCombat guards this).
// Keep the most recent species for consecutive encounters; retire its entire
// bank before loading another species, including when switching to a 3D boss.
let cachedKind=null,cachedBank=null,loader;
// Actor instances may outlive their species' entry in the directional cache.
const users=new WeakMap(),retired=new WeakSet();
function releaseImages(bank){
 if(!bank)return;
 if(users.get(bank)){retired.add(bank);return;}
 if(bank.isTexture)bank.dispose();
 else Object.values(bank).forEach(t=>t.dispose());
}
function retireBank(){
 const previous=cachedBank;cachedKind=null;cachedBank=null;
 previous?.then(releaseImages,()=>{});
}
// Battle entry point; keep prepareEncounterActor for directional assets and fallback.
function reserveSprites(kind){
 return prepareEncounterActor(kind).then(bank=>{
  if(!bank)return null;
  users.set(bank,(users.get(bank)??0)+1);
  let released=false;
  return {bank,release(){
   if(released)return;
   released=true;
   users.set(bank,users.get(bank)-1);
   if(retired.has(bank)&&!users.get(bank))releaseImages(bank);
  }};
 });
}
export async function prepareBattleActor(kind,directional=false){
 if(directional&&specs[kind])return reserveSprites(kind);
 if(kind==='mirrorSpirit'){
  retireBank();loader??=new T.TextureLoader();
  try{
   const texture=await loader.loadAsync(new URL('./assets/opponents/mirror-spirit-face.webp?v=mirrorSpirit3d1',import.meta.url).href);
   texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=1;
   let released=false;return {mirrorFace:texture,release(){if(!released){released=true;texture.dispose();}}};
  }catch(error){console.warn('Using directional mirror spirit after reflection load failure',error);return reserveSprites(kind);}
 }
 if(!hasEnemyModel(kind))return reserveSprites(kind);
 retireBank();
 try{return await acquireEnemyModel(kind);}
 catch(error){
  if(!specs[kind])throw error;
  console.warn('Using directional enemy after GLB failure',kind,error);
  return reserveSprites(kind);
 }
}
export function prepareEncounterActor(kind){
 if(cachedKind!==kind)retireBank();
 if(kind==='mizuchi'||kind==='guardian'||kind==='tengu'||kind==='warajiSpirit')return Promise.resolve(null);
 if(cachedBank)return cachedBank;
 const {file,asset,views}=enemySpriteSpec(kind);
 loader??=new T.TextureLoader();
 const load=path=>loader.loadAsync(new URL(path,import.meta.url).href)
  .then(tex=>{tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=1;return tex;});
 const paths=[asset??'./assets/opponents/'+file,...Object.values(views??{}).map(path=>'./assets/opponents/'+path)];
 // Wait for every attempted image so a partial failure never leaks textures.
 const pending=Promise.allSettled(paths.map(load)).then(([front,...others])=>{
  const loaded=others.filter(r=>r.status==='fulfilled').map(r=>r.value);
  if(front.status==='rejected'){loaded.forEach(tex=>tex.dispose());throw front.reason;}
  if(views&&others.every(r=>r.status==='fulfilled'))return {front:front.value,...Object.fromEntries(Object.keys(views).map((key,i)=>[key,others[i].value]))};
  loaded.forEach(tex=>tex.dispose());return front.value;
 });
 const prepared=pending.catch(err=>{
  if(cachedBank===prepared){cachedKind=null;cachedBank=null;}
  throw err;
 });
 cachedKind=kind;cachedBank=prepared;return prepared;
}
const scaleFor=(tex,h)=>h*tex.image.width/tex.image.height;
const directions=['front','left','back','right'];
const normAngle=a=>Math.atan2(Math.sin(a),Math.cos(a));
// 'left' and 'right' denote where the nose points ON SCREEN. Looking from
// the actor's right (+X if it faces +Z) shows its nose toward screen-left.
function selectView(fx,fz,dx,dz,previous){
 if(Math.hypot(dx,dz)<1e-5)return previous??'front';
 const angle=Math.atan2(dx*fz-dz*fx,dx*fx+dz*fz);
 const old=directions.indexOf(previous);
 if(old>=0&&Math.abs(normAngle(angle-old*Math.PI/2))<=52*Math.PI/180)return previous;
 return directions[(Math.round(angle/(Math.PI/2))+4)%4];
}
export function createEncounterActor(kind,tex,soft=false){
 if(tex?.mirrorFace)return createMirrorSpirit({texture:tex.mirrorFace,release:tex.release,soft});
 if(tex?.modelId)return makeEnemyModel(tex,soft);
 if(kind==='warajiSpirit')return createWarajiSpirit({soft});
 if(kind==='tengu'){const model=createTenguModel({scale:.64,soft});const shadow=makeContactShadow(.62,.36,soft);model.root.add(shadow);return {...model,faceOpponent(target){const dx=target.x-model.root.position.x,dz=target.z-model.root.position.z;model.root.rotation.y=Math.atan2(dx,dz);},update(params){model.update(params);placeContactShadow(shadow,model.root.position.x,model.root.position.z,model.root.position.y,params.groundHeight,true);shadow.material.opacity=shadow.userData.contact.baseOpacity*.45*(params.reveal??1);},dispose(){shadow.geometry.dispose();shadow.material.dispose();model.dispose();}};}
 if(kind==='guardian')return createEarthGuardian({scale:.92,soft});
 if(kind==='mizuchi'){const model=createMizuchiModel({scale:.92,soft,formId:3});return {...model,framingBounds:new T.Box3().setFromObject(model.root),update:params=>model.update({...params,mode:'battle'})};}
 const {height,anchor,shadow:[sx,sz]}=enemySpriteSpec(kind);
 if(tex?.bank){const lease=tex;tex=lease.bank;users.set(tex,users.get(tex)+1);lease.release();}
 else if(tex)users.set(tex,(users.get(tex)??0)+1);
 let disposed=false;
 const views=tex?.front?tex:null;
 let current=views?.front??tex,view=null,fx=0,fz=1,squashNow=0;
 const material=celSprite(current);
 material.transparent=false;
 const sprite=new T.Sprite(material);
 sprite.onBeforeRender=(_r,scene)=>{const grade=material.userData.environmentGrade.value;grade.fromArray(actorLightProfile(scene.userData.actorEnvironment));const tint=FOREST_MODEL_VARIANTS[kind]?.tint;if(tint)grade.multiply(new T.Vector3(...tint));};
 sprite.userData.inkForm=2;sprite.center.set(anchor[0],1-anchor[1]);
 sprite.position.y=.007;
 const sizeSprite=()=>sprite.scale.set(scaleFor(current,height)*(1+squashNow*.32),height*(1-squashNow),1);
 sizeSprite();
 const root=new T.Group();
 const contact=makeContactShadow(sx,sz,soft);
 root.add(contact,sprite);
 return {root,...(views?{
  faceOpponent(target){
   const dx=target.x-root.position.x,dz=target.z-root.position.z,len=Math.hypot(dx,dz);
   if(len>1e-5){fx=dx/len;fz=dz/len;view=null;}
  },
  updateView(camera){
   const next=selectView(fx,fz,camera.x-root.position.x,camera.z-root.position.z,view);
   if(view!==next){view=next;current=views[next];material.map=current;sizeSprite();}
   return view;
  }
 }:{}),update({reveal,lift=0,squash=0,flash=0,groundHeight,time=0,motion}){
  if(kind==='windWoman')lift+=.19+(motion?.reduced?0:.065*Math.sin(time*1.62)+.013*Math.sin(time*3.24));
  root.visible=reveal>.02;
  sprite.material.color.setRGB(1,1-flash*.25,1-flash*.28);
  sprite.material.userData.revealUniform.value=reveal;sprite.userData.reveal=reveal;
  sprite.position.y=.007+lift;
  squashNow=squash;sizeSprite();
  placeContactShadow(contact,root.position.x,root.position.z,root.position.y,groundHeight,true);
  contact.material.opacity=contact.userData.contact.baseOpacity*reveal*(kind==='windWoman'?.62:1)/(1+lift*3);
 },dispose(){
  if(disposed)return;
  disposed=true;
  material.dispose();contact.geometry.dispose();contact.material.dispose();
  if(tex){
   users.set(tex,users.get(tex)-1);
   if(retired.has(tex)&&!users.get(tex))releaseImages(tex);
  }
 }};

}
