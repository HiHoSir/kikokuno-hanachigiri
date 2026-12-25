// Consistent onshore gust: no new draw pass, no per-tree transforms or
// colliders. The roots remain fixed and only the upper crown/grass flexes.
import * as T from './assets/three.mjs';
export const COASTAL_WIND_DIR=Object.freeze([.94,-.342]);
const clamp=n=>Math.max(0,Math.min(1,n));
export function gustOffset(time,anchor,y,gain){
 const [x,base,z,h]=anchor,f=clamp((y-base)/Math.max(.001,h));
 if(!f)return [0,0,0];
 const phase=x*.091+z*.073,gust=.54+.31*Math.sin(time*2-phase)+.15*Math.sin(time*4.8+phase*2);
 const strength=h*gain*f*f,forward=strength*(.30+.70*gust),side=strength*.18*Math.sin(time*3.2+phase);
 return [COASTAL_WIND_DIR[0]*forward-COASTAL_WIND_DIR[1]*side,-strength*.04*gust,COASTAL_WIND_DIR[1]*forward+COASTAL_WIND_DIR[0]*side];
}
export function createCoastalWind(soft=false){
 const time={value:0},materials=new WeakSet(),bounds=new WeakSet(),records=new Map(),center=new T.Vector3();
 let last=-Infinity;
 function bind(o,attr,gain){
  const g=o.geometry,a=g?.getAttribute(attr),p=g?.getAttribute('position');if(!a||!p||a.count!==p.count)return;
  if(!bounds.has(g)){
   let h=0;for(let i=0;i<a.count;i++)h=Math.max(h,a.getW(i));
   if(!g.boundingSphere)g.computeBoundingSphere();g.boundingSphere.radius+=h*gain*1.35;bounds.add(g);
  }
  const m=o.material;
  if(!materials.has(m)){
   materials.add(m);const old=m.onBeforeCompile,key=m.customProgramCacheKey();
   m.customProgramCacheKey=()=>key+':coastal-gust-'+attr+'-'+gain;
   m.onBeforeCompile=function(shader,renderer){
    old.call(this,shader,renderer);
    shader.uniforms.coastalWindTime=time;
    const declaration=shader.vertexShader.includes('attribute vec4 '+attr)?'':'attribute vec4 '+attr+';\n';
    shader.vertexShader='uniform float coastalWindTime;\n'+declaration+shader.vertexShader.replace('#include <project_vertex>',`
      vec4 coastalAnchor=${attr};
      float coastalFraction=clamp((position.y-coastalAnchor.y)/max(.001,coastalAnchor.w),0.,1.);
      float coastalPhase=coastalAnchor.x*.091+coastalAnchor.z*.073;
      float coastalGust=.54+.31*sin(coastalWindTime*2.-coastalPhase)+.15*sin(coastalWindTime*4.8+coastalPhase*2.);
      float coastalStrength=coastalAnchor.w*${gain.toFixed(3)}*coastalFraction*coastalFraction;
      float coastalForward=coastalStrength*(.30+.70*coastalGust);
      float coastalSide=coastalStrength*.18*sin(coastalWindTime*3.2+coastalPhase);
      transformed.xz+=vec2(.94,-.342)*coastalForward+vec2(.342,.94)*coastalSide;
      transformed.y-=coastalStrength*.04*coastalGust;
      #include <project_vertex>`);
   };
   m.userData.coastalWind=true;
  }
  // The software renderer doesn't execute custom vertex shaders. Mutate
  // only the nearby source attributes at 10Hz, shared by its fade meshes.
  if(soft&&!records.has(p))records.set(p,{o,p,a,gain,base:p.array.slice()});
 }
 function canopy(root){root.traverse(o=>{if(o.isMesh)bind(o,'treeAnchor',.18);});}
 function grass(o,anchors){o.geometry.setAttribute('windPlantAnchor',new T.Float32BufferAttribute(anchors,4));bind(o,'windPlantAnchor',.64);}
 function release(root){root.traverse(o=>{const p=o.geometry?.getAttribute('position');if(p)records.delete(p);});}
 function update(t,hero){
  time.value=t;
  if(!soft||!hero||Math.abs(t-last)<.10)return;last=t;
  for(const {o,p,a,gain,base} of records.values()){
   if(!o.parent)continue;
   o.updateWorldMatrix(true,false);center.copy(o.geometry.boundingSphere.center).applyMatrix4(o.matrixWorld);
   if(Math.hypot(hero.x-center.x,hero.z-center.z)>o.geometry.boundingSphere.radius+12)continue;
   for(let i=0;i<p.count;i++){const j=i*3,h=[a.getX(i),a.getY(i),a.getZ(i),a.getW(i)],v=gustOffset(t,h,base[j+1],gain);p.setXYZ(i,base[j]+v[0],base[j+1]+v[1],base[j+2]+v[2]);}
   p.needsUpdate=true;
  }
 }
 return {canopy,grass,release,update,offset:gustOffset,time,padding:.72};
}
