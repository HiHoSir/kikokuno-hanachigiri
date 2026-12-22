import * as T from './assets/three.mjs';
import {createMizuchiModel} from './mizuchi-3d.mjs?v=mizuchiBoss1';
import {MIZUCHI_POOL,MIZUCHI_LOOK,streamY,streamZ,streamWidth} from './lakeside.mjs?v=mizuchiBoss1';

export function mizuchiBeat(seen,heard){
 if(seen)return [['蛟','……淵に近づくな。今は、この水を返すことはできぬ。']];
 return [
  ['緋月','……風がないのに、水面が揺れてる。何か、いる……？'],
  ['？？？','そこまでだ。'],
  ['緋月',heard?'……あなたが、蛟？':'……龍……？'],
  ['蛟','人の子よ。この淵の水に触れるな。'],
  ['緋月','湖の水が減って、里の人たちが困ってるんだ。'],
  ['蛟','……今は、この水を返すことはできぬ。']
 ];
}
export function mizuchiShot(hero,height,aspect,fov){
 const {x,z}=MIZUCHI_POOL,y=streamY(x);
 const portrait=aspect<.8,ex=x-.22,ez=z+(portrait?10.5:8.6);
 return {eye:[ex,Math.max(y+(portrait?4.8:3.75),height(ex,ez)+.96),ez],focus:[x,y+1.05,z+1.15],fov:portrait?Math.max(fov,53):Math.max(fov,43)};
}
const ease=(v)=>{const x=Math.min(1,Math.max(0,v));return x*x*(3-2*x);};
// The fight is still in the same pool, but a slightly oblique view makes
// the sword's path readable. Interpolate the angle through each attack.
export function mizuchiBattleShot(hero,height,aspect,fov,mode,progress){
 const {x,z}=MIZUCHI_POOL,y=streamY(x),portrait=aspect<.8;
 const beat=mode==='attack'?Math.sin(Math.PI*Math.max(0,Math.min(1,progress)))**2:0;
 const ex=x+.78+beat*.28,ez=z+(portrait?10.9:8.8);
 return {eye:[ex,Math.max(y+(portrait?4.65:3.60),height(ex,ez)+.96),ez],
  focus:[x+.06,y+1.05,z+1.25],fov:portrait?Math.max(fov,54)-beat*1.2:Math.max(fov,45)-beat*2.4};
}
export function mizuchiReveal(seen,elapsedMs,reduced=false){
 return !seen?0:reduced?1:ease((elapsedMs-180)/1150);
}

// A narrow natural spring follows the same irregular rock bank that the
// terrain renders. The streaks descend and disappear into the actual pool.
function poolSpring(group,height,water){
 const x=MIZUCHI_POOL.x-2.15,bank=streamZ(x)-streamWidth(x);
 const point=(t,side=0)=>{
  const xx=x+.25*Math.sin(t*1.9)+side*(.20+.08*t+.033*Math.sin(t*10)),zz=bank-1.52+t*1.86;
  return [xx,Math.max(water+.018,height(xx,zz)+.035),zz];
 };
 const pos=[],colors=[],tone=new T.Color();
 for(let i=0;i<24;i++)for(let j=0;j<4;j++){
  const a=i/24,b=(i+1)/24,u=j/2-1,v=(j+1)/2-1;
  const corners=[point(a,u),point(a,v),point(b,v),point(b,u)];
  for(const k of [0,1,2,0,2,3]){
   const c=corners[k];pos.push(...c);
   tone.setHex(j===0||j===3?0x7ca7a8:0xa0c8c3).multiplyScalar(.85+.15*Math.sin(i*.49+j*.8)**2);
   colors.push(tone.r,tone.g,tone.b);
  }
 }
 const mesh=new T.BufferGeometry();mesh.setAttribute('position',new T.Float32BufferAttribute(pos,3));mesh.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const fall=new T.Mesh(mesh,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.85,depthWrite:false}));
 fall.name='mizuchi-pool-spring';group.add(fall);
 const moving=new T.BufferGeometry(),data=new T.BufferAttribute(new Float32Array(10*6),3);data.setUsage(T.DynamicDrawUsage);moving.setAttribute('position',data);
 const streaks=new T.LineSegments(moving,new T.LineBasicMaterial({color:0xe0f4dc,transparent:true,opacity:.5,depthWrite:false}));streaks.frustumCulled=false;group.add(streaks);
 const [bx,,bz]=point(1),foam=new T.Mesh(new T.RingGeometry(.79,1,24),new T.MeshBasicMaterial({color:0xd4e8d1,transparent:true,opacity:.3,side:T.DoubleSide,depthWrite:false}));foam.rotation.x=-Math.PI/2;foam.position.set(bx,water+.036,bz+.11);group.add(foam);
 return (t,reduce)=>{
  for(let i=0;i<10;i++){const f=((reduce?1:t)*.65+i*.137)%1,a=point(f,Math.sin(i*2.31)*.72),b=point(Math.min(1,f+.075),Math.sin(i*2.31)*.72);
   data.setXYZ(i*2,a[0],a[1]+.025,a[2]);data.setXYZ(i*2+1,b[0],b[1]+.025,b[2]);}
  data.needsUpdate=true;foam.scale.set(.36+.13*Math.sin(t*2.2)**2,.24+.12*Math.sin(t*1.8)**2,1);
 };
}

