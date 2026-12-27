// Dedicated sacred Yakusugi sculpture. No normal-tree atlas, billboard or
// camera-dependent shape; static indexed batches, deterministic branch geometry.
import * as T from './assets/three.mjs';
import {celMaterial} from './toon.mjs';
const v=(x,y,z)=>new T.Vector3(x,y,z),C=x=>new T.Color(x);
const TAU=Math.PI*2, clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const hash=(a,b=0)=>{const n=Math.sin(a*137.173+b*91.33+72.12)*43758.5453;return n-Math.floor(n);};
class Batch{
 constructor(){this.p=[];this.c=[];this.i=[];this.uv=[];this.moss=[];}
 vert(p,c,u=0,t=0,mossCover=0){const n=this.p.length/3;this.p.push(p.x,p.y,p.z);this.c.push(c.r,c.g,c.b);this.uv.push(u,t);this.moss.push(mossCover);return n;}
 tri(a,b,c){this.i.push(a,b,c);}
 leaf(a,b,c,d,color){const k=this.vert(a,color.clone().multiplyScalar(.71));this.vert(b,color);this.vert(c,color.clone().multiplyScalar(1.12));this.vert(d,color.clone().multiplyScalar(.93));this.tri(k,k+1,k+2);this.tri(k,k+2,k+3);}
 mesh(name,material){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2));g.setAttribute('mossCover',new T.Float32BufferAttribute(this.moss,1));g.setIndex(this.i);g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();const m=new T.Mesh(g,material);m.name=name;return m;}
}
const barkBase=C(0xe8dfd2),barkDark=C(0x988c7e),barkLight=C(0xf6f0e5),moss=C(0x9cae77);
// Seamless narrow broken longitudinal fibers locally painted into a small
// texture; the relief remains real geometry. No normal/displacement passes.
function barkGrain(){
 const W=192,H=256,pix=new Uint8Array(W*H*4);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const u=x/W*TAU,t=y/H*TAU;
  const warp=u+.025*Math.sin(t*2+u*3)+.012*Math.sin(t*5-u*7);
  const wave=.5+.5*Math.sin(warp*29+.6*Math.sin(t+u*4)),ridge=Math.pow(wave,6);
  const splinter=Math.pow(.5+.5*Math.sin(warp*57+Math.cos(t*3+u*2)*.45),12);
  const broken=(.5+.5*Math.sin(u*13+Math.sin(t*3)*.8+t))*.22;
  const n=hash(x,y),grey=clamp(.88-.34*ridge-.17*splinter+broken+.10*(n-.5))*255;
  const i=(y*W+x)*4;pix[i]=grey;pix[i+1]=grey;pix[i+2]=Math.min(255,grey+3);pix[i+3]=255;
 }
 const texture=new T.DataTexture(pix,W,H,T.RGBAFormat);
 texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.magFilter=T.LinearFilter;texture.minFilter=T.LinearMipmapLinearFilter;texture.generateMipmaps=true;texture.colorSpace=T.SRGBColorSpace;texture.needsUpdate=true;return texture;
}
const barkTexture=typeof document==='undefined'?barkGrain():new T.TextureLoader().load(new URL('./assets/sacred-cedar-bark.webp?v=compactVillage2',import.meta.url).href);
barkTexture.wrapS=barkTexture.wrapT=T.RepeatWrapping;barkTexture.colorSpace=T.SRGBColorSpace;barkTexture.anisotropy=4;
const barkMat=celMaterial({vertexColors:true,side:T.DoubleSide,map:barkTexture});
// Moss is embedded in the existing wood draw; its patch mask follows the
// true root/branch surfaces rather than floating transparent decals.
barkMat.customProgramCacheKey=()=> 'yakusugi-dense-moss-v1';
barkMat.onBeforeCompile=shader=>{
 shader.vertexShader='attribute float mossCover; varying float vMossCover;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvMossCover=mossCover;');
 shader.fragmentShader='varying float vMossCover;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 float barkDetail=dot(diffuseColor.rgb,vec3(.28,.55,.17));
 float mossGrain=.5+.5*sin(vMapUv.x*325.+vMapUv.y*183.)*sin(vMapUv.y*271.-vMapUv.x*157.);
 float mossEdge=clamp(vMossCover+.12*sin(barkDetail*53.)+.15*(mossGrain-.5),0.,1.);
 vec3 mossColor=mix(vec3(.049,.085,.016),vec3(.35,.44,.10),clamp(barkDetail*2.7+.17*mossGrain+.04,0.,1.));
 diffuseColor.rgb=mix(diffuseColor.rgb,mossColor,smoothstep(.32,.86,mossEdge)*.86);
 `);
};
const cedarTexture=typeof document==='undefined'?null:new T.TextureLoader().load(new URL('./assets/sacred-cedar-sprig.webp?v=compactVillage2',import.meta.url).href);
if(cedarTexture){cedarTexture.colorSpace=T.SRGBColorSpace;cedarTexture.anisotropy=4;}
const frondMat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,alphaTest:.36,map:cedarTexture});
const fiberMat=celMaterial({vertexColors:true,side:T.DoubleSide});
// Ring frames are transported through a curved spline, not a chain of flat
// cylinders. Longitudinal radial ridges and darker recessed color produce
// fibrous bark; moss follows the upward side and old flutes.
function tube(batch,raw,radii,{seed=1,sides=20,segments=18,groove=.13,root=false,palette=null,mossiness=.52}={}){
 const curve=new T.CatmullRomCurve3(raw.map(p=>Array.isArray(p)?v(...p):p),false,'centripetal');
 const rings=[],prev=v(1,0,0),length=curve.getLength(),tiles=Math.max(1,Math.round(TAU*radii[0]/3.3));
 for(let i=0;i<=segments;i++){
  const t=i/segments,p=curve.getPoint(t),dir=curve.getTangent(t).normalize();let u=prev.clone().addScaledVector(dir,-prev.dot(dir));
  if(u.lengthSq()<.01)u=v(0,0,1).addScaledVector(dir,-dir.z);
  u.normalize();prev.copy(u);const w=dir.clone().cross(u).normalize();
  const f=t*(radii.length-1),a=Math.min(radii.length-2,Math.floor(f)),r=T.MathUtils.lerp(radii[a],radii[a+1],f-a),row=[];
  for(let j=0;j<=sides;j++){
   const ang=TAU*j/sides,twist=ang+.22*Math.sin(t*7+seed)+t*.43;
   const ridge=Math.sin(twist*9+seed)*.55+Math.sin(twist*15-seed*.8)*.24+Math.cos(twist*4+seed)*.21;
   const RR=r*(1+groove*ridge+.072*Math.sin(twist*3+seed)*Math.sin(t*10+seed));
   const norm=u.clone().multiplyScalar(Math.cos(ang)).addScaledVector(w,Math.sin(ang));
   const pos=p.clone().addScaledVector(norm,RR);
   const vein=(ridge*.5+.5),grain=.5+.5*Math.sin(twist*25+t*.8+seed);
   let col=palette?palette.clone().multiplyScalar(.83+.23*vein):barkBase.clone().lerp(barkDark,clamp((.43-vein)*1.15+grain*.13)).lerp(barkLight,clamp((vein-.30)*.84));
   let mossCover=0;
   if(!palette){
    const lobe=.5+.5*Math.sin(twist*4+seed+t*8),fleck=.5+.5*Math.sin(twist*12+seed+t*17);
    // roots remain thickly mossy, trunk's crevices carry it upwards,
    // horizontal limbs have moist upper faces with irregular bare bark.
    const groundMoss=root?.66+.29*Math.max(0,norm.y):seed===7?clamp(1.11-p.y*.102)*(.58+.52*lobe):clamp(norm.y+.13)*.97;
    mossCover=clamp((groundMoss+.30*(lobe-.5)+.18*(fleck-.5))*mossiness*1.16);
    col.lerp(moss,mossCover*.30);
   }
   row.push(batch.vert(pos,col,j/sides*tiles,t*length/3.3,mossCover));
  }
  if(i){const prev=rings[i-1];for(let j=0;j<sides;j++){const k=j+1;batch.tri(prev[j],prev[k],row[j]);batch.tri(row[j],prev[k],row[k]);}}
  rings.push(row);
 }
 const end=curve.getPoint(1),c=batch.vert(end,palette??barkLight);const last=rings.at(-1);for(let j=0;j<sides;j++)batch.tri(last[j],last[j+1],c);
}
const TRUNK=[[0,-.27,0],[.06,1.25,.04],[-.3,3.1,.09],[.26,5.5,-.27],[-.40,8.0,.12],[.1,10.6,.23],[.65,13.1,-.40],[.28,15.8,-.46],[.8,18.2,-.12]];
const RAD=[2.33,1.83,1.38,1.06,.83,.68,.48,.29,.075];
// Big irregular ascending boughs. Deliberate dead ends and asymmetric
// crowns with open gaps make the ancient trunk readable, not a giant cone.
const BOUGHS=[
 {p:[[-.7,3.6,.18],[-2.3,4.1,.5],[-4.0,4.6,1.0],[-5.4,5.5,1.5],[-6.1,6.3,1.15]],r:[.93,.74,.48,.25,.075],pads:[2,3,4]},
 {p:[[.5,5.25,-.28],[2.3,5.75,-.52],[4.2,6.55,-1.25],[5.55,7.6,-1.4],[6.5,8.1,-1.95]],r:[.85,.63,.42,.23,.045],pads:[2,3,4]},
 {p:[[.05,6.6,-.4],[-.4,7.2,-2.25],[-.65,8.2,-4.2],[-1.6,9.1,-5.3]],r:[.75,.52,.33,.05],pads:[2,3]},
 {p:[[-.1,8.1,.42],[-1.4,8.85,2.3],[-1.85,9.6,4.25],[-.9,10.5,5.2]],r:[.64,.46,.25,.045],pads:[2,3]},
 {p:[[-.55,9.25,-.2],[-2.1,10,-1.2],[-4.1,11.05,-1.65],[-4.8,12.1,-2.6]],r:[.63,.43,.24,.04],pads:[2,3]},
 {p:[[.25,10.9,.3],[1.85,11.8,1.6],[3.5,12.3,2.5],[4.45,13.45,2.85]],r:[.57,.38,.23,.05],pads:[2,3]},
 {p:[[.45,12.65,-.1],[2.4,13.5,-.6],[3.0,15.0,-1.6],[3.7,15.5,-2.1]],r:[.43,.32,.16,.045],pads:[2,3]},
 {p:[[.1,14.1,-.25],[-1.65,14.8,-.8],[-2.6,16.0,-1.5],[-3.8,16.4,-1.0]],r:[.35,.26,.13,.04],pads:[2,3]},
 {p:[[.35,15.6,-.1],[.2,16.7,1.5],[.35,17.55,2.4]],r:[.24,.15,.035],pads:[2]},
 {p:[[.75,17.3,-.1],[1.7,18.1,-.8],[1.0,18.85,-1.1]],r:[.18,.10,.025],pads:[1,2]},
 // bare weathered breaks
 {p:[[-1.05,4.9,-.38],[-2.0,5.7,-.9],[-2.65,7.5,-1.1]],r:[.51,.28,.035],pads:[]},
 {p:[[1.05,8.45,.2],[2.5,9.1,.35],[3.1,10.8,.45]],r:[.45,.27,.025],pads:[]}
];
// Dedicated hand-painted Yakusugi needles on small, curved 3D sprays.
// Each surface follows the actual twig's direction (not camera-facing).
// Layering tilted convex fans at unequal heights gives a rounded bough
// silhouette with needle-sized edges at much lower cost than individual
// geometric needles. The real trunk, branches and rooted base stay 3D.
function leafFan(batch,base,az,scale,tilt,seed,tone){
 const dir=v(Math.cos(az),0,Math.sin(az)),side=v(-dir.z,0,dir.x);
 const cols=6,rows=4,start=batch.p.length/3,span=scale*2.2,L=scale*.97;
 for(let j=0;j<=rows;j++){
  const t=j/rows;
  for(let i=0;i<=cols;i++){
   const u=i/cols,f=(u-.5)*2;
   const bend=scale*(.18*Math.sin(t*Math.PI)-.20*f*f*t+.07*Math.sin(f*3+seed)*t);
   const pos=base.clone().addScaledVector(dir,L*t).addScaledVector(side,f*span*.5*(.78+.22*t));
   pos.y+=tilt*t*L+bend;
   const c=C(0xffffff).multiplyScalar(tone*(.85+.12*t+.06*(1-f*f)));
   batch.vert(pos,c,u,t);
   if(j&&i){const k=start+j*(cols+1)+i;batch.tri(k-cols-2,k-cols-1,k);batch.tri(k-cols-2,k,k-1);}
  }
 }
}
function pad(batch,wood,center,scale,seed,outward){
 const yaw=Math.atan2(outward.z,outward.x);
 for(let k=0;k<13;k++){
  const az=yaw+k*2.39996+hash(seed,k)*.6,dir=v(Math.cos(az),0,Math.sin(az));
  const size=scale*(.63+.29*hash(k,seed)),layer=k%3;
  const base=center.clone().addScaledVector(dir,.08*scale).add(v(0,(layer-.7)*scale*.22,0));
  const end=base.clone().addScaledVector(dir,size*.71).add(v(0,size*.09,0));
  if(k%5===0)tube(wood,[base,base.clone().lerp(end,.52).add(v(0,.06*scale,0)),end],[.07*scale,.035*scale,.007],{seed:seed+k,sides:6,segments:4,groove:.04,mossiness:.48});
  const tilt=(layer===0?-.33:layer===1?.24:.53)+.18*(hash(k+31,seed)-.5);
  leafFan(batch,base,az,size,tilt,seed+k,.77+.21*hash(k,seed+13));
 }
}
export function buildSacredYakusugi(spec,ground){
 const S=spec.tree,sy=ground(S),g=new T.Group();g.name='forest-sacred-yakusugi';g.position.set(S.x,sy,S.z);
 const trunk=new Batch(),roots=new Batch(),foliage=new Batch(),rope=new Batch();
 tube(trunk,TRUNK,RAD,{seed:7,sides:64,segments:64,groove:.29,mossiness:1.0});
 // Short swollen supplementary buttress ridges climb the trunk, then merge
 // into the ground-conforming root network. Spec supplies the root reach.
 for(let i=0;i<spec.roots.length;i++){
  const {angle,length,width}=spec.roots[i],dx=Math.cos(angle),dz=Math.sin(angle),side=v(-dz,0,dx);
  const at=(d,h,wiggle=0)=>{const x=dx*d+side.x*wiggle,z=dz*d+side.z*wiggle;return v(x,ground({x:S.x+x,z:S.z+z})-sy+h,z);};
  const path=[at(.82,1.75+.62*hash(i,3)),at(1.62,.96),at(length*.73,.46,.12*Math.sin(i)),at(length,.10),at(length+.19,-.045)];
  tube(roots,path,[width*1.16,width*.98,width*.68,width*.25,.045],{seed:19+i,sides:20,segments:17,groove:.18,root:true,mossiness:.98});
 }
 for(let k=0;k<BOUGHS.length;k++){
  const {p,r,pads}=BOUGHS[k];
  tube(trunk,p,r,{seed:20+k,sides:24,segments:23,groove:.18,mossiness:1});
  for(let j=0;j<pads.length;j++){
   const i=pads[j],base=v(...p[i]),prev=v(...p[i-1]),out=base.clone().sub(prev),rad=1.55+.50*hash(k,j)+(k<4?.34:0);
   // One fork off each major bough, then a distinct cedar foliage pad
   // beyond the fork and one compact crown where the branch ends.
   const hv=v(-out.z,0,out.x).normalize(),s=(k+j)%2?1:-1;
   const fork=base.clone().addScaledVector(hv,rad*.65*s).add(v(0,.18+rad*.25,0)),tip=fork.clone().addScaledVector(hv,rad*.42*s).addScaledVector(out.clone().normalize(),rad*.45);
   tube(trunk,[prev.clone().lerp(base,.64),fork,tip],[r[i-1]*.38,r[i-1]*.22,.025],{seed:k*5+j,sides:12,segments:9,groove:.13,mossiness:.65});
   pad(foliage,trunk,tip,rad,15+k*9+j,out);
   if(i===p.length-1)pad(foliage,trunk,base.clone().add(v(0,.16,0)),rad*.77,79+k*7+j,out);
  }
 }
 // Braided real three-dimensional rope around the sculpted trunk, not
 // pasted over a broadleaf billboard; subtle paper shide with folded faces.
 const ry=1.65,trunkMesh=trunk.mesh('forest-sacred-trunk',barkMat),ray=new T.Raycaster();
 // Rope radius is sampled on the actual trunk at this height, including
 // irregular bark ridges, rather than approximated from a separate circle.
 const ropePoint=(a,y,extra=0)=>{
  const n=v(Math.cos(a),0,Math.sin(a));ray.set(n.clone().multiplyScalar(6).add(v(0,y,0)),n.clone().negate());ray.far=8;
  const hit=ray.intersectObject(trunkMesh,false)[0];
  return (hit?hit.point:v(n.x*1.86,y,n.z*1.86)).clone().addScaledVector(n,.09+extra);
 };
 for(let strand=0;strand<3;strand++){
  const pts=[],N=120;
  for(let i=0;i<=N;i++){
   const a=i/N*TAU,braid=a*29+strand*TAU/3;
   pts.push(ropePoint(a,ry+.075*Math.sin(a*3)+.052*Math.sin(braid),.043*Math.cos(braid)));
  }
  tube(rope,pts,[.055,.052],{seed:strand,sides:8,segments:120,groove:.05,palette:C(0xc9b27a)});
 }
 const paper=C(0xf0e6c8);
 for(let i=0;i<9;i++){
  const a=i*TAU/9+.25,base=ropePoint(a,ry-.04,.035),side=v(-Math.sin(a),0,Math.cos(a)),normal=v(Math.cos(a),0,Math.sin(a));
  const p=(u,y,n=0)=>base.clone().addScaledVector(side,u).addScaledVector(normal,n).add(v(0,y,0));
  rope.leaf(p(-.13,0),p(.15,.02),p(.055,-.29,.11),p(-.19,-.28,.084),paper);
  rope.leaf(p(-.19,-.28,.084),p(.055,-.25,.11),p(.14,-.46,.19),p(-.12,-.49,.13),paper);
  rope.leaf(p(-.12,-.49,.13),p(.14,-.46,.19),p(.025,-.72,.19),p(-.23,-.67,.14),paper);
 }
 g.add(trunkMesh,roots.mesh('forest-sacred-tree-roots',barkMat),foliage.mesh('forest-sacred-cedar-fronds',frondMat),rope.mesh('forest-sacred-shimenawa',fiberMat));
 return g;
}
