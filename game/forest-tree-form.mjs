// Local forest trees. A single deterministic branching plan drives both budgets.
// Sprays occupy actual 3-D space; no full-tree billboard for playable woodland.
import * as T from './assets/three.mjs';
import {regionalClearance} from './sawane-regional-tree.mjs?v=cameraClear1';
const TAU=2*Math.PI,V=(x,y,z)=>new T.Vector3(x,y,z),C=n=>new T.Color(n);
const noise=(a,b)=>{const n=Math.sin(a*93.13+b*47.31+7.17)*43758.5453;return n-Math.floor(n);};
const add=(p,a,r,y=0)=>p.clone().add(V(Math.cos(a)*r,y,Math.sin(a)*r));
class Batch {
 constructor(){this.p=[];this.c=[];this.uv=[];this.anchors=[];}
 vert(p,c,u,v){this.p.push(p.x,p.y,p.z);this.c.push(c.r,c.g,c.b);this.uv.push(u,v);}
 quad(a,b,c,d,t,uv=[0,0,1,1]){const [u,v,U,W]=uv;this.vert(a,t,u,v);this.vert(b,t,U,v);this.vert(c,t,U,W);this.vert(a,t,u,v);this.vert(c,t,U,W);this.vert(d,t,u,W);}
 record(from,t){if(this.p.length>from)this.anchors.push({p:{length:this.p.length-from},anchor:[t.x,t.y,t.z,t.sy]});}
 mesh(mat,name){if(!this.p.length)return null;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2));g.computeVertexNormals();g.computeBoundingSphere();const m=new T.Mesh(g,mat);m.name=name;m.userData.solidTrees=true;return m;}
}
function limb(batch,points,radii,sides,tint){
 const rings=points.map((p,i)=>{const axis=points[Math.min(i+1,points.length-1)].clone().sub(points[Math.max(i-1,0)]).normalize();const u=(Math.abs(axis.y)>.86?V(1,0,0):V(0,1,0)).cross(axis).normalize(),w=axis.clone().cross(u);return Array.from({length:sides},(_,j)=>p.clone().addScaledVector(u,Math.cos(j*TAU/sides)*radii[i]).addScaledVector(w,Math.sin(j*TAU/sides)*radii[i]*(.89+.12*Math.sin(j*3.44))));});
 let len=0;for(let i=1;i<rings.length;i++){const next=len+points[i].distanceTo(points[i-1])*.52;for(let j=0;j<sides;j++){const k=(j+1)%sides;batch.quad(rings[i-1][j],rings[i-1][k],rings[i][k],rings[i][j],tint.clone().multiplyScalar(.83+.15*Math.sin(j*TAU/sides+1.9)+.08*Math.cos(j*3.1)),[j/sides,len,(j+1)/sides,next]);}len=next;}
}
function spray(batch,center,angle,width,height,tilt,tint,uv){
 // Up from bottom root, with a fixed 3-D roll. No camera-facing impostors.
 const side=V(Math.cos(angle),.07*Math.sin(angle*3),Math.sin(angle)).normalize();
 const up=V(-Math.sin(angle)*Math.sin(tilt),Math.cos(tilt),Math.cos(angle)*Math.sin(tilt));
 const a=center.clone().addScaledVector(side,-width/2).addScaledVector(up,-height/2),b=center.clone().addScaledVector(side,width/2).addScaledVector(up,-height/2),c=b.clone().addScaledVector(up,height),d=a.clone().addScaledVector(up,height);
 batch.quad(a,b,c,d,tint,uv);
}
export function treeForm(t,ground,wood,needles,broad,low=false){
 const h=t.sy,angle=t.angle??0,k=angle*17+noise(t.x,t.z)*12,cedar=t.kind.startsWith('cedar'),pine=t.kind.startsWith('pine'),young=t.young||h<2,planted=t.planted;
 const root=V(t.x,t.y,t.z),r=t.r*(young?.69:1),tint=C(cedar?0xc5b59d:pine?0xd9bfa4:0xd0c4b1);
 const lean=cedar?(planted?.013:.035):pine?.17:.048;
 const stem=u=>add(add(root,angle,lean*h*Math.sin(u*2.42)-lean*h*.15*u,h*u),angle+Math.PI*.5,lean*h*.31*Math.sin(u*4.5)*u);
 const us=[-.008,.08,.28,.48,.66,.82,.95,1];
 limb(wood,us.map(stem),[r*1.38,r*.90,r*.76,r*.57,r*.42,r*.25,r*.11,r*.012],low?6:9,tint);
 for(let j=0;j<(low?3:5);j++){const a=angle+j*TAU/(low?3:5)+.25*noise(k,j),dist=r*(1.75+1.0*noise(k+1,j)),p=add(root,a,dist),mid=add(root,a,dist*.46);p.y=(ground?.(p.x,p.z)??root.y)-.035;mid.y=(ground?.(mid.x,mid.z)??root.y)+r*.085;limb(wood,[root.clone().add(V(0,r*.49,0)),mid,p],[r*.40,r*.20,.008],5,tint);}
 if(cedar){
  const base=young?.18:planted?Math.min(.53,.24+.037*h+.06*noise(k,11)):.18+.09*noise(k,11),levels=young?7:11;
  const maxR=h*(planted?.174:.235)*(1+.20*(noise(k,5)-.5)),leafTone=C(planted?0xa6b092:0xb6c49f);
  for(let j=0;j<levels;j++){
   const f=j/(levels-1),u=base+(1-base)*(.03+.923*f),rr=maxR*(1-.87*f)*(.91+.19*noise(k,j+42)),a=angle+j*2.39996;
   // Stagger individual, ascending lateral branches; no horizontal discs.
   const count=3;for(let i=0;i<count;i++){
    const az=a+i*TAU/count+(.31*noise(k+j,i)-.155),rad=rr*(.80+.26*noise(k+j,i+10)),s0=stem(u+(.019*(noise(k+i,j)-.5))),tip=add(s0,az,rad,-rad*(.17+.08*noise(k,j+i)));
    if(!low&&j<levels-2)limb(wood,[s0,add(s0,az,rad*.49,rad*.035),tip],[r*.25*(1-f),r*.125*(1-f),.004],5,tint);
    // Longitudinal and transverse fans with varied elevation, drooping tips.
    const m=add(s0,az,rad*.61,rad*.10),w=rad*1.66+h*.023,hh=rad*.98+h*.032;
    spray(needles,m,az,w,hh,.33+noise(k+i,j)*.40,leafTone.clone().multiplyScalar(.83+.20*noise(k+j,i+13)));
    if(!low||j>levels-3)spray(needles,add(m,az,rad*.13,rad*.12),az+1.32,w*.72,hh*.96,-.3+.38*noise(k+j,i),leafTone.clone().multiplyScalar(.91+noise(k,i+j)*.13));
   }
  }
  for(let i=0;i<3;i++)spray(needles,stem(.962),angle+i*2.1,h*.071,h*.078,.1,leafTone);
 }else if(pine){
  const leafTone=C(0xb0c3a0),levels=7;
  for(let j=0;j<levels;j++){
   const f=j/(levels-1),u=.40+f*.50,a=angle+j*2.26,rr=h*.25*(1-.51*f)*(.81+.35*noise(k,j)),s0=stem(u),mid=add(s0,a-.24,rr*.46,h*.031),elbow=add(mid,a+.20,rr*.30,h*.030),tip=add(elbow,a+.35*Math.sin(j+k),rr*.37,h*(.032+.021*noise(k,j+22)));
   limb(wood,[s0,mid,elbow,tip],[r*(.46-.19*f),r*.28,r*.14,.008],low?5:7,tint);
   for(let l=0;l<4;l++){
    const az=a+(.67*l-1),rad=rr*(.25+.31*noise(k+l,j)),p=add(tip,az,rad,h*(.016+.029*noise(k+j,l)));
    if(!low)limb(wood,[mid,tip,p],[r*.16,r*.09,.004],5,tint);
    spray(needles,p,az+Math.PI/2,rr*1.54,rr*.67,.46+noise(k,l+j)*.50,leafTone.clone().multiplyScalar(.94+.12*noise(k+j,l)));
    if(!low)spray(needles,p.clone().add(V(0,rr*.19,0)),az,rr*1.32,rr*.75,.30,leafTone);
   }
  }
  for(let j=0;j<3;j++)spray(needles,stem(.945),angle+j*2.1,h*.24,h*.13,.25,leafTone);
 }else{
  const tone=C(0xcbd6af),uv=[.505,.005,.995,.495],groups=9;
  for(let j=0;j<groups;j++){
   const f=j/(groups-1),u=.30+.44*f,a=angle+j*2.39996,rr=h*(.22+.09*Math.sin(f*3.14))*(1-.60*f),s0=stem(u),mid=add(s0,a,rr*.55,h*.095),tip=add(s0,a,rr,h*(.17+.06*noise(k,j)));
   limb(wood,[s0,mid,tip],[r*(.53-.23*f),r*.29,.012],low?5:7,tint);
   for(let i=0;i<5;i++){
    const b=a+i*2.1,dist=rr*(.29+.14*noise(k+i,j)),p=add(tip,b,dist,rr*(.09+.25*noise(k+j,i+2))),w=h*(.30-.069*f)*(.89+.21*noise(k+i,j));
    if(!low)limb(wood,[mid,tip,p],[r*.15,r*.09,.006],5,tint);
    spray(broad,p,b,w,w*.83,.13+.33*noise(k+j,i),tone.clone().multiplyScalar(.87+.21*noise(k+i,j)),uv);
    if(!low)spray(broad,p,b+1.5,w*.84,w*.86,-.22,tone,uv);
   }
  }
  for(let i=0;i<4;i++){let p=add(stem(.89),angle+i*1.57,h*.065);spray(broad,p,angle+i*1.57,h*.27,h*.19,.2,tone,uv);}
 }
}
export function mountNaturalTreeForm(group,trees,ground,{low=false,lightweight=()=>false}={}){
 const loader=typeof document!=='undefined'?new T.TextureLoader():null;
 const texture=(name)=>{const tex=loader?.load(new URL('./assets/'+name,import.meta.url).href);if(tex){tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=2;}return tex??null;};
 const bark=texture('sacred-cedar-bark.webp?v=compactVillage2'),needle=texture('sacred-cedar-sprig.webp?v=compactVillage2'),leaf=texture('sawane-boughs.webp?v=rockPaint1');if(bark)bark.wrapT=T.RepeatWrapping;
 const cells=new Map();for(const t of trees){const key=Math.floor(t.x/12)+','+Math.floor(t.z/12);if(!cells.has(key))cells.set(key,[]);cells.get(key).push(t);}
 for(const [key,list] of cells){const batches=[new Batch(),new Batch(),new Batch()];for(const t of list){const from=batches.map(b=>b.p.length);treeForm(t,ground,...batches,low||t.outer||lightweight(t));batches.forEach((b,i)=>b.record(from[i],t));}
  const names=['bark','needles','leaf'],maps=[bark,needle,leaf];for(let i=0;i<3;i++){const mat=new T.MeshBasicMaterial({map:maps[i],vertexColors:true,side:T.DoubleSide,alphaTest:i?.31:0}),mesh=batches[i].mesh(mat,group.name+'-'+names[i]+'-'+key);if(mesh){regionalClearance(mesh,batches[i].anchors,true);group.add(mesh);}}
 }
}