// The encounter and boss combat share the same articulated 3D asset.
export function mountMizuchiPool(scene,height,soft=false){
 const {x,z}=MIZUCHI_POOL,y=streamY(x),group=new T.Group();group.name='mizuchi-pool-presence';scene.add(group);
 const spring=poolSpring(group,height,y);
 const shadowShape=new T.Shape();
 const outline=[[-1.85,-.28],[-1.15,-.93],[.04,-.90],[1.25,-.52],[1.8,-.13],[2.03,.35],[1.52,.84],[.8,.64],[.21,.29],[-.70,.52],[-1.51,.57]];
 shadowShape.moveTo(...outline[0]);for(let i=1;i<outline.length;i++)shadowShape.lineTo(...outline[i]);shadowShape.closePath();
 const shadow=new T.Mesh(new T.ShapeGeometry(shadowShape),new T.MeshBasicMaterial({color:0x164b50,transparent:true,opacity:.21,depthWrite:false,side:T.DoubleSide}));
 shadow.rotation.x=-Math.PI/2;shadow.position.set(x,y+.025,z);group.add(shadow);
 const rings=Array.from({length:3},(_,i)=>{
  const ring=new T.Mesh(new T.RingGeometry(.96,1,48),new T.MeshBasicMaterial({color:0xc4e4d3,transparent:true,depthWrite:false,side:T.DoubleSide,opacity:0}));
  ring.rotation.x=-Math.PI/2;ring.position.set(x-.16,y+.031+i*.002,z-.08);group.add(ring);return ring;
 });
 let model=null;
 function prepare(){
  if(model)return;
  model=createMizuchiModel({scale:.92,soft,formId:3});
  model.root.visible=false;group.add(model.root);
 }
 function update(t,hero,reveal=0,reduce=false){
  if(!hero)return;
  const near=Math.hypot(hero.x-x,hero.z-z)<11;
  group.visible=near;
  if(!near)return;
  prepare();
  const time=reduce?1.0:t;spring(time,reduce);
  shadow.rotation.z=.06*Math.sin(time*.55);shadow.scale.set(1+.035*Math.sin(time*.7),1,1);
  shadow.material.opacity=.11+(1-reveal)*(.07+.045*Math.sin(time*.71));
  shadow.visible=true;
  rings.forEach((ring,i)=>{
   const p=(time*.39+i/3)%1,r=.25+p*2.56;
   ring.scale.set(r,.69*r,1);
   ring.material.opacity=(1-p)*(.13+.15*Math.sin(Math.PI*p)+.22*(reveal>0&&reveal<1?1:0));
  });
  if(model){
   const yaw=Math.atan2(hero.x-x,hero.z-z);
   model.root.rotation.y=yaw;model.root.position.set(x-Math.cos(yaw)*.39,y-.08-(1-reveal)*2.56,z+Math.sin(yaw)*.39);
   model.update({time,reveal,lift:0,mode:'idle'});
  }
 }
 group.visible=false;
 return {update};
}
