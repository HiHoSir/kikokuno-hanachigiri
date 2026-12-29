import {regionalClearance} from './sawane-regional-tree.mjs?v=cameraClear1';
import * as T from './assets/three.mjs';
import {face,geometryFor,meshData} from './ink-props.mjs?v=rockPaint1';
import {inkTexture} from './toon.mjs';

const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const forms=[
 // Local coordinates: distance toward the water, height, lateral spread, radius.
 [[0,0,0,.068],[.025,.19,-.025,.054],[.106,.365,-.036,.045],[.242,.584,.005,.033],[.377,.751,.033,.024],[.537,.788,.095,.013],[.669,.70,.145,.003]],
 [[.106,.365,-.036,.032],[.012,.53,-.098,.031],[-.075,.67,-.186,.021],[-.083,.762,-.262,.012],[-.016,.718,-.321,.003]],
 [[.242,.584,.005,.023],[.252,.673,.154,.019],[.350,.722,.280,.012],[.512,.662,.375,.003]],
 [[.377,.751,.033,.015],[.414,.862,-.044,.012],[.545,.888,-.133,.008],[.674,.826,-.224,.0025]],
 [[.012,.53,-.098,.017],[-.037,.612,.037,.013],[-.025,.658,.166,.0075],[.043,.62,.243,.0028]],
 [[.537,.788,.095,.009],[.586,.710,.261,.005],[.664,.635,.284,.002]],
 [[-.075,.67,-.186,.011],[.048,.725,-.271,.008],[.164,.666,-.34,.002]],
 [[.242,.584,.005,.012],[.361,.638,-.126,.009],[.501,.596,-.164,.003]]
];
// Attach sprays directly to authored branches. The same silhouettes aren't
// repeated around the trunk: most weight falls toward the water on purpose.
const sprays=[
 [0,3,.88,.31,.375,.035,0,.51],[0,4,.83,.375,.52,.051,2,-.20],[0,5,.93,.42,.50,.058,0,.46],
 [0,6,.84,.28,.43,.055,2,-.18],
 [1,2,.81,.30,.365,.030,0,-.4],[1,3,.92,.28,.38,.041,0,.42],[1,4,.81,.22,.31,.038,2,-.27],
 [2,2,.78,.365,.47,.037,2,.60],[2,3,.78,.29,.41,.048,0,-.25],
 [3,2,.70,.35,.38,.028,0,.0],[3,3,.89,.40,.52,.049,2,.52],[3,3,.22,.26,.298,.024,0,-.78],
 [4,2,.75,.275,.37,.031,2,-.46],[4,3,.77,.26,.389,.038,0,.37],
 [5,2,.92,.33,.50,.053,2,.52],[5,2,.58,.265,.46,.058,1,-.23],
 [6,2,.77,.27,.39,.051,0,.06],[6,1,.83,.24,.36,.029,2,.52],
 [7,2,.90,.31,.52,.052,1,.62],[7,2,.63,.28,.40,.043,0,-.37]
];

