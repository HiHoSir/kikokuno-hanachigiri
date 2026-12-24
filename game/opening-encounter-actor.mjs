// Ordinary opponents are single cutouts in the existing 3D scene.
// Feet are the sprite origin, so foreground, depth and local grade still apply.
import * as T from './assets/three.mjs';
import {celSprite} from './character-cel.mjs';
import {createEarthGuardian} from './earth-guardian-3d.mjs?v=earthChapter1';
import {createMizuchiModel} from './mizuchi-3d.mjs?v=mizuchiBoss1';

const specs=Object.freeze({
 frog:{file:'mischief-frog-cel.webp',height:.62,anchor:[.5,.968],shadow:[.33,.23]},
 crab:{file:'river-stone-crab-cel.webp',height:.69,anchor:[.5,.968],shadow:[.42,.24]},
 susuki:{file:'susuki-kaburi.webp',asset:'../prototypes/combat-lab/dist/review/grassland-enemy/susuki-kaburi.webp',height:.76,anchor:[.5,.981],shadow:[.28,.19]},
 kodama:{file:'kodama.webp',height:.91,anchor:[.5,.981],shadow:[.36,.23]},
 kawahime:{file:'kawahime.webp',height:1.04,anchor:[.5,.981],shadow:[.33,.22]},
 tanuki:{file:'tanuki-front.webp',asset:'../prototypes/combat-lab/dist/review/legacy-tanuki/tanuki-front.webp',height:.78,anchor:[.5,.981],shadow:[.31,.21]},
 nurikabe:{file:'nurikabe.webp',height:.84,anchor:[.5,.981],shadow:[.41,.26]},
 moguri:{file:'moguri.webp',height:.66,anchor:[.5,.981],shadow:[.36,.23]},
 mirrorSpirit:{file:'mirrorSpirit.webp',height:1.12,anchor:[.5,.981],shadow:[.36,.25]},
 stonePrincess:{file:'stonePrincess.webp',height:1.12,anchor:[.5,.981],shadow:[.39,.25]},
 mouse:{file:'sasa-mouse-cel.webp',height:.46,anchor:[.5,.968],shadow:[.20,.13]},
});
export const enemySpriteSpec=id=>specs[id];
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
 sprite.userData.inkForm=2;sprite.center.set(anchor[0],1-anchor[1]);
 sprite.position.y=.007;
 sprite.scale.set(scaleFor(tex,height),height,1);
 const root=new T.Group();
 const contact=new T.Mesh(new T.CircleGeometry(1,20),new T.MeshBasicMaterial({color:0x223320,transparent:true,opacity:.30,depthWrite:false}));
 contact.rotation.x=-Math.PI/2;contact.position.y=.012;contact.scale.set(sx,sz,1);
 root.add(contact,sprite);
 return {root,update({reveal,lift=0,squash=0,flash=0}){
  root.visible=reveal>.02;
  sprite.material.color.setRGB(1,1-flash*.25,1-flash*.28);
  sprite.material.userData.revealUniform.value=reveal;sprite.userData.reveal=reveal;
  sprite.position.y=.007+lift;
  sprite.scale.set(scaleFor(tex,height)*(1+squash*.32),height*(1-squash),1);
  contact.material.opacity=.30*reveal/(1+lift*3);
 },dispose(){material.dispose();contact.geometry.dispose();contact.material.dispose();}};
}
