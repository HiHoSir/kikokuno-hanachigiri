import * as T from './assets/three.mjs';
import {pose} from './ink-props.mjs?v=rockPaint1';

// Pieces of foliage, not crossed silhouettes of whole trees. The branch axis
// stays in world space; two softly pitched surfaces give each bough a top and side.
export const sawanePaintBudget=Object.freeze({trees:12,quadsPerTree:39,textureSide:512,herbSide:256,herbs:42,textureBytes:75000});
export async function loadSawaneFoliage(){
 const load=async name=>{
  const map=await new T.TextureLoader().loadAsync(new URL('./assets/'+name+'.webp?v=sawanePaint1',import.meta.url).href);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=2;
  return map;
 };
 const [trees,herbs]=await Promise.all([load('sawane-boughs'),load('sawane-bank-plants')]);
 return {trees,herbs};
}
const hash=(i,j)=>{const f=Math.sin(i*51.603+j*9.189)*21417.16;return f-Math.floor(f);};
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const trunkPoint=(stem,h)=>stem(clamp(h,0,1));
export function paintedBoughs({type,seed,stem,wood,thick,branch}){
 const cards=[];
 function bough(start,end,width,height,tile,tint,extra=false){
  const [x,y,z]=start,[a,b,c]=end;
  const dx=a-x,dz=c-z,d=new T.Vector3(dx,0,dz).normalize();
  const A=new T.Vector3(x,y,z),B=new T.Vector3(a,b,c);
  const N=new T.Vector3(-d.z,0,d.x);
  const along=(p,f)=>p.clone().addScaledVector(d,f*width);
  const leaf=(tilt,lo,hi,tone,bias)=>{
   const u=new T.Vector3(0,Math.cos(tilt),0).addScaledVector(N,Math.sin(tilt));
   const k=along(A,-.14).addScaledVector(N,bias),e=along(B,.13).addScaledVector(N,bias*.5);
   cards.push({vertices:[k.clone().addScaledVector(u,height*lo),e.clone().addScaledVector(u,height*lo),
    e.clone().addScaledVector(u,height*hi),k.clone().addScaledVector(u,height*hi)],tile,tint:tone});
  };
  leaf(.06,-.48,.58,tint,.001);
  if(extra)leaf(1.31,-.50,.50,tint*.87,-.003);
 }
 const reach=(o,angle,r,dy)=>[o[0]+Math.cos(angle)*r,o[1]+dy,o[2]+Math.sin(angle)*r];
 if(type==='cedar'||type==='pine'){
  const cedar=type==='cedar';
  const tiers=cedar?[[.29,.33],[.42,.292],[.55,.25],[.665,.208],[.778,.161],[.875,.104],[.963,.062]]:
   [[.48,.27],[.62,.255],[.755,.201],[.89,.143],[.96,.09]];
  for(let j=0;j<tiers.length;j++){
   const [h,scale]=tiers[j],count=j<4?3:2;
   for(let i=0;i<count;i++){
    const v=hash(seed+i,j+.22),angle=seed*.33+j*1.29+i*2*Math.PI/count+(v-.5)*.23;
    const base=trunkPoint(stem,h+(v-.5)*.055),r=scale*(.78+.30*v);
    const end=reach(base,angle,r,cedar?-.20*r:.07*r);
    const mid=reach(base,angle,r*.48,.035+r*.09);
    if(j<4)branch(wood,[[...trunkPoint(stem,h-.045),thick*(.51-j*.066)],[...mid,thick*.20],[...end,.0015]],5);
    bough(reach(base,angle,r*.12,r*.155),end,r,.124+r*.38,cedar?(j+i)%2:3,.68+v*.25,j<3);
   }
   if(cedar&&j<6){
    // Small adjacent sprays at the shoulder of the bough obscure a bare pole;
    // broad low layers can still show gaps and the outward-growing branch tips.
    const base=trunkPoint(stem,h+.026*hash(j,seed)),right=j%2===0?1:-1;
    const a=right===1?-.21:Math.PI+.21;
    bough(reach(base,a,-scale*.38,.05),reach(base,a,scale*.67,-.034),scale,.108+scale*.17,j%2,.76+.10*hash(seed,j));
   }
  }
  // A short leafy leader hides the handful of stem vertices above the top boughs.
  const start=trunkPoint(stem,.978);
  bough(reach(start,0,.051,.021),reach(start,Math.PI,.061,-.001),.105,.063,1,.86,true);
 }else{
  // Asymmetric forks carry crowns instead of placing round blobs on a pole.
  const forks=[[.29,.57,.26,.25],[.31,.72,.22,3.37],[.47,.88,.17,4.68],[.50,.79,.14,1.73],[.60,.98,.13,2.22]];
  for(let i=0;i<forks.length;i++){
   const [lo,hi,r,dir]=forks[i],angle=dir+seed*.26+(hash(seed,i)-.5)*.17;
   const base=stem(lo),up=stem(hi);
   const mid=reach(stem(lo+(hi-lo)*.61),angle,r*.51,.007),tip=reach(up,angle,r,0);
   branch(wood,[[...base,thick*(.69-i*.09)],[...mid,thick*.29],[...tip,.002]],6);
   for(const sign of [-1,1]){
    const tangent=angle+sign*.83+hash(i,seed)*.29;
    const leaf=reach(tip,tangent,(.129-i*.012)*(sign===-1?1:.85),.019+hash(i+sign,seed)*.047);
    if(sign===1&&i<3)branch(wood,[[...mid,thick*.19],[...reach(tip,tangent,.069,-.018),.0027]],5);
    const foot=reach(tip,tangent,-.097,.022);
    bough(foot,leaf,.27-i*.016,.171+(i===2?.026:0),type==='amber'?2:3,.74+hash(i*3,sign*seed)*.24,true);
   }
   const yaw=i%2?-.30:Math.PI+.21;
   bough(reach(tip,yaw,-.16,.052),reach(tip,yaw,.13,.041),.27,.133,type==='amber'?2:3,.82+hash(i,seed)*.15);
  }
 }
 return cards.slice(0,sawanePaintBudget.quadsPerTree);
}
export function sawanePaintCandidate(p){
 return !p.kind.endsWith('-far')&&p.x>-10&&p.x<22&&p.z>-22&&p.z<1.2;
}
function fitCutoutMesh(items,map,size,name){
 if(!items.length)return null;
 const pos=[],uv=[],rgb=[];
 for(const [p,cards] of items){
  const transform=pose(p);
  for(const {vertices,tile,tint} of cards){
   const inset=2/size;
   const u=tile%2*.5,v=(1-Math.floor(tile/2))*.5;
   const U=[[u+inset,v+inset],[u+.5-inset,v+inset],[u+.5-inset,v+.5-inset],[u+inset,v+.5-inset]];
   for(const i of [0,1,2,0,2,3]){
    pos.push(...vertices[i].clone().applyMatrix4(transform).toArray()); uv.push(...U[i]);
    const shade=tint*(p.tone??1);
    rgb.push(shade,shade,shade);
   }
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
 g.computeBoundingSphere();
 const m=new T.Mesh(g,new T.MeshBasicMaterial({map,vertexColors:true,alphaTest:.48,side:T.DoubleSide}));
 m.name=name;m.userData.inkForm=1;
 return m;
}

export const fitBoughMesh=(items,map)=>fitCutoutMesh(items,map,sawanePaintBudget.textureSide,'sawane-painted-boughs');
const bankKinds={fern:[0,1.54],susuki:[1,1.05],sorrel:[2,.85],shrub:[3,1.48]};
export function fitBankPlants(plants,map,limit=sawanePaintBudget.herbs){
 const cards=plants.slice(0,limit).flatMap(({kind,x,y,z,h,seed})=>{
  const [tile,ratio]=bankKinds[kind],v=hash(x,seed);
  const create=(angle,scale,off,back)=>{
   const r=h*ratio*.5*scale,top=h*scale,rr=Math.cos(angle)*r,zz=Math.sin(angle)*r;
   return {tile,tint:(.65+v*.23)*(back?.89:1),vertices:[
    new T.Vector3(x-rr+off,y,z-zz),new T.Vector3(x+rr+off,y,z+zz),
    new T.Vector3(x+rr+off,y+top,z+zz-.16*top),new T.Vector3(x-rr+off,y+top,z-zz-.16*top)
   ]};
  };
  const angle=(v-.5)*.77+.11;
  const primary=create(angle,1,0,false);
  return kind==='fern'||kind==='shrub'?[primary,create(angle+.96,.81,h*.12,true)]:[primary];
 });
 if(!cards.length)return null;
 return fitCutoutMesh([[{x:0,y:0,z:0},cards]],map,sawanePaintBudget.herbSide,'sawane-painted-banks');
}