export function willowAnatomy(tree){
 const {x,y,z,sy:scale}=tree;
 const [dx,dz]=tree.lean??[Math.cos(tree.angle??0),Math.sin(tree.angle??0)],dir=new T.Vector2(dx,dz).normalize();
 const across=new T.Vector2(-dir.y,dir.x);
 const authored=forms.map(line=>line.map(([f,up,w,r])=>[
  x+scale*(f*dir.x+w*across.x),y+up*scale,z+scale*(f*dir.y+w*across.y),r*scale
 ]));
 const fronds=sprays.map(([b,idx,t,width,len,sweep,paint,spin],i)=>{
  const line=authored[b],tip=line[idx],from=line[idx-1],anchor=tip.slice(0,3).map((n,k)=>T.MathUtils.lerp(from[k],n,t));
  return {anchor,width:width*scale,length:len*scale,sweep:sweep*scale,paint,
   angle:Math.atan2(dir.y,dir.x)+spin+(i%3-.8)*.16,direction:[dir.x,dir.y]};
 });
 return {trunk:authored[0],branching:authored.slice(1),fronds,direction:dir.toArray()};
}
const bark=[0x514535,0x63543f,0x776449,0x8f7957,0x9e8961,0x786c52].map(c=>new T.Color(c));
const shade=new T.Color();
const woodMaterial=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
function limb(mesh,path,sides,seed){
 const sun=V(-.55,.66,.47).normalize();
 const original=path;
 const curve=new T.CatmullRomCurve3(original.map(p=>V(...p)));
 const steps=(original.length-1)*3;
 const points=curve.getPoints(steps);
 path=points.map((p,i)=>{
  const segment=Math.min(original.length-2,Math.floor(i/3));
  const radius=T.MathUtils.lerp(original[segment][3],original[segment+1][3],(i-segment*3)/3);
  return [p.x,p.y,p.z,radius];
 });
 const frame=points.map((q,i)=>{
  const forward=points[Math.min(i+1,points.length-1)].clone().sub(points[Math.max(0,i-1)]).normalize();
  const axis=Math.abs(forward.y)>.79?V(0,0,1):V(0,1,0);
  const u=axis.cross(forward).normalize(),v=forward.clone().cross(u).normalize();
  return [q,u,v];
 });
 const ray=(i,j)=>{
  const [p,u,v]=frame[i],a=j*Math.PI*2/sides;
  const r=path[i][3]*(1+.14*Math.sin(2*a+seed)+.075*Math.cos(5*a-i*.35+seed));
  return [p.clone().addScaledVector(u,Math.cos(a)*r).addScaledVector(v,Math.sin(a)*r*.87).toArray(),
   u.clone().multiplyScalar(Math.cos(a)).addScaledVector(v,Math.sin(a))];
 };
 for(let i=0;i<path.length-1;i++)for(let j=0;j<sides;j++){
  const [a,n]=ray(i,j),[b]=ray(i,j+1),[c]=ray(i+1,j+1),[d]=ray(i+1,j);
  const light=n.dot(sun)*.45+.54;
  shade.copy(bark[Math.max(0,Math.min(5,Math.round(light*4+((j+2*i)%5===2?.7:0))))]);
  shade.multiplyScalar(.92+.10*Math.sin(j*2.07+seed)**2);
  face(mesh,a,b,c,shade);face(mesh,a,c,d,shade);
 }
}
function roots(dest,tree,seed,dir){
 const s=tree.sy,b=[tree.x,tree.y,tree.z],theta=Math.atan2(dir[1],dir[0]);
 for(let i=0;i<5;i++){
  const a=theta+i*1.27+seed*.09,d=Math.cos(a),e=Math.sin(a),l=s*(.111+.046*Math.sin(i*2.03)**2);
  limb(dest,[[b[0],b[1]+s*.076,b[2],s*.045],[b[0]+d*l*.46,b[1]+.006,b[2]+e*l*.46,s*.030],
   [b[0]+d*l,b[1]-.05,b[2]+e*l,s*.003]],5,seed+i*.27);
 }
}
// The runtime can fall back to three trunk-free edge regions of the existing
// willow illustration when the dedicated transparent foliage atlas is absent.
const oldU=[ [0,.342,.392,.857],[.674,.559,.961,.901],[.699,.384,.994,.720] ];
const newU=[ [0,0,1/3,1],[1/3,0,2/3,1],[2/3,0,1,1] ];
const triangles=[0,1,2,0,2,3];
function spray(out,f,atlas,i){
 const [a,b,c,d]=(atlas?newU:oldU)[f.paint];
 const uv=[[a,1-d],[c,1-d],[c,1-b],[a,1-b]];
 for(let j=0;j<2;j++){
  const angle=f.angle+j*Math.PI/2.52,ux=Math.cos(angle),uz=Math.sin(angle);
  const width=f.width*(j?.88:1),bias=j%2?.43:.53,w0=-width*bias,w1=width*(1-bias);
  const point=(u,below,move)=>[f.anchor[0]+ux*u+f.direction[0]*move,f.anchor[1]+below,
   f.anchor[2]+uz*u+f.direction[1]*move];
  const q=[point(w0,-f.length,f.sweep),point(w1,-f.length,f.sweep),
   point(w1,.038,0),point(w0,.038,0)];
  const shade=.86+(i%5)*.022-j*.027;
  for(const k of triangles){out.p.push(...q[k]);out.uv.push(...uv[j?[1,0,3,2][k]:k]);out.c.push(shade*.952,shade,shade*.919);}
 }
}
const leafMaterials=new WeakMap();
function leafMaterial(tex){
 if(!leafMaterials.has(tex))leafMaterials.set(tex,inkTexture({map:tex,alphaTest:.24,side:T.DoubleSide,vertexColors:true,depthWrite:true,transparent:false}));
 return leafMaterials.get(tex);
}
export function makeWillowForms(trees,textures){
 const atlas=textures?.willowLeaves,tex=atlas??textures?.willow;
 if(!tex||!trees.length)return null;
 const branchMesh=meshData(),leafMesh={...meshData(),uv:[]},group=new T.Group(),woodAnchors=[],leafAnchors=[];
 group.name='lakeside-willows';group.userData.natureCanopies=trees;
 trees.forEach((tree,i)=>{
  const rig=willowAnatomy(tree),wStart=branchMesh.p.length,lStart=leafMesh.p.length;
  limb(branchMesh,rig.trunk,9,.42+i*.71);roots(branchMesh,tree,i,rig.direction);
  rig.branching.forEach((path,j)=>limb(branchMesh,path,7,1+i*.63+j*.49));
  rig.fronds.forEach((f,j)=>spray(leafMesh,f,Boolean(atlas),j));
  const anchor=[tree.x+rig.direction[0]*tree.sy*.22,tree.y,tree.z+rig.direction[1]*tree.sy*.22,tree.sy];
  woodAnchors.push({anchor,p:branchMesh.p.slice(wStart)});leafAnchors.push({anchor,p:leafMesh.p.slice(lStart)});
 });
 const wood=new T.Mesh(geometryFor(branchMesh),woodMaterial.clone());wood.name='willow-solid-wood';
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(leafMesh.p,3));
 geometry.setAttribute('color',new T.Float32BufferAttribute(leafMesh.c,3));
 geometry.setAttribute('uv',new T.Float32BufferAttribute(leafMesh.uv,2));geometry.computeBoundingSphere();
 const leafBase=leafMaterial(tex),paint=leafBase.clone();paint.onBeforeCompile=leafBase.onBeforeCompile;
 const leaves=new T.Mesh(geometry,paint);leaves.name='willow-leaf-sprays';leaves.userData.foregroundPaint=true;
 regionalClearance(wood,woodAnchors,true);regionalClearance(leaves,leafAnchors,true);
 group.add(wood,leaves);
 return group;
}
