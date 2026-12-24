import * as T from './assets/three.mjs';
import {meshData,face,geometryFor} from './ink-props.mjs?v=rockPaint1';
import {celMaterial} from './toon.mjs';

// Small static, reusable work tools. Each finished prop is one colored mesh;
// no texture requests, lights or animation loops are introduced.
const C=x=>new T.Color(x);
function part(data,geometry,color,matrix=new T.Matrix4()){
 const p=geometry.getAttribute('position'),index=geometry.getIndex(),v=new T.Vector3();
 const point=i=>v.fromBufferAttribute(p,i).applyMatrix4(matrix).toArray();
 const n=index?index.count:p.count;
 for(let i=0;i<n;i+=3){
  const a=point(index?index.getX(i):i),b=point(index?index.getX(i+1):i+1),c=point(index?index.getX(i+2):i+2);
  const tone=.94+.10*(.5+.5*Math.sin((a[0]+b[0]+c[0])*17+(a[1]+b[1]+c[1])*6));
  face(data,a,b,c,C(color).multiplyScalar(tone));
 }
 geometry.dispose();
}
const translation=(x,y,z)=>new T.Matrix4().makeTranslation(x,y,z);
function dowel(data,from,to,r1,r2,color,n=8){
 const a=new T.Vector3(...from),b=new T.Vector3(...to),delta=b.clone().sub(a),mid=a.clone().add(b).multiplyScalar(.5);
 const transform=new T.Matrix4().compose(mid,new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),delta.clone().normalize()),new T.Vector3(1,1,1));
 part(data,new T.CylinderGeometry(r2,r1,delta.length(),n),color,transform);
}
function head(data,shape,depth,color,y=0){
 const geom=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelSegments:1,steps:1,bevelSize:.009,bevelThickness:.009,curveSegments:5});
 part(data,geom,color,translation(0,y,-depth/2));
}
function shaft(data,bottom,top){
 dowel(data,[0,bottom,0],[0,top,0],.030,.041,0x97704a);
 // Worn narrow grain on the wooden shaft, kept subtle at game scale.
 for(let i=0;i<3;i++){const a=i*2.10;dowel(data,[Math.cos(a)*.026,bottom+.07,Math.sin(a)*.026],[Math.cos(a)*.039,top-.07,Math.sin(a)*.039],.004,.005,0x704b32,5);}
}
function pickaxe(){
 const g=meshData();shaft(g,.015,1.15);
 const shape=new T.Shape();
 shape.moveTo(-.43,-.115);shape.quadraticCurveTo(-.35,.075,-.17,.13);
 shape.quadraticCurveTo(0,.18,.19,.115);shape.quadraticCurveTo(.34,.05,.43,-.115);
 shape.quadraticCurveTo(.29,-.047,.155,.01);shape.quadraticCurveTo(0,.085,-.16,.02);shape.quadraticCurveTo(-.30,-.04,-.43,-.115);
 head(g,shape,.065,0x827c6e,1.04);
 dowel(g,[0,.94,0],[0,1.115,0],.051,.054,0x65564a);
 for(let i=0;i<3;i++)dowel(g,[0,.925+i*.027,0],[0,.943+i*.027,0],.054,.054,0x998977);
 return g;
}
function shovel(){
 const g=meshData();shaft(g,.25,1.04);
 const shape=new T.Shape();shape.moveTo(-.143,.28);shape.lineTo(-.154,.095);
 shape.quadraticCurveTo(-.14,.015,0,.013);shape.quadraticCurveTo(.14,.015,.154,.095);
 shape.lineTo(.143,.28);shape.quadraticCurveTo(.08,.315,0,.30);shape.quadraticCurveTo(-.08,.315,-.143,.28);
 head(g,shape,.040,0x827664);
 dowel(g,[0,.24,0],[0,.39,0],.049,.046,0x68645b);
 // Short reinforced clay-stained blade socket.
 dowel(g,[0,.075,.021],[0,.27,.021],.013,.027,0x977d61,7);
 return g;
}
function basket(){
 const g=meshData(),profile=[[.17,.012],[.22,.04],[.254,.27],[.25,.31],[.222,.31],[.215,.27],[.177,.06],[.14,.045]];
 part(g,new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),16),0xa07a4a);
 for(let j=0;j<7;j++){
  const y=.043+j*.039,r=.215+j*.0056,m=new T.Matrix4().makeRotationX(Math.PI/2);m.setPosition(0,y,0);
  part(g,new T.TorusGeometry(r,.011,5,16),j%2?0xb18a52:0x89663d,m);
 }
 for(let i=0;i<16;i++){const a=i*Math.PI/8,b=a+.095;
  dowel(g,[Math.cos(a)*.217,.042,Math.sin(a)*.217],[Math.cos(b)*.251,.304,Math.sin(b)*.251],.010,.014,i%2?0xc29b5f:0x987044,5);
 }
 const rim=new T.Matrix4().makeRotationX(Math.PI/2);rim.setPosition(0,.315,0);
 part(g,new T.TorusGeometry(.246,.024,5,20),0xccaa6b,rim);
 for(let i=0;i<6;i++){
  const a=i*2.4,r=i===0?0:.126,v=new T.IcosahedronGeometry(.11,0);
  const m=new T.Matrix4().compose(new T.Vector3(Math.cos(a)*r,.258+(.025*Math.sin(i*2.0)),Math.sin(a)*r),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),i),new T.Vector3(1.09,.72,1.05));
  part(g,v,[0xb68d63,0xc19a73,0xa97f58][i%3],m);
 }
 return g;
}
const designs={pickaxe,shovel,'clay-basket':basket};
// Wall-side work stations; the mining seam and all explored routes keep
// their original positions. Only the prop's small footprint is registered.
export const CLAY_MINING_PROPS=Object.freeze([
 {kind:'pickaxe',id:'old',x:-12.58,z:12.29,yaw:-1.1781,tilt:-.35,rx:.16,rz:.09},
 {kind:'shovel',id:'old',x:-12.4,z:12.65,yaw:-1.5708,tilt:-.35,rx:.16,rz:.16},
 {kind:'clay-basket',id:'old',x:-12.54,z:11.58,yaw:.32,tilt:0,rx:.27,rz:.27},
 {kind:'pickaxe',id:'seam',x:-12,z:-.04,yaw:1.1781,tilt:-.45,rx:.15,rz:.10},
 {kind:'shovel',id:'seam',x:-12.5,z:.49,yaw:.3927,tilt:-.55,rx:.18,rz:.17},
 {kind:'clay-basket',id:'seam',x:-10.8,z:.40,yaw:1.2,tilt:0,rx:.27,rz:.27},
].map(Object.freeze));
function mountContactShadows(scene,height){
 const pos=[],colors=[],n=16;
 for(const p of CLAY_MINING_PROPS){
  const r=p.kind==='clay-basket'?.35:.18;
  const vertex=(i,scale,alpha)=>{
   const a=i/n*2*Math.PI,x=p.x+Math.cos(a)*r*scale,z=p.z+Math.sin(a)*r*.7*scale;
   pos.push(x,height(x,z)+.012,z);colors.push(.055,.035,.024,alpha);
  };
  for(let i=0;i<n;i++){
   vertex(i,0,.35);vertex(i,.60,.26);vertex(i+1,.60,.26);
   vertex(i,.60,.26);vertex(i,1,0);vertex(i+1,1,0);
   vertex(i,.60,.26);vertex(i+1,1,0);vertex(i+1,.60,.26);
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,4));
 const o=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide}));o.name='clay-mining-contact-shadows';scene.add(o);
}
export function mountClayMiningEquipment(scene,{height,solids}){
 const group=new T.Group();group.name='clay-mining-equipment';scene.add(group);
 const material=celMaterial({vertexColors:true,side:T.DoubleSide});
 const library=Object.fromEntries(Object.entries(designs).map(([kind,make])=>[kind,geometryFor(make())]));
 for(const p of CLAY_MINING_PROPS){
  const o=new T.Mesh(library[p.kind],material);o.name=p.kind+'-'+p.id;
  o.position.set(p.x,height(p.x,p.z),p.z);o.rotation.order='YXZ';o.rotation.set(p.tilt,p.yaw,0);
  group.add(o);solids.push({x:p.x,z:p.z,rx:p.rx,rz:p.rz,angle:p.yaw});
 }
 mountContactShadows(scene,height);
 return group;
}
