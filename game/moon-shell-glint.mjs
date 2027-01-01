import * as T from './assets/three.mjs';
import {MOON_SHELLS,shellDiscoverable} from './moon-shells.mjs?v=coastShoulder1';
const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>{const t=clamp(x);return t*t*(3-2*t);};
// One discreet, soft point of light. No arrow or floating UI label.
export function shellGlintState(t,d,claimed=false,reduce=false){
 if(claimed||d>=7||!Number.isFinite(d))return 0;
 const phase=((t%3.6)+3.6)%3.6;
 const pulse=reduce?.46:.13+.64*Math.sin(Math.PI*clamp((phase-.35)/1.35))**2;
 return pulse*(1-ease((d-4)/3));
}
let texture;
function glintTexture(){
 if(texture)return texture;
 const n=32,rgba=new Uint8Array(n*n*4);
 for(let i=0;i<n*n;i++){
  const x=Math.abs((i%n+.5-n/2)/(n/2)),y=Math.abs((Math.floor(i/n)+.5-n/2)/(n/2)),r=Math.hypot(x,y);
  const core=.80*Math.exp(-19*r*r),rays=.85*Math.max((1-x)**3*Math.exp(-100*y*y),(1-y)**3*Math.exp(-100*x*x));
  rgba.set([255,250,220,Math.round(255*clamp((core+rays)*(1-ease(r))))],i*4);
 }
 texture=new T.DataTexture(rgba,n,n);texture.colorSpace=T.SRGBColorSpace;texture.minFilter=T.LinearFilter;texture.magFilter=T.LinearFilter;texture.needsUpdate=true;return texture;
}
export function mountMoonShellGlints(scene,zone,height){
 const entries=Object.entries(MOON_SHELLS).filter(([,p])=>p.zone===zone);if(!entries.length)return null;
 const root=new T.Group();root.name='moon-shell-glints';scene.add(root);
 const glints=entries.map(([id,p],i)=>{
  const sprite=new T.Sprite(new T.SpriteMaterial({map:glintTexture(),transparent:true,opacity:0,depthTest:true,depthWrite:false}));
  sprite.name=id;sprite.position.set(p.x,height(p.x,p.z)+.18,p.z);sprite.scale.set(.42,.42,1);sprite.visible=false;root.add(sprite);
  return {id,p,sprite,offset:i*.84};
 });
 return {root,update(t,hero,handled,reduce=false,enabled=true){
  for(const {id,p,sprite,offset} of glints){
   const opacity=enabled&&shellDiscoverable(id,handled)?shellGlintState(t+offset,Math.hypot(p.x-hero.x,p.z-hero.z),handled.includes(id),reduce):0;
   sprite.visible=opacity>.005;sprite.material.opacity=opacity;
   if(sprite.visible)sprite.position.y=height(p.x,p.z)+.18;
  }
 },setHandled(handled){for(const {id,sprite} of glints)if(handled.includes(id))sprite.visible=false;}};
}
