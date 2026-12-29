import {regionalClearance} from './sawane-regional-tree.mjs?v=cameraClear1';
import {gardenTreePosition} from './sawane-crops.mjs?v=walkAssist1';
import {middleTreeProfile,middleBoughSamples} from './sawane-valley-style.mjs?v=walkAssist1';
import {fitSceneryRoot,isDryWoodlandSite,sawaneGround,hierarchyHeight} from './sawane-harmony.mjs?v=walkAssist1';
import {composedTreeProfile,uprightCedarFoot,crownSurface,safeCrown,displayComposedTrees} from './sawane-composed.mjs?v=walkAssist1';
import * as T from './assets/three.mjs';
import {seatedTerrain} from './foundation.mjs?v=walkAssist1';
import {fringe} from './fringe.mjs?v=walkAssist1';
import {makeForestCards} from './tree-cards.mjs?v=treeFacing1';
import {placeLibrary,pose} from './ink-props.mjs?v=rockPaint1';
import {sawaneCrown} from './sawane-plant-shapes.mjs?v=sawane1';
import {paintedBoughs,sawanePaintCandidate,sawanePaintBudget,fitBoughMesh} from './sawane-painted.mjs?v=rockPaint1';
const C=x=>new T.Color(x);
const store=()=>({p:[],c:[]});
function tri(b,a,c,d,col){b.p.push(...a,...c,...d);const co=col.isColor?col:C(col);for(let i=0;i<3;i++)b.c.push(co.r,co.g,co.b);}
function quad(b,a,c,d,e,col){tri(b,a,c,d,col);tri(b,a,d,e,col);}
const bark=[0x3e3930,0x5a4a39,0x776046,0x84694d,0x6a5641,0x4c4036];
const shape=(n,k)=>{const a=Math.sin(n*19.43+k*43.219)*36894.883;return a-Math.floor(a);};
const styles={
 cedar:{rise:.166,spread:.180,lobes:5,pal:[0x29473f,0x3e6550,0x57815e,0x729067,0x93a776]},
 pine:{rise:.080,spread:.249,lobes:7,pal:[0x30483d,0x496844,0x62804b,0x829855,0x9ca865]},
 maple:{rise:.115,spread:.222,lobes:9,pal:[0x3f5436,0x567943,0x77944f,0x9ba764,0xbaba76]},
 amber:{rise:.113,spread:.211,lobes:9,pal:[0x594739,0x856846,0xa5824f,0xc49b5d,0xd9b775]}
};
export const treeStyle=name=>styles[name];
function branch(b,points,sides=7){
 const origin=points.map(([x,y,z])=>new T.Vector3(x,y,z));
 const frame=origin.map((p,j)=>{
  const axis=origin[Math.min(origin.length-1,j+1)].clone().sub(origin[Math.max(0,j-1)]).normalize();
  const reference=Math.abs(axis.y)>.86?new T.Vector3(1,0,0):new T.Vector3(0,1,0);
  const normal=reference.cross(axis).normalize(), binormal=axis.clone().cross(normal);
  return [p,normal,binormal];
 });
 const ring=(j,i)=>{const a=i/sides*Math.PI*2,r=points[j][3], [p,u,v]=frame[j];return p.clone().addScaledVector(u,Math.cos(a)*r).addScaledVector(v,Math.sin(a)*r*.83).toArray();};
 for(let j=1;j<points.length;j++)for(let i=0;i<sides;i++){
  const tint=bark[(i+3)%bark.length];
  quad(b,ring(j-1,i),ring(j-1,i+1),ring(j,i+1),ring(j,i),tint);
 }
}
function crown(b,x,y,z,rx,ry,rz,v,style,soft){
 const n=soft?style.lobes+3:style.lobes+6;
 const bands=[[-.65,.50],[-.22,.97],[.26,1],[.68,.68],[1,.19]];
 const ySkew=shape(v,1.18)*.8-.4;
 const tilt=(shape(v,2)-.5)*2;
 function p(j,i){
  const a=i%n/n*Math.PI*2,l=shape(i%n+v,19),m=shape(i%n+v,j+7);
  const scallop=.79+.21*Math.sin(a*(style.lobes<6?3:4)+v)+.25*l+.11*m;
  const r=bands[j][1]*scallop, u=r*Math.cos(a),w=r*Math.sin(a);
  return [x+rx*(u*Math.cos(tilt)-w*Math.sin(tilt))+ry*bands[j][0]*ySkew,y+ry*(bands[j][0]+.21*Math.sin(a*3+v)+.22*(l-.5)),z+rz*(u*Math.sin(tilt)+w*Math.cos(tilt))];
 }
 for(let j=0;j<bands.length-1;j++)for(let i=0;i<n;i++){
  const col=style.pal[Math.min(4,j+(shape(i+v,j+v)>.72?1:0))];
  quad(b,p(j,i+1),p(j,i),p(j+1,i),p(j+1,i+1),col);
 }
 for(let i=0;i<n;i++){
  tri(b,p(4,i+1),p(4,i),[x+ry*ySkew,y+ry*1.035,z],style.pal[4]);
  tri(b,p(0,i),p(0,i+1),[x,y-ry*.77,z],style.pal[0]);
 }
}
const treeCatalog=[
 ['cedar','cedar',5],['cedar-lean','cedar',17],['pine','pine',2],['pine-low','pine',19],
 ['maple','maple',7],['amber','amber',6]
];
function treeModel(type,i,soft,far,rich=false,sawane=false,painted=false){
 const timber=store(),leaves=store(),x=0,y=0,z=0,h=1,
  dec=type==='maple'||type==='amber', S=treeStyle(type);
 const lean=(shape(i,13)-.5)*h*(type==='pine'?.49:.27), cross=(shape(i,92)-.5)*h*.23;
  const thick=h*(painted?(dec?.038:type==='pine'?.043:.044):dec?.040:type==='pine'?.044:.027);
  const trunk=u=>[x+lean*u*u+Math.sin(u*5)*lean*.24,y+h*u,z+cross*u*u];
  branch(timber,[[x,y-.048,z,thick*1.70],...[[.08,.98],[.30,.77],[.54,.62],[.76,.39],[painted&&dec?.86:1,.052]].map(([u,r])=>[...trunk(u),thick*r])],far?5:8);
  if(!far){
   for(let j=0;j<4;j++){
    const a=i*.84+j*1.73, r=thick*(1.9+shape(i,j)*2.7), xx=x+Math.cos(a)*r,zz=z+Math.sin(a)*r;
    branch(timber,[[x,y+thick*.73,z,thick*.57],[x+Math.cos(a)*r*.61,y+.006,z+Math.sin(a)*r*.61,thick*.28],[xx,-.045,zz,.004]],5);
   }
  }
  if(painted){
   const cards=paintedBoughs({type,seed:i,stem:trunk,wood:timber,thick,branch});
   const outline={p:cards.flatMap(c=>c.vertices.flatMap(v=>v.toArray()))};
   return {parts:{trunk:timber},outline,cards};
  }
  if(sawane){
   sawaneCrown({type,leaves,timber,trunk,seed:i,thick,style:S,far,branch});
   return {parts:{trunk:timber,leaves}};
  }
  const details=[];
 const n=far?(type==='cedar'?4:3):dec?6:type==='pine'?5:7;
  if(type==='cedar'){
   const [xx,yy,zz]=trunk(.76);
   crown(leaves,xx,yy,zz,h*.147,h*.29,h*.13,i*2.91,S,true);
  }
  for(let j=0;j<n;j++){
   const a=i*.72+j*2.399, frac=j/(n-1),u=(type==='cedar'?.38:.49)+frac*(type==='cedar'?.58:.44);
   const p=trunk(u), reach=h*S.spread*(.93-.59*frac)*(.70+.46*shape(i,j+1)), c=Math.cos(a),s=Math.sin(a);
   const end=[p[0]+c*reach,p[1]+h*(dec?.103:.075),p[2]+s*reach],
    k=[p[0]+c*reach*.55,p[1]+h*(type==='pine'?-.012:.034),p[2]+s*reach*.55];
   if(!far)branch(timber,[[...trunk(u-.077),thick*(.45-.18*frac)],[...k,thick*(.27-.12*frac)],[...end,.002]],5);
   const rx=h*S.spread*(1-.61*frac)*(.60+.34*shape(i,j+4)), ry=h*S.rise*(1-.41*frac)*(.71+.26*shape(j,i+6));
   crown(leaves,end[0],end[1],end[2],rx,ry*(type==='cedar'?.78:1),rx*(type==='cedar'?.82:.67),i*1.99+j,S,soft||far);
   if(rich&&!far){
    // Intersecting smaller crowns break the flat shelf silhouette without
    // expanding the tree into paths or eaves. Original trunk/roots stay put.
    for(let m=0;m<(soft?1:2);m++){
     const sign=(j+m)%2?1:-1;
     details.push([end[0]+c*rx*.23-sign*s*rx*.44,end[1]+ry*(m?.23:-.17),
      end[2]+s*rx*.23+sign*c*rx*.44,rx*(m?.54:.67),ry*.63,rx*.51,19.7+i+j*1.49+m,S,true]);
    }
   }
   if(!far&&type!=='cedar'&&j<n-1){
    const side=j%2===0?1:-1, xx=end[0]+c*rx*.44-side*s*rx*.58, zz=end[2]+s*rx*.44+side*c*rx*.58;
    const yy=end[1]+h*(.019+shape(i,j)*.039);
    branch(timber,[[...k,thick*.20],[xx,yy-ry*.39,zz,.002]],5);
    crown(leaves,xx,yy,zz,rx*.48,ry*.63,rx*.48,i*3.19+j*2.31,S,soft);
   }
  }
 if(details.length){
  const bounds=Array.from({length:3},()=>[Infinity,-Infinity]);
  leaves.p.forEach((v,i)=>{const b=bounds[i%3];b[0]=Math.min(b[0],v);b[1]=Math.max(b[1],v);});
  const was=leaves.p.length;
  for(const detail of details)crown(leaves,...detail);
  for(let i=was;i<leaves.p.length;i++){const b=bounds[i%3];leaves.p[i]=Math.max(b[0],Math.min(b[1],leaves.p[i]));}
 }
 return {parts:{trunk:timber,leaves}};
}
const trees=new Map();
export function inkTreeLibrary(soft,rich=false,sawane=false){
 const key=soft+':'+rich+':'+sawane;
 if(!trees.has(key)){
  const library={};
  for(const [name,type,seed] of treeCatalog)library[name]=treeModel(type,seed,soft,false,rich,sawane);
  for(const [name,type,seed] of treeCatalog.filter(([name])=>!name.includes('-')))library[name+'-far']=treeModel(type,seed,true,true,false,sawane);
  trees.set(key,library);
 }
 return trees.get(key);
}
// The once-intersecting maple was rooted at [4.15,-10.65], inside the west eave.
export const woodlandNearHouse=Object.freeze([1.05,-11.6,4.5,true]);
const corners=new WeakMap();
export function treeInkBounds(p,soft){
 return treeModelBounds(inkTreeLibrary(soft)[p.kind],p);
}
function crownSamples(model){
 if(model.cards)return model.cards.flatMap(c=>[...c.vertices.map(v=>v.toArray()),c.vertices[0].clone().lerp(c.vertices[2],.5).toArray()]);
 const p=model.parts.leaves.p;const result=[];
 for(let i=0;i<p.length;i+=18)result.push(p.slice(i,i+3),p.slice(i+3,i+6),p.slice(i+6,i+9));
 return result;
}
function treeModelBounds(tree,p){
 const matrix=pose(p),out=new T.Box3(),v=new T.Vector3();
 for(const part of [...Object.values(tree.parts),...(tree.outline?[tree.outline]:[])]){
  if(tree.outline){ // Rotated cutouts need bounds of actual vertices, not empty AABB corners.
   for(let i=0;i<part.p.length;i+=3)out.expandByPoint(v.fromArray(part.p,i).applyMatrix4(matrix));
   continue;
  }
  if(!corners.has(part)){
   const b=new T.Box3();
   for(let i=0;i<part.p.length;i+=3)b.expandByPoint(v.fromArray(part.p,i));
   corners.set(part,b);
  }
  out.union(corners.get(part).clone().applyMatrix4(matrix));
 }
 return out;
}
export function inkWoodlandPlacements(spec,soft,clearance=[]){
 const placements=spec.map(([x,z,h,dec,far],i)=>{
  const p=shape(i,19), q=shape(i,81), lean=shape(i,47);
  let kind=dec?(i===1||i===6?'amber':'maple'):i%3===2?'pine':'cedar';
  if(far)kind+='-far';
  else if(kind==='cedar'&&p>.55)kind='cedar-lean';
  else if(kind==='pine'&&p>.52)kind='pine-low';
  return {kind,x,z,y:(far?fringe(x,z):seatedTerrain(x,z).y)-.044,angle:(q-.5)*2.35,sx:h*(.90+.22*p),sy:h*(kind==='pine-low'?.87:1),sz:h*(.87+.29*lean),tone:.86+.19*q};
 });
 return placements.filter(p=>{
  const nearby=clearance.filter(b=>p.x>b.min.x-6&&p.x<b.max.x+6&&p.z>b.min.z-6&&p.z<b.max.z+6);
  if(!nearby.length)return true;
  const bounds=treeInkBounds(p,soft);
  return nearby.every(b=>!b.clone().expandByScalar(.31).intersectsBox(bounds));
 });
}
export function buildInkWoodland(spec,soft,clearance=[],rich=false,cards=null,sawane=false,paintedTexture=null,composedTexture=null,cedarTexture=null,harmony=false,occupied=null,styleTexture=null,farm=false){
 const placements=inkWoodlandPlacements(spec,soft,clearance);
 let result;
 const visualPlacements=new Map(), suppressed=new Set();
 const siteAudit={checked:0,moved:0,reduced:0,removed:0};
 if(paintedTexture&&!soft){
  const library={...inkTreeLibrary(soft,rich)},batch=[],profiles=[],cedars=[],midProfiles=[],midCedars=[];
  const limit=harmony?18:sawanePaintBudget.trees;
  const chosen=new Set(placements.filter(sawanePaintCandidate).sort((a,b)=>{
   const score=p=>Math.min(Math.hypot(p.x-1.05,p.z+11.6),Math.hypot(p.x-16.9,p.z+6.6));
   return score(a)-score(b);
  }).slice(0,limit));
  const commissioned=[];
  function groundPlacement(p,model){
   if(!harmony||p.kind.endsWith('-far'))return p;
   siteAudit.checked++;
   const base={...p,sy:hierarchyHeight(p)};
   const q=fitSceneryRoot(base,crownSamples(model),{
    ground:sawaneGround,accept:tryAt=>{
     if(!isDryWoodlandSite(tryAt)||occupied?.(tryAt.x,tryAt.z,Math.min(.39,tryAt.sx*.043)))return false;
     if(commissioned.some(other=>Math.hypot(other.x-tryAt.x,other.z-tryAt.z)<.66))return false;
     const box=treeModelBounds(model,{...tryAt,y:sawaneGround(tryAt.x,tryAt.z)-.044});
     return !clearance.some(b=>b.clone().expandByScalar(.31).intersectsBox(box));
    }
   });
   if(!q){suppressed.add(p);siteAudit.removed++;return null;}
   commissioned.push(q);visualPlacements.set(p,q);
   if(Math.hypot(q.x-p.x,q.z-p.z)>.03)siteAudit.moved++;
   if(q.sx<p.sx-.01)siteAudit.reduced++;
   return q;
  }
  const dressed=placements.flatMap(p=>{
   const profile=composedTexture&&composedTreeProfile(p,Boolean(cedarTexture));
   if(profile){
    const amberMoved=farm&&!profile.standalone&&profile.tile===0;
    const foot=amberMoved?{...gardenTreePosition,y:sawaneGround(gardenTreePosition.x,gardenTreePosition.z)-.025}:null;
    const root=profile.standalone?{...p,...uprightCedarFoot()}:foot?{...p,...foot}:p;
    const tree=crownSurface(root,profile);
    if(safeCrown(tree,clearance)){
     (profile.standalone?cedars:profiles).push(tree);
     if(root!==p)visualPlacements.set(p,root);
     commissioned.push(root);
     return [];
    }
   }
   if(styleTexture&&composedTexture&&cedarTexture){
    const far=p.kind.endsWith('-far');
    const mid=middleTreeProfile({...p,sy:harmony?hierarchyHeight(p):p.sy}),surface=new T.Box3();
    let root=p;
    if(!far){
     siteAudit.checked++;
     const keep=(q)=>{
      if(!isDryWoodlandSite(q)||occupied?.(q.x,q.z,Math.min(.39,p.sx*.043)))return false;
      if(commissioned.some(other=>Math.hypot(other.x-q.x,other.z-q.z)<.69))return false;
      // Whole crown footprint, including the side leaning toward a roof.
      const y=sawaneGround(q.x,q.z),w=mid.w;
      surface.min.set(q.x-w*mid.pivot,y-.10,q.z-.52);
      surface.max.set(q.x+w*(1-mid.pivot),y+mid.h+.13,q.z+.52);
      return !clearance.some(b=>b.clone().expandByScalar(.31).intersectsBox(surface));
     };
     const fit=()=>fitSceneryRoot({...p,sx:1,sz:1,sy:1,angle:0},middleBoughSamples(mid),{
      ground:sawaneGround,accept:keep,margin:.07
     });
     let seated=fit();
     if(!seated){
      mid.w*=.68;mid.lift=Math.max(mid.lift,.21);
      seated=fit();
     }
     if(!seated){suppressed.add(p);siteAudit.removed++;return [];}
     root={...p,x:seated.x,z:seated.z,y:seated.y,sx:p.sx*seated.sx,sz:p.sz*seated.sz};
     if(Math.hypot(root.x-p.x,root.z-p.z)>.03)siteAudit.moved++;
     if(root.sx<p.sx-.01)siteAudit.reduced++;
     mid.w*=seated.sx;
     commissioned.push(root);visualPlacements.set(p,root);
    }
    if(far)root={...p,y:p.y-.08*mid.h};
    (mid.alphaGroup==='cedar'?midCedars:midProfiles).push(crownSurface(root,mid));
    return [];
   }
   if(!chosen.has(p)){const fitted=groundPlacement(p,library[p.kind]);return fitted??[];}
   const kind=p.kind+'-painted',spec=treeCatalog.find(([name])=>name===p.kind);
   const model=library[kind]??=treeModel(spec[1],spec[2],false,false,false,false,true);
   const fitted=groundPlacement(p,model);if(!fitted)return [];
   const shaped={...fitted,sy:fitted.sy*(harmony?1:spec[1]==='amber'?.89:spec[1]==='cedar'?.92:1)};
   const bounds=treeModelBounds(model,shaped);
   if(clearance.some(b=>b.clone().expandByScalar(.31).intersectsBox(bounds)))return p;
   batch.push([shaped,model.cards]);
   return {...shaped,kind};
  });
  result=placeLibrary(library,dressed,soft,'ink-woodland');
  const leaves=fitBoughMesh(batch,paintedTexture);
  if(leaves)result.add(leaves);
  const composed=displayComposedTrees(profiles,composedTexture);if(composed){regionalClearance(composed,profiles);result.add(composed);}
  const cedar=displayComposedTrees(cedars,cedarTexture,'sawane-upright-cedar');if(cedar){regionalClearance(cedar,cedars);result.add(cedar);}
  result.userData.shapedTrees=profiles.length+cedars.length;
  const middle=displayComposedTrees(midProfiles,styleTexture,'sawane-profile-middle');
  const middleCedar=displayComposedTrees(midCedars,cedarTexture,'sawane-profile-cedars');
  if(middle){regionalClearance(middle,midProfiles);result.add(middle);}
  if(middleCedar){regionalClearance(middleCedar,midCedars);result.add(middleCedar);}
  if(styleTexture)result.userData.styledBackgroundTrees=midProfiles.length+midCedars.length;
  if(harmony)result.userData.siteAudit=siteAudit;
  result.userData.sawanePaintedTrees=batch.length;
 }else if(sawane){
  const models=inkTreeLibrary(soft,false,true),previous=inkTreeLibrary(soft);
  const library={...models};
  const dressed=placements.map(p=>{
   if(!clearance.some(b=>p.x>b.min.x-6&&p.x<b.max.x+6&&p.z>b.min.z-6&&p.z<b.max.z+6))return p;
   const bounds=treeModelBounds(models[p.kind],p);
   if(!clearance.some(b=>b.clone().expandByScalar(.31).intersectsBox(bounds)))return p;
   const kind='eave-clear-'+p.kind;library[kind]=previous[p.kind];return {...p,kind};
  });
  result=placeLibrary(library,dressed,soft,'ink-woodland');
  result.userData.sawaneWoodland=true;
 }else result=makeForestCards(placements,cards,'ink-woodland')??placeLibrary(inkTreeLibrary(soft,rich),placements,soft,'ink-woodland');
 const seated=visualPlacements.size||suppressed.size?placements.filter(p=>!suppressed.has(p)).map(p=>visualPlacements.get(p)??p):placements;
 result.userData.natureCanopies=seated;
 result.userData.trunks=seated.filter(p=>!p.kind.endsWith('-far')).map(p=>({
  x:p.x,z:p.z,rx:p.sx*.047,rz:p.sz*.043,angle:p.angle,
 }));
 return result;
}
export function inkArchitecture(g){
 g.traverse(m=>{
  if(!m.isMesh)return;
  const pos=m.geometry.attributes.position,col=m.geometry.attributes.color,n=m.name;
  m.userData.inkForm=1;
  const count=pos.count;let center=0;
  for(let i=0;i<count;i++)center+=pos.getX(i);
  center/=count;
  for(let i=0;i<count;i++){
   const R=col.getX(i),G=col.getY(i),B=col.getZ(i),x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
   if(n.includes('thatch')){
     const curve=.10*Math.min(1,Math.abs(x-center)/3.77)**2;
     pos.setY(i,y+curve+.013*Math.sin(z*9.1+x*4.9));
     col.setXYZ(i,R*1.01,G*.91,B*.72);
   }else if(n.includes('shrine-roof')){
     pos.setY(i,y+.08*Math.min(1,Math.abs(x-center)/1.26)**2);
     col.setXYZ(i,R*.74,G*.81,B*.78);
   }else if(n.includes('carpentry')&&R>.095){
     col.setXYZ(i,Math.min(1,R*1.45),G*.69,B*.67);
   }else{
     const grey=R*.4+G*.4+B*.2;
     col.setXYZ(i,R*.92+grey*.07,G*.96,B*.92+grey*.06);
   }
  }
  pos.needsUpdate=true;col.needsUpdate=true;m.geometry.computeVertexNormals();m.geometry.computeBoundingSphere();
 });
 return g;
}
