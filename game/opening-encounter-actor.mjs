import {makeContactShadow,placeContactShadow,actorLightProfile} from './contact-light.mjs';
// Ordinary opponents are single cutouts in the existing 3D scene.
// Feet are the sprite origin, so foreground, depth and local grade still apply.
import {ENEMY_SIZES} from './enemy-sizes.mjs?v=enemyScale1';
import * as T from './assets/three.mjs';
import {celSprite} from './character-cel.mjs?v=contactGrade1';
import {createEarthGuardian} from './earth-guardian-3d.mjs?v=earthChapter1';
import {createMizuchiModel} from './mizuchi-3d.mjs?v=contactGrade1';

const specs=Object.freeze({
 frog:{file:'mischief-frog-cel.webp',anchor:[.5,.968]},
 crab:{file:'river-stone-crab-cel.webp',anchor:[.5,.968]},
 susuki:{file:'susuki-kaburi.webp',asset:'../prototypes/combat-lab/dist/review/grassland-enemy/susuki-kaburi.webp',anchor:[.5,.981]},
 kodama:{file:'kodama.webp',anchor:[.5,.981]},
 kawahime:{file:'kawahime.webp',anchor:[.5,.981]},
 tanuki:{file:'tanuki-front.webp',asset:'../prototypes/combat-lab/dist/review/legacy-tanuki/tanuki-front.webp',anchor:[.5,.981]},
 nurikabe:{file:'nurikabe.webp',anchor:[.5,.981]},
 moguri:{file:'moguri.webp',anchor:[.5,.981]},
 mirrorSpirit:{file:'mirrorSpirit.webp',anchor:[.5,.981]},
 stonePrincess:{file:'stonePrincess.webp',anchor:[.5,.981]},
 mouse:{file:'sasa-mouse-cel.webp',anchor:[.5,.968]},
});
const sizedSpecs=Object.freeze(Object.fromEntries(Object.entries(specs).map(([id,s])=>[id,Object.freeze({...s,...ENEMY_SIZES[id]})])));
export const enemySpriteSpec=id=>sizedSpecs[id];
const assets=new Map();
let loader;
export function prepareEncounterActor(kind){
 if(kind==='mizuchi'||kind==='guardian')return Promise.resolve(null);
 if(!assets.has(kind)){
  const {file,asset}=enemySpriteSpec(kind);
  loader??=new T.TextureLoader();
  assets.set(kind,loader.loadAsync(new URL(asset??'./assets/opponents/'+file,import.meta.url).href)
   .then(tex=>{tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=1;return tex;}).catch(err=>{assets.delete(kind);throw err;}));
 }
 return assets.get(kind);
}
const scaleFor=(tex,h)=>h*tex.image.width/tex.image.height;
export function createEncounterActor(kind,tex,soft=false){
 if(kind==='guardian')return createEarthGuardian({scale:.92,soft});
 if(kind==='mizuchi'){const model=createMizuchiModel({scale:.92,soft,formId:3});return {...model,framingBounds:new T.Box3().setFromObject(model.root),update:params=>model.update({...params,mode:'battle'})};}
 const {height,anchor,shadow:[sx,sz]}=enemySpriteSpec(kind);
 const material=celSprite(tex);
 material.transparent=false;
 const sprite=new T.Sprite(material);
 sprite.onBeforeRender=(_r,scene)=>material.userData.environmentGrade.value.fromArray(actorLightProfile(scene.userData.actorEnvironment));
 sprite.userData.inkForm=2;sprite.center.set(anchor[0],1-anchor[1]);
 sprite.position.y=.007;
 sprite.scale.set(scaleFor(tex,height),height,1);
 const root=new T.Group();
 const contact=makeContactShadow(sx,sz,soft);
 root.add(contact,sprite);
 return {root,update({reveal,lift=0,squash=0,flash=0,groundHeight}){
  root.visible=reveal>.02;
  sprite.material.color.setRGB(1,1-flash*.25,1-flash*.28);
  sprite.material.userData.revealUniform.value=reveal;sprite.userData.reveal=reveal;
  sprite.position.y=.007+lift;
  sprite.scale.set(scaleFor(tex,height)*(1+squash*.32),height*(1-squash),1);
  placeContactShadow(contact,root.position.x,root.position.z,root.position.y,groundHeight,true);
  contact.material.opacity=contact.userData.contact.baseOpacity*reveal/(1+lift*3);
 },dispose(){material.dispose();contact.geometry.dispose();contact.material.dispose();}};
}
