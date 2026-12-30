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
export function treeForm(t,ground,wood,needles,broad,pinePads,low=false){
 const h=t.sy,angle=t.angle??0,k=angle*17+noise(t.x,t.z)*12,cedar=t.kind.startsWith('cedar'),pine=t.kind.startsWith('pine'),young=t.young||h<2,planted=t.planted;
 const root=V(t.x,t.y,t.z),r=t.r*(young?.69:1),tint=C(cedar?0xc5b59d:pine?0xedb49a:0xd0c4b1);
 const lean=cedar?.009:pine?.17:.048;
 const stem=u=>pine?add(add(root,angle,h*(.079*Math.sin(u*TAU-.44)+.034+.10*u)*Math.min(1,Math.max(0,u/.16)),h*u),angle+Math.PI*.5,h*.024*Math.sin(u*TAU)*u):add(add(root,angle,lean*h*Math.sin(u*2.42)-lean*h*.15*u,h*u),angle+Math.PI*.5,lean*h*.31*Math.sin(u*4.5)*u);
 const us=pine?[-.008,.045,.12,.20,.28,.36,.44,.52,.60,.68,.76,.84,.92,1]:[-.008,.08,.28,.48,.66,.82,.95,1];
 const radii=pine?us.map(u=>r*(u<.02?1.38:Math.max(.012,(1-u)*(.88+.18*(1-u))))):[r*1.38,r*.90,r*.76,r*.57,r*.42,r*.25,r*.11,r*.012];
 limb(wood,us.map(stem),radii,low?6:9,tint);
 for(let j=0;j<(low?3:5);j++){const a=angle+j*TAU/(low?3:5)+.25*noise(k,j),dist=r*(1.75+1.0*noise(k+1,j)),p=add(root,a,dist),mid=add(root,a,dist*.46);p.y=(ground?.(p.x,p.z)??root.y)-.035;mid.y=(ground?.(mid.x,mid.z)??root.y)+r*.085;limb(wood,[root.clone().add(V(0,r*.49,0)),mid,p],[r*.40,r*.20,.008],5,tint);}
 if(cedar){
  // The photo-approved Cryptomeria outline is a continuous mass of small
  // rounded awl-leaf tufts. Managed specimens have a long bare trunk and a
  // narrow high crown; naturally grown trees have a fuller lower crown.
  const base=young?.19:planted?Math.min(.57,.36+.025*h):.265+.025*noise(k,11),levels=young?7:planted?9:10;
  const maxR=h*(young?.155:planted?.107:.196)*(1+.07*(noise(k,5)-.5)),leafTone=C(planted?0xe0e8d1:0xe2e9ce);
  const count=4;
  for(let j=0;j<levels;j++){
   const f=1-Math.pow(1-j/(levels-1),1.35),u=base+(1-base)*(.018+.955*f),rr=maxR*(f<.14?.65+2.5*f:Math.pow((1-f)/.86,.75)*.94+.06),a=angle+j*1.79;
   for(let i=0;i<count;i++){
    const az=a+i*TAU/count+(.25*noise(k+j,i)-.125),rad=rr*(.80+.36*noise(k+j,i+10)),s0=stem(u+.049*(1-f)*(noise(k+i,j)-.5)),tip=add(s0,az,rad*.76,rad*.07);
    if(!low&&j<levels-2)limb(wood,[s0,add(s0,az,rad*.48,-rad*.015),tip],[r*.19*(1-f),r*.08*(1-f),.003],5,tint);
    const m=add(s0,az,rad*.59,rad*.065),w=rad*1.18+h*.020,hh=w*(planted?1.24:1.09);
    spray(needles,m,az+Math.PI/2,w,hh,.13+.30*(noise(k+i,j)-.5),leafTone.clone().multiplyScalar(.89+.15*noise(k+j,i+13)));
    if(!low||j>levels-3)spray(needles,m,az+.07,w*.97,hh*.98,-.23,leafTone.clone().multiplyScalar(.91+noise(k,i+j)*.11));
   }
   // Inner crown stops the whorl centers from showing through as isolated discs.
   const w=rr*.78+h*.016;for(let q=0;q<2;q++)spray(needles,stem(u),a+q*Math.PI/2,w,w*1.25,.22,leafTone.clone().multiplyScalar(.89));
  }
  for(let j=0;j<4;j++){const u=.916+j*.022,w=h*(.073-.013*j);for(let i=0;i<3;i++)spray(needles,stem(u),angle+j*.9+i*TAU/3,w,w*1.22,.16,leafTone);}
  if(planted&&!young&&!low)for(let j=1;j<6;j++){const u=base*(.22+j*.11),a=angle+j*2.4,s0=stem(u),tip=add(s0,a,r*(.58+.34*noise(k,j)),r*.26);limb(wood,[s0,tip],[r*.11,.003],4,tint);}
 }else if(pine){
  // Use the actual project's red pine canopy painting, not cedar needles.
  // The upper bough is sampled as a shallow, needle-rich umbrella. Several
  // such boughs form each curved horizontal branch at its true 3-D position.
  const leafTone=C(0xc5d8b0),uv=[0,0,1,1],levels=6;
  for(let j=0;j<levels;j++){
   const f=j/(levels-1),u=.34+f*.525,a=angle+j*2.36,rr=h*.25*(1-.48*f)*(.92+.17*noise(k,j)),s0=stem(u),mid=add(s0,a-.26,rr*.47,h*.029),elbow=add(mid,a+.21,rr*.30,h*.035),tip=add(elbow,a+.32*Math.sin(j+k),rr*.40,h*(.022+.016*noise(k,j+22)));
   limb(wood,[s0,mid,elbow,tip],[r*(.59-.23*f),r*.29,r*.17,.006],low?5:7,tint);
   for(let l=0;l<3;l++){
    const az=a+(l-1)*.82,rad=rr*(.26+.13*noise(k+l,j)),p=add(tip,az,rad,h*(.015+.018*noise(k+j,l)));
    if(!low)limb(wood,[elbow,tip,p],[r*.20,r*.09,.005],5,tint);
    const w=rr*(1.57+.11*noise(k,l+j)),hh=w*.41;
    spray(pinePads,p,az+Math.PI/2,w,hh,.21,leafTone.clone().multiplyScalar(.88+.12*noise(k+j,l)),uv);
    spray(pinePads,p.clone().add(V(0,rr*.085,0)),az,w*.97,hh,.57,leafTone,uv);
   }
   if(j>0){const p=add(elbow,a,rr*.12,h*.034),w=rr*1.52;for(let q=0;q<2;q++)spray(pinePads,p,a+q*Math.PI/2,w,w*.39,.32+q*.18,leafTone,uv);}
  }
  for(let j=0;j<3;j++){const p=add(stem(.941),angle+j*2.1,h*.052);spray(pinePads,p,angle+j*2.1,h*.33,h*.14,.25,leafTone,uv);}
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
// Sample the isolated top bough of the original game's red pine painting.
// Mask the intersecting lower limbs at the crop edge; preserve the irregular
// painted needles and a small attached supporting branch, never a hard tile.
function pinePadTexture(loader){
 if(!loader)return null;
 const canvas=document.createElement('canvas');canvas.width=320;canvas.height=128;
 const ctx=canvas.getContext('2d',{willReadFrequently:true}),out=new T.CanvasTexture(canvas);out.colorSpace=T.SRGBColorSpace;out.anisotropy=2;
 loader.load(new URL('./assets/red-pine.webp?v=forestDungeon1',import.meta.url).href,tex=>{
  ctx.clearRect(0,0,320,128);ctx.drawImage(tex.image,108,0,316,113,0,0,320,128);
  const pix=ctx.getImageData(0,0,320,128),d=pix.data;for(let y=0;y<128;y++)for(let x=0;x<320;x++){
   const u=x/319,mid=Math.exp(-(((u-.53)/.20)**2)),cut=85+mid*30+5*Math.sin(u*Math.PI),fade=Math.max(0,Math.min(1,(cut-y)/12));
   const edge=Math.max(0,Math.min(1,x/8,(319-x)/8));d[(y*320+x)*4+3]*=fade*edge;
  }ctx.putImageData(pix,0,0);out.needsUpdate=true;tex.dispose();
 });return out;
}
export function mountNaturalTreeForm(group,trees,ground,{low=false,lightweight=()=>false}={}){
 const loader=typeof document!=='undefined'?new T.TextureLoader():null;
 const texture=(name)=>{const tex=loader?.load(new URL('./assets/'+name,import.meta.url).href);if(tex){tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=2;}return tex??null;};
 const bark=texture('sacred-cedar-bark.webp?v=compactVillage2'),needle=texture('forest-sugi-tuft.webp?v=forestDungeon1'),leaf=texture('sawane-boughs.webp?v=rockPaint1'),pinePad=pinePadTexture(loader);if(bark)bark.wrapT=T.RepeatWrapping;
 const cells=new Map();for(const t of trees){const key=Math.floor(t.x/12)+','+Math.floor(t.z/12);if(!cells.has(key))cells.set(key,[]);cells.get(key).push(t);}
 for(const [key,list] of cells){const batches=[new Batch(),new Batch(),new Batch(),new Batch()];for(const t of list){const from=batches.map(b=>b.p.length);treeForm(t,ground,...batches,low||t.outer||lightweight(t));batches.forEach((b,i)=>b.record(from[i],t));}
  const names=['bark','needles','leaf','pine-needles'],maps=[bark,needle,leaf,pinePad];for(let i=0;i<4;i++){const mat=new T.MeshBasicMaterial({map:maps[i],vertexColors:true,side:T.DoubleSide,alphaTest:i?.31:0}),mesh=batches[i].mesh(mat,group.name+'-'+names[i]+'-'+key);if(mesh){regionalClearance(mesh,batches[i].anchors,true);group.add(mesh);}}
 }
}
