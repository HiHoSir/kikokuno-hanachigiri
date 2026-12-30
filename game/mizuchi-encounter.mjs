import {createRegionalWater,updateRegionalWater} from './sawane-water-surface.mjs?v=waterPresence2';
import * as T from './assets/three.mjs';
import {createMizuchiModel} from './mizuchi-3d.mjs?v=contactGrade1';
import {MIZUCHI_POOL,MIZUCHI_LOOK,streamY,streamZ,streamWidth} from './lakeside.mjs?v=lakeInteriorFix1';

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
export function mizuchiReveal(seen,elapsedMs,reduced=false){
 return !seen?0:reduced?1:ease((elapsedMs-180)/1150);
}

// A narrow natural spring follows the same irregular rock bank that the
// terrain renders. The streaks descend and disappear into the actual pool.
function poolSpring(group,height,water,soft=false){
 const x=MIZUCHI_POOL.x-2.15,bank=streamZ(x)-streamWidth(x);
 const point=(t,side=0)=>{
  const xx=x+.25*Math.sin(t*1.9)+side*(.20+.08*t+.033*Math.sin(t*10)),zz=bank-1.52+t*1.86;
  return [xx,Math.max(water+.018,height(xx,zz)+.035),zz];
 };
 const pos=[],colors=[],uv=[],tone=new T.Color();
 for(let i=0;i<24;i++)for(let j=0;j<4;j++){
  const a=i/24,b=(i+1)/24,u=j/2-1,v=(j+1)/2-1;
  const corners=[point(a,u),point(a,v),point(b,v),point(b,u)];
  for(const k of [0,1,2,0,2,3]){
   const c=corners[k];pos.push(...c);uv.push((k===0||k===3?j:j+1)/4,k<2?a:b);
   tone.setHex(j===0||j===3?0x7ca7a8:0xa0c8c3).multiplyScalar(.85+.15*Math.sin(i*.49+j*.8)**2);
   colors.push(tone.r,tone.g,tone.b);
  }
 }
 const mesh=new T.BufferGeometry();mesh.setAttribute('position',new T.Float32BufferAttribute(pos,3));mesh.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 mesh.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 const fall=new T.Mesh(mesh,createRegionalWater('spring'));
 fall.name='mizuchi-pool-spring';group.add(fall);
 // Impact foam fans out at the actual rock/water contact; small droplets
 // follow short falling arcs. One batched mesh for each, no particle objects.
 const [bx,,bz]=point(1),impactZ=bz+.10;
 const random=n=>{const q=Math.sin(n*78.233+37.719)*43758.5453;return q-Math.floor(q);};
 const batch=(name,count,color,opacity)=>{
  const g=new T.BufferGeometry(),attr=new T.BufferAttribute(new Float32Array(count*18),3);
  attr.setUsage(T.DynamicDrawUsage);g.setAttribute('position',attr);
  const m=new T.Mesh(g,new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,side:T.DoubleSide}));
  m.name=name;m.frustumCulled=false;m.renderOrder=3;group.add(m);
  return {attr,quad(i,a,b,c,d){
   for(const [j,v] of [a,b,c,a,c,d].entries())attr.setXYZ(i*6+j,...v);
  }};
 };
 const mistCount=soft?22:34,foamCount=soft?28:40;
 const spray=batch('mizuchi-spring-spray',mistCount,0xe1f2e9,.88);
 const foam=batch('mizuchi-impact-foam',foamCount,0xeaf5e9,.75);
 return (t,reduce)=>{
  const clock=reduce?1:t;updateRegionalWater(fall.material,clock);
  for(let i=0;i<mistCount;i++){
   const p=(clock*(.85+.60*random(i*7))+random(i*13+2))%1;
   const angle=(random(i*9+3)-.5)*Math.PI*1.50;
   const power=.15+.54*random(i*13+7),dirX=Math.sin(angle),dirZ=Math.cos(angle);
   const x=bx+(random(i*11+4)-.5)*.30+dirX*p*power;
   const z=impactZ+dirZ*p*power,y=water+.028+Math.sin(Math.PI*p)*(.085+.28*random(i*11+5));
   const width=(.012+.022*random(i*17+1))*Math.sin(Math.PI*p);
   const tail=.025+.063*Math.sin(Math.PI*p);
   spray.quad(i,[x-width,y,z],[x+width,y,z],[x+width*.22,y-tail,z-.035],[x-width*.22,y-tail,z-.035]);
  }
  for(let i=0;i<foamCount;i++){
   const p=(clock*(.40+.26*random(i*21+3))+random(i*17+4))%1;
   const a=(random(i*13+10)-.5)*Math.PI*1.55;
   const r=.09+p*(.37+.33*random(i*28+11)),len=(.05+.10*random(i*8+5))*Math.sin(Math.PI*p);
   const width=(.011+.024*random(i*8+6))*Math.sin(Math.PI*p);
   const pt=(offset,radius)=>[bx+Math.sin(a+offset)*radius,water+.042,impactZ+Math.cos(a+offset)*radius*.86];
   foam.quad(i,pt(-len/r,r),pt(len/r,r),pt(len/r,r+width),pt(-len/r,r+width));
  }
  spray.attr.needsUpdate=true;foam.attr.needsUpdate=true;
 };
}

// The encounter and boss combat share the same articulated 3D asset.
export function mountMizuchiPool(scene,height,soft=false){
 const {x,z}=MIZUCHI_POOL,y=streamY(x),group=new T.Group();group.name='mizuchi-pool-presence';scene.add(group);
 const spring=poolSpring(group,height,y,soft);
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
