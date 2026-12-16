import * as T from './assets/three.mjs';
import {base} from './world.mjs?v=valley20';
import {foundations,surfaceHeight} from './foundation.mjs?v=valley14';
import {SLUICE} from './sluice.mjs?v=valley17';
import {TEA} from './valley-tea.mjs?v=valley20';
import {VALLEY_EXIT} from './valley-trail.mjs?v=valley20';

function markerMaterial(color){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=48;
 const c=canvas.getContext('2d');
 c.beginPath();c.moveTo(7,13);c.lineTo(41,13);c.lineTo(24,37);c.closePath();
 c.lineJoin='round';c.lineWidth=5;c.strokeStyle='#302a22';c.stroke();
 c.fillStyle=color;c.fill();
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
 return new T.SpriteMaterial({map:tex,alphaTest:.45,depthTest:true,depthWrite:true});
}

export function interactionFlags(cell,custom=null){
 const f=foundations.shrine,porch=foundations.house.porch,s=SLUICE,e=VALLEY_EXIT;
 const entries=[
  ['mirror',f.b.x,f.top+1.24,f.front+.31,'mirror'],
  ['gate',s.x+.55,base(s.x,s.z)+1.12,s.z,'help-gate','water'],
  ['tea',TEA.x-.115,porch+.40,TEA.z+.013,'tea'],
  ['exit',e.x,surfaceHeight(e.x,e.z,cell)+.63,e.z,'valley-exit'],
 ];
 const neutral=markerMaterial('#ecdfbb'),selected=markerMaterial('#ffda72');
 const root=new T.Group();root.name='valley-interaction-markers';
 const nodes=(custom??entries).map(([id,x,y,z,...actions])=>{
  const sprite=new T.Sprite(neutral);sprite.name='inspect-mark-'+id;sprite.position.set(x,y,z);
  sprite.userData.inkForm=2;sprite.visible=false;root.add(sprite);return {sprite,id,actions};
 });
 return {root,update(ids,target){
  for(const {sprite,id,actions} of nodes){
   sprite.visible=ids.includes(id);
   if(!sprite.visible)continue;
   const focus=actions.includes(target);
   sprite.material=focus?selected:neutral;
   sprite.scale.setScalar(focus?.31:.25);
  }
 }};
}
