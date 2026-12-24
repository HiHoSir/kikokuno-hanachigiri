import * as T from './assets/three.mjs';
import {celActor} from './character-cel.mjs?v=contactGrade1';

const PI=Math.PI, TAU=PI*2;
const V=(x,y,z)=>new T.Vector3(x,y,z);
const col=n=>new T.Color(n);
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(n,b));
const ease=(a,b,x)=>{const q=clamp((x-a)/(b-a));return q*q*(3-2*q)};
const mix=(a,b,q)=>a+(b-a)*q;
const rng=(a,b)=>((Math.sin(a*127.1+b*311.7+31.7)*43758.5453)%1+1)%1;
const colorMix=(a,b,q)=>col(a).lerp(col(b),clamp(q));
const PALETTE={spine:0x314b46,green:0x58746a,scale:0x6f8876,edge:0x3e6259,cream:0xd5c09b,ivory:0xe5d3ac,fin:0xa4ae86,finShade:0x879681,brow:0xcabb95,eye:0xcf933e,ink:0x263e37};

// Geometry builders use shared, explicitly oriented surface normals; scale paint
// is sculpted into the body surface instead of billboards, decals or extra meshes.
class Batch {
 constructor(){this.p=[];this.c=[];this.n=[];this.i=[];}
 add(p,n,c){const k=this.p.length/3;this.p.push(p.x,p.y,p.z);this.n.push(n.x,n.y,n.z);this.c.push(c.r,c.g,c.b);return k}
 tri(a,b,c){const p=this.p,n=this.n,ax=p[b*3]-p[a*3],ay=p[b*3+1]-p[a*3+1],az=p[b*3+2]-p[a*3+2],bx=p[c*3]-p[a*3],by=p[c*3+1]-p[a*3+1],bz=p[c*3+2]-p[a*3+2],nx=n[a*3]+n[b*3]+n[c*3],ny=n[a*3+1]+n[b*3+1]+n[c*3+1],nz=n[a*3+2]+n[b*3+2]+n[c*3+2];
 if((ay*bz-az*by)*nx+(az*bx-ax*bz)*ny+(ax*by-ay*bx)*nz<0)this.i.push(a,c,b);else this.i.push(a,b,c)}
 quad(a,b,c,d){this.tri(a,b,c);this.tri(a,c,d)}
 // Unindexed surfaces from control points; normals generated per face.
 face(a,b,c,ca,cb=ca,cc=ca){const n=b.clone().sub(a).cross(c.clone().sub(a)).normalize();this.tri(this.add(a,n,ca),this.add(b,n,cb),this.add(c,n,cc));}
 geometry(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setIndex(this.i);g.computeBoundingSphere();g.computeBoundingBox();return g}
}
function curve(points){return new T.CatmullRomCurve3(points.map(p=>Array.isArray(p)?V(...p):p),false,'centripetal',.5)}
function radiusAt(r,t){const n=(r.length-1)*clamp(t),i=Math.floor(n);return mix(r[i],r[Math.min(i+1,r.length-1)],n-i)}
function frame(c,t,preferred=V(0,1,0)){
 const pivot=c.getPoint(clamp(t)),dir=c.getTangent(clamp(t)).normalize();
 let axis=preferred.clone().addScaledVector(dir,-preferred.dot(dir));if(axis.lengthSq()<.02)axis=V(1,0,0).addScaledVector(dir,-dir.x);
 axis.normalize();const other=dir.clone().cross(axis).normalize();
 return {pivot,dir,axis,other}
}
function tube(batch,points,radii,colors,{sides=12,steps=32,ratio=1,preferred=V(0,1,0),tone=null}={}){
 const c=curve(points),rows=[];
 for(let i=0;i<=steps;i++){
  const t=i/steps,f=frame(c,t,preferred),r=radiusAt(radii,t),row=[];
  for(let j=0;j<=sides;j++){
   const a=j/sides*TAU,n=f.axis.clone().multiplyScalar(Math.cos(a)).addScaledVector(f.other,Math.sin(a)*ratio).normalize(),
     p=f.pivot.clone().addScaledVector(f.axis,r*Math.cos(a)).addScaledVector(f.other,r*Math.sin(a)*ratio);
   const shade=tone?tone(t,a):col(colors[0]).lerp(col(colors[1]??colors[0]),.2+.4*Math.sin(a+1)**2+.23*Math.sin(t*4)**2);
   row.push(batch.add(p,n,shade));
  }
  rows.push(row);if(i)for(let j=0;j<sides;j++)batch.quad(rows[i-1][j],rows[i-1][j+1],row[j+1],row[j]);
 }
 // Close root / tip; surface ring layout above may open at both ends.
 for(const [t,i,rev] of [[0,0,true],[1,steps,false]]){
  const f=frame(c,t,preferred),center=batch.add(f.pivot,f.dir.clone().multiplyScalar(rev?-1:1),col(colors[0]));
  for(let j=0;j<sides;j++)rev?batch.tri(center,rows[i][j],rows[i][j+1]):batch.tri(center,rows[i][j+1],rows[i][j]);
 }
}
const SPINE=[
 [-.89,2.27,-.04],[-.52,2.48,-.27],[-.02,2.55,-.39],[.38,2.32,-.43],[.52,1.88,-.33],[.20,1.48,-.03],
 [-.26,1.16,.12],[-.54,.76,.22],[-.82,.43,.23],[-1.34,.39,.30],[-1.62,.37,.62],[-1.37,.36,.93],
 [-.77,.36,1.02],[-.12,.36,.94],[.49,.35,.61],[.77,.35,.12],[.61,.37,-.38],[.13,.40,-.64],
 [-.26,.58,-.53],[.16,.78,-.28],[.76,1.02,-.14],[1.24,1.29,-.22],[1.72,1.24,-.26],
 [2.00,.93,-.17],[1.90,.58,.02],[1.56,.30,.21],[1.48,.16,.51],[1.82,.15,.68],[2.20,.21,.68],[2.43,.41,.67]
];
const RAD=[.217,.261,.285,.295,.31,.344,.374,.414,.43,.43,.395,.376,.355,.34,.325,.311,.29,.282,.26,.275,.265,.235,.214,.182,.15,.123,.088,.065,.039,.011];
const spine=curve(SPINE);
// Arc-length lookup maps curved body rings and scales onto the real length.
spine.arcLengthDivisions=900;spine.updateArcLengths();
const arc=spine.getLength();
const N_FRAMES=1000;
const frames=[];
for(let i=0;i<=N_FRAMES;i++){
 const t=i/N_FRAMES,dir=spine.getTangent(t).normalize();
 // A continuous transported frame prevents the ventral scutes from flipping
 // around the serpent when a tail segment points nearly downwards.
 const b=ease(.19,.31,t),inside=dir.clone().cross(V(0,0,1)).normalize();
 const want=inside.clone().multiplyScalar(.83*(1-b)).add(V(.02,-b,.60*(1-b)+.10*b));
 const tail=ease(.60,.71,t);
 if(tail>0){const tailBelly=inside.clone().multiplyScalar(.90).add(V(0,-.07,.23));
  want.lerp(tailBelly,tail);
 }
 const projection=want.clone().addScaledVector(dir,-want.dot(dir));
 let belly;
 if(i===0){belly=projection.lengthSq()>.005?projection.normalize():V(0,0,1).addScaledVector(dir,-dir.z).normalize();}
 else{
  const old=frames[i-1],q=new T.Quaternion().setFromUnitVectors(old.dir,dir);
  belly=old.belly.clone().applyQuaternion(q).addScaledVector(dir,-old.belly.clone().applyQuaternion(q).dot(dir)).normalize();
  if(projection.lengthSq()>.0025){
   projection.normalize();
   const theta=Math.atan2(dir.dot(belly.clone().cross(projection)),clamp(belly.dot(projection),-1,1));
   belly.applyAxisAngle(dir,clamp(theta,-.027,.027)).normalize();
  }
 }
 const side=dir.clone().cross(belly).normalize();
 frames.push({pivot:spine.getPoint(t),dir,belly,side,r:radiusAt(RAD,t)});
}
function bodyPoint(u,a,offset=0){
 const t=spine.getUtoTmapping(clamp(u)),f=frames[Math.round(t*N_FRAMES)];
 const n=f.belly.clone().multiplyScalar(Math.cos(a)).addScaledVector(f.side,Math.sin(a)).normalize();
 const p=f.pivot.clone().addScaledVector(n,f.r+offset);
 // Flatten the very bottom a touch so the coil sits on its actual footprint.
 if(p.y<.025)p.y=.025+Math.max(0,p.y)*.1;
 return {p,n,t,frame:f}
}
// The skin is painted in a cylindrical atlas. Its subtle, closed curved
// scale lines can't z-fight or turn into tiny floating meshes at phone scale.
let skinMap;
function makeSkin(){
 if(skinMap)return skinMap;
 const W=512,H=1024,buf=new Uint8Array(W*H*4),nLong=Math.floor(arc/.32),rows=6,da=(PI-.88)/rows;
 function rgb(hex){return [hex>>16&255,hex>>8&255,hex&255]}
 const cream=rgb(0xdcc49f),creamShade=rgb(0xb6a084),green=rgb(0x35594f),sage=rgb(0x688371),spine=rgb(0x233d37),seamDark=rgb(0x315249);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const u=y/(H-1),k=Math.abs(x/(W-1)*TAU-PI),i=(y*W+x)*4;
  let base,shade=1;
  if(k<.88){
   const q=u*Math.floor(arc/.34)+.18*Math.cos(k/.88*PI/2),f=(q%1+1)%1;
   const edge=ease(.014,.077,Math.min(f,1-f)),band=.84+.16*Math.sin(f*PI);
   base=cream.map((a,c)=>mix(creamShade[c],a,edge*band));shade=mix(1,.94,ease(.6,.88,k));
  }else{
   const v=(k-.88)/da,xx=u*nLong,kr=Math.floor(v),ir=Math.floor(xx);
   let d1=Infinity,bestR=0,bestI=0,dx1=0,dy1=0,first=Infinity,found=false;
   for(let r=kr-1;r<=kr+1;r++)for(let j=ir-2;j<=ir+2;j++){
    const offset=(r%2)*.5,center=j+offset+.04*(rng(j,r)-.5),dy=v-(r+.5+.05*(rng(r,j)-.5)),dx=xx-center;
    const d=(dx/.91)**2+(dy/.67)**2;
    // Later scales tuck under the preceding lobe; choose the exposed oval.
    if(d<1&&center<first){first=center;found=true;d1=d;bestR=r;bestI=j;dx1=dx;dy1=dy;}
    else if(!found&&d<d1){d1=d;bestR=r;bestI=j;dx1=dx;dy1=dy;}
   }
   const dark=ease(2.22,PI,k),h=.22+.70*rng(bestI,bestR+21);
   const edge=.23+.77*(1-ease(.90,.997,d1));
   const highlight=(.83+.17*ease(-.30,.29,-dx1))*(1-.052*Math.abs(dy1));
   base=green.map((a,c)=>mix(mix(seamDark[c],mix(a,sage[c],h),edge),spine[c],dark*.76));
   shade=highlight+.13+.04*Math.sin(u*71+k*8);
  }
  const grain=.985+.025*rng(x*.7,y*.7);
  for(let c=0;c<3;c++)buf[i+c]=clamp(Math.round(base[c]*shade*grain),0,255);buf[i+3]=255;
 }
 skinMap=new T.DataTexture(buf,W,H,T.RGBAFormat);skinMap.colorSpace=T.SRGBColorSpace;skinMap.wrapS=T.RepeatWrapping;skinMap.minFilter=T.LinearMipmapLinearFilter;skinMap.magFilter=T.LinearFilter;skinMap.generateMipmaps=true;skinMap.needsUpdate=true;return skinMap;
}
function buildBody(batch){
 const steps=186,sides=48,grid=[],uv=[];
 for(let i=0;i<=steps;i++){
  const u=i/steps,row=[];
  for(let j=0;j<=sides;j++){
   const a=j/sides*TAU-PI,b=bodyPoint(u,a);
   row.push(batch.add(b.p,b.n,col(0xffffff)));uv.push(j/sides,u);
  }
  grid.push(row);
  if(i)for(let j=0;j<sides;j++)batch.quad(grid[i-1][j],grid[i-1][j+1],row[j+1],row[j]);
 }
 return uv;
}
function buildFins(batch){
 // Dorsal fin plates lift from the opposite side of the belly; each is a
 // thin sculpted volume with a broad forward base and swept seaweed tip.
 for(let i=0;i<27;i++){
  const u=.015+i*.035;
  if(u>.967)break;
  // The main coil's creases touch, so raised hard plates would interpenetrate.
  // In that part only the painted scutes remain; fins resume above the raised tail.
  if(u>.23&&u<.62)continue;
  const crest=PI+.52*(1-ease(.20,.32,u))+.12*ease(.68,.8,u);
  const f=bodyPoint(u,crest),tail=ease(.78,1,u);
  let h=(.20+.084*Math.sin(i*1.12)**2)*(.86+.22*ease(.02,.21,u))*(1-.38*tail);
  if(u>.845)h*=.74;
  if(u>.93)h*=.9;
  const start=bodyPoint(clamp(u-.013),crest,.004).p,end=bodyPoint(clamp(u+.025),crest,.004).p;
  const tip=f.p.clone().addScaledVector(f.n,h*1.11).addScaledVector(f.frame.dir,.45);
  const shoulder=f.p.clone().addScaledVector(f.n,h*1.14).addScaledVector(f.frame.dir,.105);
  if(Math.min(f.p.y,tip.y)<.065||(u>.60&&u<.73&&f.p.y<.71))continue;
  const normal=f.frame.dir.clone().cross(f.n).normalize();
  leaf(batch,[start,shoulder,tip,end],normal,.027,colorMix(PALETTE.ivory,PALETTE.fin,.69+.17*Math.sin(i)),col(0x80947e),false);
 }
 // Tail fin is larger, split in two tapering ivory-green streamers.
 const tf=bodyPoint(.965,PI),te=bodyPoint(1,PI);
 const a=te.p.clone().add(V(.19,.17,-.02)),b=te.p.clone().add(V(.49,.35,-.05));
 leaf(batch,[tf.p,tf.p.clone().add(V(.36,.39,-.03)),b,a],V(0,0,1),.021,col(PALETTE.ivory),col(PALETTE.fin),true);
 leaf(batch,[te.p,te.p.clone().add(V(.35,-.065,.12)),te.p.clone().add(V(.49,.10,.19)),a],V(0,0,1),.016,col(0xc5c69d),col(PALETTE.finShade),true);
}
// Curved fin/horn feather blade: two convex sheets meeting along a thin edge.
function leaf(batch,outline,normal,thickness,top,base,rib=false){
 const [a,b,c,d]=outline,cen=a.clone().lerp(b,.35).lerp(c,.36).lerp(d,.25);
 const bez=(x,y,z,t)=>x.clone().multiplyScalar((1-t)**2).addScaledVector(y,2*t*(1-t)).addScaledVector(z,t*t);
 const all=[];for(let j=0;j<9;j++)all.push(bez(a,b,c,j/9));
 const notch=d.clone().lerp(b,.24).lerp(a,.12);
 for(let j=0;j<8;j++)all.push(bez(c,notch,d,j/8));
 for(let j=0;j<3;j++)all.push(d.clone().lerp(a,j/3));
 for(const side of [-1,1]){
  const n=normal.clone().normalize().multiplyScalar(side);
  const center=cen.clone().addScaledVector(n,thickness);
  const ci=batch.add(center,n,base.clone().lerp(top,.55));const ids=all.map((p,i)=>batch.add(p,n.clone().add(p.clone().sub(cen).multiplyScalar(.2)).normalize(),base.clone().lerp(top,(i>=7&&i<=12)?1:.45+.28*Math.sin(i*.6)**2)));
  for(let i=0;i<ids.length;i++)side>0?batch.tri(ci,ids[i],ids[(i+1)%ids.length]):batch.tri(ci,ids[(i+1)%ids.length],ids[i]);
  if(rib){const ridge=a.clone().lerp(c,.57).addScaledVector(n,thickness*1.24),narrow=normal.clone().cross(c.clone().sub(a)).normalize().multiplyScalar(.010);
   batch.face(a,ridge.clone().add(narrow),c,top.clone().lerp(base,.08),top,top);batch.face(a,c,ridge.clone().sub(narrow),top,top,top);}
 }
}
// Head surface loft: actual skull contour is widest at temples, tapered lower
// jaw and muzzle. Local +Z is the snout and -Z the attachment to neck.
const HEAD=[[-.30,-.015,.148,.163],[-.20,.015,.263,.245],[-.045,.024,.285,.253],[.09,.005,.249,.184],[.23,-.056,.187,.135],[.36,-.096,.163,.125],[.46,-.112,.151,.104],[.535,-.135,.119,.078],[.56,-.145,.069,.046],[.575,-.15,.022,.021]];
function headPoint(z,a,offset=0){let i=0;while(i<HEAD.length-2&&z>HEAD[i+1][0])i++;const h=HEAD[i],k=HEAD[i+1],t=clamp((z-h[0])/(k[0]-h[0])),yc=mix(h[1],k[1],t),w=mix(h[2],k[2],t),ht=mix(h[3],k[3],t),nx=Math.sin(a),ny=Math.cos(a);return V(nx*(w+offset),yc+ny*(ht+offset),z)}
function headPaint(z,a){const k=Math.abs(Math.atan2(Math.sin(a),Math.cos(a)));const muzzle=ease(.17,.55,z),belly=ease(1.81-.40*muzzle,2.34-.29*muzzle,k);const brow=ease(.12,.85,k)*(1-ease(1.27,1.76,k));return colorMix(0x36594e,0x698472,.35+.45*brow).lerp(col(PALETTE.ivory),belly*.94)}
function buildHead(batch){
 const sides=48,steps=44,rows=[];
 for(let i=0;i<=steps;i++){const z=mix(-.3,.575,i/steps),row=[];
  for(let j=0;j<=sides;j++){
   const a=j/sides*TAU,p=headPoint(z,a);
   const dz=headPoint(z+.002,a).sub(headPoint(z-.002,a)),da=headPoint(z,a+.002).sub(headPoint(z,a-.002));let n=dz.cross(da).normalize();
   if(n.lengthSq()<.01)n=V(Math.sin(a),Math.cos(a),0);
   if(n.dot(V(Math.sin(a),Math.cos(a),0))<0)n.negate();
   row.push(batch.add(p,n,headPaint(z,a)));
  }
  rows.push(row);if(i)for(let j=0;j<sides;j++)batch.quad(rows[i-1][j],row[j],row[j+1],rows[i-1][j+1]);
 }
 for(const [z,row,sign] of [[-.3,rows[0],-1],[.575,rows[steps],1]]){
  const p=headPoint(z,0);p.x=0;p.y=z<0?-.015:-.153;const root=batch.add(p,V(0,0,sign),headPaint(z,0));
  for(let j=0;j<sides;j++)batch.tri(root,row[j],row[j+1]);
 }
 for(const s of [-1,1]){
  const mirror=p=>V(p[0]*s,p[1],p[2]),m=p=>p.map(mirror);
  // Long, angular ivory maxillary cheek and eyebrow strokes hugging skull.
  leaf(batch,m([[.094,-.176,.444],[.292,-.066,.19],[.394,.067,-.11],[.233,-.19,.012]]),V(s*.85,.18,.40),.018,col(PALETTE.ivory),col(PALETTE.cream),true);
  leaf(batch,m([[.129,.088,.25],[.251,.247,.13],[.325,.346,-.22],[.267,.118,-.13]]),V(s*.7,.5,.36),.022,col(PALETTE.ivory),col(PALETTE.brow),true);
  // Amber eyes on both sides: tapered outer socket + glossy dark slit pupil.
  eye(batch,s);
  // Swept primary horn, broad root arching toward the top and tapering backward.
  tube(batch,m([[.145,.168,-.14],[.21,.29,-.22],[.28,.455,-.35],[.28,.60,-.52],[.20,.705,-.68]]),[.091,.091,.065,.032,.001],[PALETTE.brow,PALETTE.ivory],{steps:25,sides:16,ratio:.75,preferred:V(s,.20,0),
    tone:(t,a)=>colorMix(PALETTE.cream,PALETTE.ivory,.35+.55*Math.cos(a+.7)**2).lerp(col(0xb0a080),.22*ease(.73,1,t))});
  tube(batch,m([[.22,.12,-.22],[.33,.21,-.35],[.398,.35,-.46],[.37,.46,-.57]]),[.066,.054,.028,.001],[PALETTE.fin,PALETTE.ivory],{steps:18,sides:12,ratio:.65,preferred:V(s,.25,0)});
  // Finned ears have five irregular tips and concave webbing, like the approved
  // aquatic design (not reptile ears or flat triangle ornaments).
  const origin=mirror([.232,.014,-.095]);
  const tips=[[.46,.19,-.18],[.60,.345,-.30],[.52,.07,-.15],[.665,-.013,-.02],[.455,-.136,.03],[.48,-.264,-.05],[.29,-.185,-.015]].map(mirror);
  const edge=[origin,tips[0],tips[1],origin.clone().lerp(tips[2],.58),tips[3],origin.clone().lerp(tips[4],.67),tips[5],tips[6]];
  const n=V(s*.22,.12,.98).normalize(),c=origin.clone().add(V(s*.082,.001,.019));
  for(let j=1;j<edge.length-1;j++){
   const e1=edge[j],e2=edge[j+1],control=e1.clone().lerp(e2,.5).lerp(c,j===2||j===3||j===4||j===5?.19:.03);
   const pale=col(PALETTE.ivory),base=col(j%2?0x87a18f:0x779684);
   for(let w=0;w<7;w++){const f=w/7,g=(w+1)/7;
    const q=e1.clone().multiplyScalar((1-f)**2).addScaledVector(control,2*f*(1-f)).addScaledVector(e2,f*f),r=e1.clone().multiplyScalar((1-g)**2).addScaledVector(control,2*g*(1-g)).addScaledVector(e2,g*g);
    const mi=q.clone().lerp(c,.45).addScaledVector(n,.022),mj=r.clone().lerp(c,.45).addScaledVector(n,.022);
    batch.face(c,mi,mj,col(0x658876),base,base);batch.face(mi,q,r,base,pale,pale);batch.face(mi,r,mj,base,pale,base);
    const back=c.clone().addScaledVector(n,-.014);batch.face(back,r,q,base,pale,pale);
   }
  }
  for(const i of [1,3,5])tube(batch,[origin,origin.clone().lerp(tips[i],.54),tips[i]],[.019,.012,.002],[PALETTE.cream,PALETTE.ivory],{steps:9,sides:6,preferred:n});
  // Gill tips and ridge on cheek below the ear.
  leaf(batch,m([[.23,-.092,-.06],[.33,-.018,-.18],[.35,-.20,-.27],[.206,-.15,-.16]]),n,.017,col(0x658373),col(0x466559));
  // Mouth seam and small upturned nostrils.
  tube(batch,m([[.018,-.186,.572],[.095,-.204,.527],[.140,-.218,.448],[.165,-.203,.31],[.179,-.174,.18]]),[.006,.010,.011,.008,.001],[0x4a5946,0x34493d],{steps:21,sides:6,preferred:V(s,0,0)});
  tube(batch,m([[.078,-.082,.543],[.116,-.057,.507],[.131,-.062,.482]]),[.009,.018,.006],[0x324d41,0x233e35],{steps:12,sides:8,preferred:V(0,1,0)});
  // Long thin tapering whiskers from the nostril, curving down and out.
  tube(batch,m([[.142,-.115,.461],[.32,-.10,.55],[.59,-.09,.64],[.84,-.20,.72],[.95,-.39,.66],[.83,-.48,.53]]),[.014,.014,.012,.010,.006,.0015],[0xa6a181,0xd0bc95],{steps:44,sides:7,preferred:V(0,1,0)});
 }
 // A long central ridge strengthens the crown's dark dragon silhouette.
 leaf(batch,[[0,.105,.25],[0,.282,.09],[0,.435,-.38],[0,.15,-.24]].map(p=>V(...p)),V(1,0,0),.031,col(0x58756a),col(0x324c44),true);
}
function eye(batch,s){
 // Eye plane normal is outward-forward; length follows side of the snout.
 const c=V(s*.197,.044,.173),u=V(s*.46,.08,-.89).normalize(),
 v=V(s*.18,.981,.15).normalize(),n=V(s*.85,.10,.52).normalize();
 function patch(rx,ry,offset,color,center=c,pupil=false){
  const inds=[],div=32;
  const root=batch.add(center.clone().addScaledVector(n,offset+.013),n,color);
  for(let j=0;j<div;j++){const a=j/div*TAU,q=Math.cos(a),p=Math.sin(a),t=pupil?p:Math.sign(p)*Math.abs(p)**1.45;
   const e=center.clone().addScaledVector(u,q*rx).addScaledVector(v,t*ry+(.023*q)*(pupil?.18:1)).addScaledVector(n,offset-.004);
   inds.push(batch.add(e,n,color));}
  for(let j=0;j<div;j++)batch.tri(root,inds[j],inds[(j+1)%div]);
 }
 patch(.123,.060,.018,col(0x283d34));patch(.095,.041,.026,col(0x9e6331));
 patch(.079,.037,.031,col(0xe0a94c),c.clone().addScaledVector(u,-.006));
 patch(.017,.033,.039,col(0x272e28),c.clone().addScaledVector(u,-.004),true);
 patch(.011,.012,.050,col(0xf1e2b6),c.clone().addScaledVector(u,-.025).addScaledVector(v,.012),true);
 // Angled brow ridge visually shields the large eye, shaping calm but fierce face.
 const a=c.clone().addScaledVector(u,-.129).addScaledVector(v,.016).addScaledVector(n,.025),
 b=c.clone().addScaledVector(v,.070).addScaledVector(n,.015),
 d=c.clone().addScaledVector(u,.137).addScaledVector(v,.037).addScaledVector(n,.010);
 tube(batch,[a,b,d],[.004,.024,.002],[PALETTE.spine,PALETTE.green],{steps:18,sides:9,preferred:n});
}
function limbGeometry(batch,s){
 // Bent short front legs: compact humerus, forearm and broad draconic paw.
 const m=points=>points.map(([x,y,z])=>V(x*s,y,z));
 tube(batch,m([[0,.02,-.115],[.115,-.055,.002],[.198,-.22,.09],[.145,-.34,.19],[.085,-.44,.27]]),[.142,.137,.111,.088,.104],[PALETTE.spine,PALETTE.scale],{steps:31,sides:14,ratio:.9,preferred:V(0,0,1)});
 for(let i=0;i<3;i++){
  const dx=(i-1)*.059;
  tube(batch,m([[.075+dx,-.438,.25],[.071+dx,-.49,.337],[.06+dx,-.53,.39]]),[.044,.037,.025],[PALETTE.green,PALETTE.scale],{steps:12,sides:10,preferred:V(0,0,1)});
  tube(batch,m([[.06+dx,-.51,.38],[.054+dx,-.565,.41],[.037+dx,-.62,.421],[.024+dx,-.632,.40]]),[.029,.024,.014,.001],[PALETTE.cream,PALETTE.ivory],{steps:15,sides:10,preferred:V(0,0,1)});
 }
 // Small raised shoulder-scale plates.
 for(let i=0;i<3;i++)leaf(batch,m([[.01+.022*i,-.015-.067*i,.104],[.11+.023*i,.005-.068*i,.085],[.16+.020*i,-.11-.068*i,.106],[.063+.032*i,-.098-.068*i,.139]]),V(s*.1,0,1),.008,col(PALETTE.scale),col(PALETTE.green));
}
const headOrigin=V(...SPINE[0]);
let cached=null;
function sourceGeometry(){
 if(cached)return cached;
 const body=new Batch(),fins=new Batch(),head=new Batch(),left=new Batch(),right=new Batch();
 const uv=buildBody(body);buildFins(fins);buildHead(head);limbGeometry(left,-1);limbGeometry(right,1);
 const b=body.geometry();b.setAttribute('uv',new T.Float32BufferAttribute(uv,2));cached={body:b,fins:fins.geometry(),head:head.geometry(),left:left.geometry(),right:right.geometry()};return cached;
}
function actor(source,formId,soft,texture=null){const g=source.clone(),actor=celActor(g,formId,soft,null,texture);const mesh=actor.children[0];const base=new Float32Array(g.attributes.position.array),colors=new Float32Array(g.attributes.color.array);if(texture&&!soft){const m=mesh.material;m.uniforms.mizuchiFlash={value:0};m.fragmentShader=m.fragmentShader.replace('uniform float actorReveal;', 'uniform float actorReveal; uniform float mizuchiFlash;').replace('gl_FragColor=vec4(baseTone*l*bias,','gl_FragColor=vec4(mix(baseTone*l*bias,vec3(.80,.42,.35),mizuchiFlash*.26),');m.needsUpdate=true;}return {actor,mesh,g,base,colors}}
export function createMizuchiModel({scale=1,soft=false,formId=3}={}){
 const src=sourceGeometry(),root=new T.Group(),pose=new T.Group();
 root.name='mizuchi-3d';root.scale.setScalar(scale);root.add(pose);
 const body=actor(src.body,formId,soft,makeSkin()),fins=actor(src.fins,formId,soft),head=actor(src.head,formId,soft),left=actor(src.left,formId,soft),right=actor(src.right,formId,soft),all=[body,fins,head,left,right];
 body.actor.name='continuous-scaled-body';head.actor.name='horned-head';left.actor.name='left-forepaw';right.actor.name='right-forepaw';pose.add(body.actor,fins.actor,head.actor,left.actor,right.actor);
 // The eyes and horns are part of the head, which can look/nod with no detached
 // whiskers or fur planes. Articulated forelimbs remain seated on the chest.
 head.actor.position.copy(headOrigin);head.actor.scale.set(1.20,1.12,1.16);head.actor.rotation.set(.18,-.23,-.075);
 left.actor.position.set(-.41,1.37,.32);right.actor.position.set(.16,1.42,.27);
 let prevFlash=-1,prevTime=NaN,prevAttack=-1,prevHit=-1;
 function update({time=0,reveal=1,lift=0,squash=0,flash=0,attack=0,hit=0,mode='idle'}={}){
  reveal=clamp(reveal);attack=clamp(attack);hit=clamp(hit);
  root.visible=reveal>.012;pose.position.y=lift;
  pose.scale.set(1+squash*.085,1-squash*.12,1+squash*.055);
  if(!root.visible)return;
  for(const a of all){a.mesh.userData.reveal=reveal;a.mesh.userData.heroInBattle=mode==='battle'}
  if(flash!==prevFlash){prevFlash=flash;if(body.mesh.material.uniforms?.mizuchiFlash)body.mesh.material.uniforms.mizuchiFlash.value=flash;else if(body.mesh.material.color)body.mesh.material.color.setRGB(1,1-flash*.2,1-flash*.24);for(const a of all){const c=a.g.attributes.color.array;
   for(let i=0;i<c.length;i+=3){c[i]=mix(a.colors[i],Math.min(1,a.colors[i]+.24),flash*.57);c[i+1]=a.colors[i+1]*(1-flash*.12);c[i+2]=a.colors[i+2]*(1-flash*.15);}
   a.g.attributes.color.needsUpdate=true;}}
  if(time===prevTime&&attack===prevAttack&&hit===prevHit)return;prevTime=time;prevAttack=attack;prevHit=hit;
  const lung=Math.sin(time*1.7),sway=Math.sin(time*1.12),headX=.035*sway-.105*attack+.058*hit,headY=.033*lung+.12*attack-.065*hit,headZ=.041*sway+.19*attack-.058*hit;
  for(const a of [body,fins]){const p=a.g.attributes.position.array,b=a.base;
  for(let i=0;i<p.length;i+=3){
   const x=b[i],y=b[i+1],z=b[i+2],high=ease(.73,2.25,y)*(1-ease(.76,1.3,x)),tail=ease(.95,2.56,x);
   p[i]=x+headX*high+tail*.032*Math.sin(time*1.7+x*2.8);
   p[i+1]=y+headY*high+tail*.023*Math.sin(time*2+x*2.1)+.012*lung*ease(.23,.69,y)*(1-high);
   p[i+2]=z+headZ*high+tail*.075*Math.sin(time*1.4+x*2.5);
  }
  a.g.attributes.position.needsUpdate=true;}
  head.actor.position.copy(headOrigin).add(V(headX,headY,headZ));
  head.actor.rotation.set(.18+.034*lung-.115*attack+.14*hit,-.23+.035*sway-.12*attack,-.075+.016*sway);
  left.actor.rotation.set(-.04*lung-.15*attack,0,.04*lung-.24*attack);
  right.actor.rotation.set(.035*lung-.22*attack,0,-.04*lung+.21*attack);
 }
 update();
 return {root,update,dispose(){for(const a of all)a.g.dispose();body.mesh.material.dispose();if(soft)for(const a of all.slice(1))a.mesh.material.dispose();root.clear();}};
}
export function mizuchiModelStats(){
 const g=sourceGeometry();return Object.fromEntries(Object.entries(g).map(([k,x])=>[k,{vertices:x.attributes.position.count,triangles:x.index.count/3,min:x.boundingBox.min.toArray(),max:x.boundingBox.max.toArray()}]));
}
