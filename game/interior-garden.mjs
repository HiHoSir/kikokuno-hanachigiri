import * as T from './assets/three.mjs';
import {mountInteriorKoi} from './interior-koi.mjs?v=innCourtyard1';
import {interiorMaterial} from './interior-materials.mjs?v=sawaneQuality1';
import {createRegionalWater} from './sawane-water-surface.mjs?v=waterPresence2';
import {waterTint} from './nature-polish.mjs?v=waterSky1';
import {CARD_PAINTINGS} from './tree-cards.mjs';
import {crownSurface,displayComposedTrees} from './sawane-composed.mjs?v=walkAssist1';
import {regionalClearance} from './sawane-regional-tree.mjs?v=cameraClear1';

const toWorld=(plan,x,z)=>[(x-plan.origin[0])*plan.scale,(z-plan.origin[1])*plan.scale];
const addPath=(path,points)=>{path.moveTo(points[0][0],-points[0][1]);for(const [x,z] of points.slice(1))path.lineTo(x,-z);path.closePath();return path;};
const stone=(color)=>interiorMaterial('stone',color);
function groundGeometry(geometry){
 geometry.rotateX(-Math.PI/2);
 const p=geometry.attributes.position,uv=[];
 for(let i=0;i<p.count;i++)uv.push(p.getX(i)/1.1,p.getZ(i)/1.1);
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));return geometry;
}
function makeMesh(group,geometry,material,name,y=0){
 const mesh=new T.Mesh(geometry,material);mesh.name=name;mesh.position.y=y;mesh.receiveShadow=true;group.add(mesh);return mesh;
}
function bankGeometry(rings){
 const points=[],uv=[],faces=[],n=rings[0].points.length;
 for(const {points:ring,y} of rings)for(const [x,z] of ring){points.push(x,y,z);uv.push(x/1.1,z/1.1);}
 for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++){
  const a=j*n+i,b=j*n+(i+1)%n,c=a+n,d=b+n;
  faces.push(a,c,b,b,c,d);
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(faces);geo.computeVertexNormals();return geo;
}
/** Build the garden's actual excavation, cut into both walking surface and slab.
 * The supplied outline is the inn's existing movement-guard polygon, not an
 * unrelated illustration or wider ellipse. All three surfaces share its edge.
 * Only call in the normal floor loop; a non-containing floor returns null.
 */
export function mountExcavatedInteriorPond(parent,plan,[kind,x,z,w,d,y],outline=plan.pondOutline){
 if(kind!=='garden'||!plan.pond||!outline?.length||!outline.every(([a,b])=>a>x&&a<x+w&&b>z&&b<z+d))return null;
 const group=new T.Group();group.name='room-excavated-pond';parent.add(group);
 const grade=y*plan.scale,[left,top]=toWorld(plan,x,z),[right,bottom]=toWorld(plan,x+w,z+d);
 const contour=outline.map(([a,b])=>toWorld(plan,a,b)),[cx,cz]=toWorld(plan,...plan.pond.slice(0,2));
 const inset=r=>contour.map(([a,b])=>[cx+(a-cx)*r,cz+(b-cz)*r]);
 const shape=addPath(new T.Shape(),[[left,top],[right,top],[right,bottom],[left,bottom]]);
 shape.holes.push(addPath(new T.Path(),contour));
 const floor=makeMesh(group,groundGeometry(new T.ShapeGeometry(shape)),stone(0x939588),'room-garden-ground-cutout',grade);
 const support=makeMesh(group,groundGeometry(new T.ExtrudeGeometry(shape,{depth:.26,bevelEnabled:false,steps:1,curveSegments:1})),stone(0x7c7c70),'room-garden-support-cutout',grade-.273);
 // Sloping rock bank is dry above the waterline, visibly recessed and darker
 // below. The floor opening follows the real guard exactly; no walkable path
 // or stepping stone has been moved. A level water plane meets the bank ring.
 const waterY=grade-.10,waterRing=inset(.83),bottomRing=inset(.47);
 const bank=makeMesh(group,bankGeometry([{points:contour,y:grade},{points:waterRing,y:waterY}]),stone(0x777a6c),'room-pond-stone-bank');
 const basinWall=makeMesh(group,bankGeometry([{points:waterRing,y:waterY},{points:bottomRing,y:grade-.43}]),stone(0x777967),'room-pond-submerged-bank');
 const basin=makeMesh(group,groundGeometry(new T.ShapeGeometry(addPath(new T.Shape(),bottomRing))),stone(0x70796f),'room-pond-basin-bottom',grade-.43);
 // Radially triangulate the water to support the common shader's spatial color
 // and depth interpolation, without adding any new render pass or target.
 const v=[cx,waterY,cz],rgb=[],depth=[.68],indices=[];
 for(const ring of [.49,.83])for(const [a,b] of inset(ring)){v.push(a,waterY,b);depth.push(ring===.49?.54:.30);}
 const n=contour.length;
 for(let i=0;i<n;i++){
  const a=1+i,b=1+(i+1)%n,c=a+n,e=b+n;
  indices.push(0,b,a,a,b,c,b,e,c);
 }
 for(let i=0;i<depth.length;i++){const c=waterTint('pool',depth[i],v[i*3],v[i*3+2]);rgb.push(c.r,c.g,c.b);}
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(v,3));geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geometry.setAttribute('waterDepth',new T.Float32BufferAttribute(depth,1));geometry.setIndex(indices);geometry.computeVertexNormals();
 const water=makeMesh(group,geometry,createRegionalWater('pool',new T.Vector3(-5,8,6),{clearShallows:true}),'room-shared-pool');water.renderOrder=1;
 const koi=mountInteriorKoi(group,{cx,cz,grade,waterRing});
 return {group,floor,support,bank,basin,basinWall,water,updateKoi:koi.update};
}

export const INTERIOR_PINE_ART=CARD_PAINTINGS.pine;
export function loadInteriorPineTexture(){
 return new T.TextureLoader().loadAsync(new URL(INTERIOR_PINE_ART.file,import.meta.url).href).then(map=>{
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=2;return map;
 });
}
/** The same approved high-detail red-pine painting, curved and camera-facing
 * with the shared object-wide foreground fade. Unlike the atlas's maple tile,
 * this is the full-resolution pine originally supplied for near scenery. */
export function mountInteriorPine(parent,plan,texture){
 if(!plan.tree||!texture)return null;
 const [x,z]=toWorld(plan,...plan.tree.slice(0,2)),grade=0,h=2.30,pad=2/512;
 const pivot=(INTERIOR_PINE_ART.u-pad)/(1-2*pad),rootV=(1-INTERIOR_PINE_ART.root-pad)/(1-2*pad);
 const placement={kind:'pine',x,y:grade,z,sx:2.55,sy:h,sz:1.60,angle:0};
 const shaped=crownSurface({...placement,y:grade-h*rootV},{tile:0,standalone:true,w:1.88,h,pivot,bend:.40,lift:0,reversed:false,columns:10,rows:9});
 shaped.anchor=[x,grade,z,h];
 const group=new T.Group();group.name='room-garden-pine';group.userData.natureCanopies=[placement];
 const mesh=displayComposedTrees([shaped],texture,'room-garden-pine-curved');regionalClearance(mesh,[shaped],true);group.add(mesh);parent.add(group);return group;
}
