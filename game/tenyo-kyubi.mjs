// Small fox-form Kyubi for the reunion at Tenyo. Local +Z is the muzzle.
// Sculpted solid sections, hand-painted red markings and nine separate tail pivots.
import * as T from './assets/three.mjs';
import {celMaterial} from './toon.mjs';
import {registerNpcFacing} from './npc-conversation.mjs?v=npcShared1';
const V=(x,y,z)=>new T.Vector3(x,y,z),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const C={cream:0xfff4dd,shadow:0xf0e0cb,red:0xc92530,darker:0x922431,black:0x322a39,pink:0xd68e8d,gold:0xe3aa38,goldDark:0x915b21};
const mix=(a,b,t)=>a+(b-a)*t;
function material(soft,color,extra={}){return soft?new T.MeshLambertMaterial({color,...extra}):celMaterial({color,...extra});}
function mesh(root,geo,mat,name){const o=new T.Mesh(geo,mat);o.name=name;root.add(o);return o;}
function ball(root,mat,name,pos,scale,rotation=0){const o=mesh(root,new T.SphereGeometry(1,24,16),mat,name);o.position.set(...pos);o.scale.set(...scale);o.rotation.x=rotation;return o;}
// A sweep is a continuous oval solid, using an axis chosen to avoid sudden twist.
function sweep(points,widths,depths,paint,steps=44,sides=24,axis=V(1,0,0)){
 const path=new T.CatmullRomCurve3(points.map(p=>V(...p))),p=[],col=[],idx=[],uv=[];
 const interp=(a,t)=>{const s=t*(a.length-1),i=Math.min(a.length-2,Math.floor(s));return mix(a[i],a[i+1],s-i);};
 const cream=new T.Color(C.cream),red=new T.Color(C.red),black=new T.Color(C.black),shade=new T.Color(C.shadow);
 for(let i=0;i<=steps;i++){
  const t=i/steps,c=path.getPoint(t),d=path.getTangent(t).normalize();let u=axis.clone().addScaledVector(d,-axis.dot(d));if(u.lengthSq()<1e-5)u=V(0,0,1).addScaledVector(d,-d.z);u.normalize();const v=d.clone().cross(u).normalize();
  for(let j=0;j<=sides;j++){
   const a=j*2*Math.PI/sides,co=Math.cos(a),si=Math.sin(a),q=c.clone().addScaledVector(u,interp(widths,t)*co).addScaledVector(v,interp(depths,t)*si);p.push(q.x,q.y,q.z);uv.push(j/sides,t);
   const base=cream.clone().lerp(shade,.16*(1-si));const color=paint?.(t,a,base,red,black)??base;col.push(color.r,color.g,color.b);
   if(i<steps&&j<sides){const k=i*(sides+1)+j;idx.push(k,k+sides+1,k+1,k+1,k+sides+1,k+sides+2);}
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;
}
function tube(root,mat,name,pts,width=.012){const curve=new T.CatmullRomCurve3(pts.map(p=>V(...p)));return mesh(root,new T.TubeGeometry(curve,22,width,8,false),mat,name);}
export function createKyubiModel(soft=false){
 const root=new T.Group();root.name='kyubi-fox-shape';const body=new T.Group();body.name='kyubi-body';root.add(body);
 const cream=material(soft,C.cream),red=material(soft,C.red),black=material(soft,C.black),pink=material(soft,C.pink,{side:T.DoubleSide}),gold=material(soft,C.gold),darkGold=material(soft,C.goldDark),coat=material(soft,0xffffff,{vertexColors:true,side:T.DoubleSide});
 const fur=(t,a,b,r)=>{const u=Math.sin(a);const stroke=Math.min(Math.abs(t-(.28+.12*u+.05*Math.sin(a*3))),Math.abs(t-(.76-.09*u-.06*Math.sin(a*2))));return b.clone().lerp(r,clamp((.045-stroke)/.014)*(Math.abs(u)<.92?1:0));};
 // A slim fox, full shoulders and strong hindquarters, continuous body silhouette.
 mesh(body,sweep([[0,.66,-.43],[0,.68,-.28],[0,.69,.02],[0,.71,.29],[0,.77,.43]],[.035,.19,.155,.185,.08],[.04,.19,.147,.22,.11],fur,64,40),coat,'torso');
 // Chest and neck merge with the shoulder and skull. Small pointed fur ends avoid sphere-only anatomy.
 mesh(body,sweep([[0,.65,.21],[0,.77,.30],[0,.91,.34],[0,1.04,.39]],[.05,.23,.195,.113],[.04,.19,.16,.11],null,36,24),coat,'neck-ruff');
 for(const side of [-1,1]){
  const s=side;
  for(const i of [0,1,2])mesh(body,sweep([[s*(.115+i*.015),.91-i*.07,.33],[s*(.19+i*.017),.82-i*.07,.32],[s*(.22+i*.014),.75-i*.065,.28]],[.095,.066,.002],[.075,.05,.002],null,18,16),coat,`ruff-${s}-${i}`);
  // Front leg is straight below the shoulder. Rear hock makes a distinct fox silhouette.
  const legs=[[[s*.139,.72,.26],[s*.148,.52,.30],[s*.142,.35,.30],[s*.137,.115,.31],[s*.137,.06,.37]],[[s*.145,.71,-.32],[s*.17,.53,-.39],[s*.152,.39,-.27],[s*.155,.23,-.42],[s*.15,.075,-.38]]];
  for(const [k,pts] of legs.entries()){
   const paint=(t,a,b,r,d)=>{const tip=.48+.10*Math.sin(a*2.4+k);return t>tip+.20?d.clone():t>tip? r.clone().lerp(d,clamp((t-tip)/.20)) : b.clone();};
   mesh(body,sweep(pts,k?[.11,.115,.075,.046,.04]:[.11,.082,.052,.043,.038],k?[.14,.11,.085,.052,.04]:[.099,.078,.052,.043,.04],paint,38,22),coat,`${k?'hind':'fore'}-leg-${s}`);
   const z=k?-.33:.38;ball(body,black,`paw-${k}-${s}`,[s*.137,.044,z],[.065,.044,.093]);
   for(const a of [-1,0,1])ball(body,red,'claw',[s*.137+a*.032,.023,z+.074],[.011,.019,.018]);
  }
 }
 const head=new T.Group();head.name='kyubi-head';head.position.set(0,.985,.416);body.add(head);
 // Skull, wedge muzzle and a tapered lower jaw overlap to create one profile.
 // Paint the forehead and cheek patterns directly onto the skull mesh;
 // this eliminates the flicker and discontinuities of coplanar decals.
 const skullGeo=new T.SphereGeometry(1,44,32);
 const inside=(x,y,poly)=>{let hit=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [a,b]=poly[i],[c,d]=poly[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)hit=!hit;}return hit;};
 const W=768,H=512,texels=new Uint8Array(W*H*4);
 const unpack=n=>[(n>>16)&255,(n>>8)&255,n&255];
 for(let row=0;row<H;row++)for(let col=0;col<W;col++){
  const u=(col+.5)/W,v=(row+.5)/H,theta=(1-v)*Math.PI,phi=u*2*Math.PI;
  const X=-Math.cos(phi)*Math.sin(theta),y=Math.cos(theta),z=Math.sin(phi)*Math.sin(theta),x=Math.abs(X);
  const crest=inside(x,y,[[0,-.08],[.16,.13],[.24,.48],[.35,.73],[.32,.83],[.19,.68],[.105,.50],[0,.72]])||inside(x,y,[[.10,.37],[.40,.78],[.30,.33],[.22,.10]]);
  const brow=inside(x,y,[[.37,.44],[.62,.52],[.86,.40],[.93,.29],[.72,.36],[.49,.40]]);
  const cheeks=inside(x,y,[[.36,-.24],[.71,-.12],[.93,-.29],[.98,-.46],[.69,-.30],[.37,-.30]])||inside(x,y,[[.45,-.40],[.75,-.36],[.98,-.57],[.89,-.62],[.69,-.52],[.45,-.47]]);
  let color=z>.12&&(crest||brow||cheeks)?C.red:C.cream;
  // Amber eyes painted onto the actual curved skull. Eyes stay attached from
  // profile and oblique angles, with a thin almond rim, not floating geometry.
  const a=(Math.atan2(x,z)-.70)/.39,b=(y-.08-.040*a)/.24;
  const edge=Math.max(0,1-a*a),shape=Math.abs(a)<1&&Math.abs(b)<edge;
  if(shape){color=C.black;const iX=(a+.04)/.78,iY=b/.80;if(Math.abs(iX)<1&&Math.abs(iY)<1-iX*iX){color=0xd29853;const e=Math.hypot((a+.09)/.48,b/.79);if(e<1){color=0x8e5128;if(e<.78)color=0x2a202a;}if(Math.hypot((a+.32)/.127,(b-.28)/.20)<1||Math.hypot((a-.06)/.06,(b+.35)/.095)<1)color=0xfff8eb;}}
  const i=(row*W+col)*4;texels.set([...unpack(color),255],i);
 }
 const texture=new T.DataTexture(texels,W,H,T.RGBAFormat);texture.colorSpace=T.SRGBColorSpace;texture.magFilter=T.LinearFilter;texture.minFilter=T.LinearFilter;texture.needsUpdate=true;
 const skull=mesh(head,skullGeo,material(soft,0xffffff,{map:texture}),'skull');skull.position.set(0,.015,.015);skull.scale.set(.196,.18,.198);
 mesh(head,sweep([[0,-.027,.04],[0,-.041,.135],[0,-.06,.24],[0,-.063,.29]],[.153,.136,.073,.033],[.105,.073,.048,.02],null,38,28),coat,'muzzle');
 ball(head,cream,'lower jaw',[0,-.091,.183],[.105,.051,.126]);
 ball(head,black,'nose',[0,-.052,.291],[.046,.027,.033]);
 for(const s of [-1,1]){
  // Deep taper from a wide base instead of a detached triangular plate.
  mesh(head,sweep([[s*.112,.103,-.015],[s*.135,.199,-.022],[s*.165,.285,-.042],[s*.194,.365,-.063]],[.084,.078,.039,.002],[.067,.043,.023,.002],(t,a,b,r,d)=>t>.9?d.clone():b,30,24),coat,`ear-${s}`);
  mesh(head,sweep([[s*.121,.142,.038],[s*.141,.213,.022],[s*.166,.286,-.01],[s*.189,.344,-.04]],[.044,.040,.023,.001],[.013,.012,.008,.001],()=>new T.Color(C.pink),22,16),coat,`ear-inner-${s}`);
  for(const i of [0,1,2])mesh(head,sweep([[s*.145,.005-i*.027,.03],[s*.197,-.015-i*.021,.035],[s*(.244-i*.014),-.026-i*.022,.006]],[.06,.038,.002],[.055,.024,.002],null,12,16),coat,`cheek-fur-${s}-${i}`);
  tube(head,black,`mouth-${s}`,[[0,-.084,.288],[s*.037,-.094,.263],[s*.079,-.093,.217],[s*.103,-.085,.171]],.0045);
 }
 // Red braided neck cord and central golden bell.
 const necklace=[];for(let i=0;i<=32;i++){const a=i*Math.PI*2/32;necklace.push([.165*Math.cos(a),.84+.025*Math.sin(a),.356+.168*Math.sin(a)]);}
 tube(body,red,'neck-cord',necklace,.023);ball(body,gold,'golden-bell',[0,.788,.542],[.064,.061,.053]);
 tube(body,darkGold,'bell-rim',[[-.06,.776,.548],[0,.770,.594],[.06,.776,.548]],.004);ball(body,darkGold,'bell-hole',[0,.752,.581],[.011,.018,.005]);
 for(const s of [-1,1]){tube(body,red,'cord-bow',[[0,.816,.53],[s*.072,.839,.531],[s*.096,.805,.526],[0,.796,.548]],.015);mesh(body,sweep([[s*.055,.789,.534],[s*.072,.724,.54],[s*.079,.675,.536]],[.017,.029,.017],[.017,.024,.012],()=>new T.Color(C.red),18,14),coat,'tassel');}
 // Nine solid tails radiate in a fan. The curved swept profile keeps the
 // fluffy leaf-like silhouette while each pivot retains its root in the rump.
 const tails=[];
 // Smooth authored pigment on the tail UV surface rather than paint per
 // vertex. A tapered spiral is repeated on the broad front/back sides.
 const tw=384,th=512,tdata=new Uint8Array(tw*th*4),baseColor=[255,244,221],redColor=[196,30,42];
 for(let y=0;y<th;y++)for(let x=0;x<tw;x++){
  const t=(y+.5)/th,a=(x+.5)/tw*2*Math.PI;
  const boundary=.67+.11*Math.sin(a*3)+.026*Math.cos(a*7);let pigment=clamp((t-boundary)/.009+.5);
  for(const side of [-1,1]){
   const q=Math.atan2(Math.sin(a-side*Math.PI/2),Math.cos(a-side*Math.PI/2));
   const px=(t-.49)*6.9,py=q*.69,radius=Math.hypot(px,py),angle=Math.atan2(py,px);
   for(const turns of [0,1]){const spiralAngle=angle+turns*2*Math.PI,spiralRadius=.045+.063*(spiralAngle+Math.PI),width=.028+.028*clamp((spiralAngle+Math.PI)/7);
    if(spiralAngle>=-2.7&&spiralAngle<5.2&&spiralRadius<.51&&Math.abs(q)<.91){const distance=Math.abs(radius-spiralRadius);pigment=Math.max(pigment,clamp((width-distance)/.012+.5));}}
  }
  const o=(y*tw+x)*4;for(let c=0;c<3;c++)tdata[o+c]=Math.round(mix(baseColor[c],redColor[c],pigment));tdata[o+3]=255;
 }
 const tailMap=new T.DataTexture(tdata,tw,th,T.RGBAFormat);tailMap.colorSpace=T.SRGBColorSpace;tailMap.minFilter=T.LinearFilter;tailMap.magFilter=T.LinearFilter;tailMap.needsUpdate=true;
 const tailMat=material(soft,0xffffff,{map:tailMap,side:T.DoubleSide});
 for(let i=0;i<9;i++){
  const k=i-4,a=k*.397,side=Math.sin(a),up=Math.cos(a),L=1.02-.027*Math.abs(k),pivot=new T.Group();pivot.name=`kyubi-tail-${i+1}`;pivot.position.set(side*.105,.745+.045*up,-.43+.04*Math.abs(side));root.add(pivot);tails.push(pivot);
  // Lowest pair opens outward/down, upper five stand up; tips curl toward outside.
  const spread=(x,y,z)=>[side*x,up*x+y,z];
  const pt=[[0,0,0],spread(.19,.005,-.17),spread(.53,.06,-.31),spread(L*.83,.08,-.41),spread(L*1.05,.025,-.44),[side*(L*1.10+.13),up*L*.78-.19,-.25]];
  mesh(pivot,sweep(pt,[.062,.105,.164,.185,.11,.001],[.048,.098,.14,.15,.09,.001],null,48,28,V(up,-side,0)),tailMat,'tail-volume');
 }
 function update(t=0,reduced=false){for(const [i,p] of tails.entries()){const k=i-4;p.rotation.set(reduced?0:.039*Math.sin(t*1.65+i*.64),reduced?0:.035*Math.sin(t*1.1+i*.77),reduced?0:.031*Math.sin(t*1.28+i*.53));}head.rotation.x=reduced?0:.012*Math.sin(t*1.7);}
 update(0);return {root,tails,head,update};
}

// Runtime wrapper uses the exact same anchor exported by the shell event.
import {KYUBI_POSITION} from './kyubi-shell-event.mjs?v=kyubiReunion1';
export function mountKyubi(scene,height,soft=false){
 const {x,z,r,yaw}=KYUBI_POSITION,appearance=createKyubiModel(soft),root=new T.Group();root.name='tenyo-kyubi';root.position.set(x,height(x,z)+.005,z);root.rotation.y=yaw;root.add(appearance.root);root.visible=false;scene.add(root);
 let active=false,greeting=-1,clock=0;
 registerNpcFacing(scene,'tenyo-kyubi',root,yaw,{enabled:()=>active&&root.visible});
 return {root,x,z,r,isReady:()=>true,setActive(on){active=Boolean(on);root.visible=active;if(!active){root.rotation.y=yaw;greeting=-1;}},greet(){greeting=clock;},update(_hero,t){clock=t;if(!active)return;appearance.update(t,globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches??false);if(greeting>=0){const q=clamp((t-greeting)/.85);appearance.head.rotation.x+=.12*Math.sin(Math.PI*q);if(q>=1)greeting=-1;}}};
}
