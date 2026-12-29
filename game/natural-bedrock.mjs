// Terrain-owned surface paint. The actual terrain mesh and collision remain
// unchanged: expose bedrock only where the underlying slope can shed soil.
import * as T from './assets/three.mjs';
const clamp=x=>Math.max(0,Math.min(1,x));
const ramp=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
const mix=(a,b,t)=>a+(b-a)*t;
let texture;
export async function loadNaturalBedrockTexture(){
 if(typeof Image==='undefined')return;
 try{
  const t=await new T.TextureLoader().loadAsync(new URL('./assets/bedrockmat.webp',import.meta.url).href);
  t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=2;t.needsUpdate=true;texture=t;
 }catch{} // continuous vertex paint remains on texture failure
}
export const naturalBedrockTexture=()=>texture;
const cool=new T.Color(0x858b91),warm=new T.Color(0xb5a28a),moss=new T.Color(0x697949);
// One geological exposure function shared by rendering and collision.
export function naturalBedrockExposure({x,z,y,dx,dz,road=Infinity,shore=Infinity,protectedLand=0}){
 const s=Math.hypot(dx,dz);
 const c=.5+.29*Math.sin(x*.31+z*.19+y*.42)+.19*Math.sin(x*.11-z*.47+y*.21);
 const patches=ramp(.12,.76,c),grade=ramp(.28,1.10,s);
 const open=ramp(1.05,2.3,road)*ramp(.10,.72,shore)*(1-clamp(protectedLand));
 const exposure=clamp(grade*(.48+.52*patches)+ramp(.96,1.55,s)*.38)*open;
 return exposure<.012?0:exposure;
}
export const ROCK_FACE_BLOCK_THRESHOLD=.66;
export function naturalBedrock({x,z,y,dx,dz,road=Infinity,shore=Infinity,forest=0,soil=0,protectedLand=0,moisture=0,color}){
 const dry=1-clamp(moisture);
 const c=.5+.29*Math.sin(x*.31+z*.19+y*.42)+.19*Math.sin(x*.11-z*.47+y*.21);
 const f=.5+.5*Math.cos(z*.91+x*.54+y*.66);
 const rock=naturalBedrockExposure({x,z,y,dx,dz,road,shore,protectedLand});
 const vegetation=clamp(forest)*(1-rock*.97);
 const tint=cool.clone().lerp(warm,ramp(.22,.86,c)*(.58+.20*dry))
   .lerp(moss,(1-dry)*ramp(.24,.70,f)*(.16+(1-rock)*.18))
   .multiplyScalar(.83+.24*f+.11*Math.tanh(dx*.42-dz*.66));
 return {rock,soil:clamp(soil),forest:vegetation,color:color.clone().lerp(tint,rock*.96)};
}
