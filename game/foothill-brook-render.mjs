import {regionalWaterQuad} from './sawane-regional-water.mjs?v=waterSky1';
import {waterFinish} from './nature-polish.mjs?v=waterSky1';
import * as T from './assets/three.mjs';
import {createRegionalWater,paintRegionalDepth,updateRegionalWater,mountSubmergedStones} from './sawane-water-surface.mjs?v=waterPresence1';
import {fieldBrook,fieldShore,fieldGround,fieldGrid} from './northeast-field.mjs?v=inspectReach1';
import {face,geometryFor} from './ink-props.mjs?v=rockPaint1';

export function addFieldBrook(scene,ink,soft,atmosphere){
 const regional=ink&&!soft&&Boolean(scene.userData.sawaneRegional);
 const data={p:[],c:[]},material=createRegionalWater('brook',scene.children.find(o=>o.isDirectionalLight)?.position,{clearShallows:true,springClarity:true,flowAxis:'z'});
 const depth=(x,z,y=fieldBrook(x,z).y)=>Math.max(0,y-fieldGround(x,z,fieldGrid(soft)));
 const strip=(x,z)=>[x,fieldBrook(x,z).y,z];
 const color=(a,b)=>new T.Color(a).lerp(new T.Color(b),.6);
 const depthAt=(x,z)=>{
  const w=fieldBrook(x,z);
  return [depth(x,z),.98+.05*Math.sin(z*.94+x*.51)];
 };
 for(let z=-14.4;z<14.2;z+=.21){
  const h=z+.21,a=fieldBrook(0,z),b=fieldBrook(0,h);
  if(!a.active||!b.active||z>fieldShore(a.center)+.27)continue;
  for(let q=0;q<6;q++){
   const u=-1.10+q*2.2/6,v=u+2.2/6;
   const p=strip(a.center+a.width*u,z),r=strip(a.center+a.width*v,z),s=strip(b.center+b.width*v,h),t=strip(b.center+b.width*u,h);
   const ford=(a.ford+b.ford)*.5;
   const c=color(ink?0x52776a:0x47817d,0x9bb9a0).lerp(new T.Color(0x93a780),ford*.48)
    .multiplyScalar(.90+.115*Math.sin(z*2.4+q*.8)**2+.035*Math.sin(z*6.5-q));
   if(regional)regionalWaterQuad(data,[p,t,s,r],'brook',depthAt);
   else {face(data,p,t,s,c);face(data,p,s,r,c);}
  }
 }
 const river=waterFinish(new T.Mesh(geometryFor(data),material),'brook',depth);river.name='foothill-brook';river.renderOrder=-1;paintRegionalDepth(river);scene.add(river);
 mountSubmergedStones(scene,{bounds:[-14,8,-14.4,13.6],spacing:.58,bed:(x,z)=>fieldGround(x,z,fieldGrid(soft)),water:(x,z)=>{const w=fieldBrook(x,z);return w.active&&Math.abs(x-w.center)<w.width*.93?w.y:NaN;}},soft,'foothill-submerged-shallows');

 const count=soft?24:43,strokes=new Float32Array(count*9);
 const positions=new T.BufferAttribute(strokes,3).setUsage(T.DynamicDrawUsage);
 const g=new T.BufferGeometry();g.setAttribute('position',positions);
 const gleams=new T.Mesh(g,new T.MeshBasicMaterial({color:regional?0xe1ebcc:0xd5e2c9,side:T.DoubleSide,transparent:true,opacity:regional?.36:.42,depthWrite:false}));
 gleams.name='moving-brook-gleams';gleams.frustumCulled=false;scene.add(gleams);
 const rings=new T.Group(),ringMaterial=new T.MeshBasicMaterial({color:0xdbeacb,transparent:true,opacity:.44,depthWrite:false,side:T.DoubleSide});
 for(let i=0;i<2;i++){
  const r=new T.Mesh(new T.RingGeometry(.17,.189,22),ringMaterial.clone());r.rotation.x=-Math.PI*.5;rings.add(r);
 }
 rings.visible=false;scene.add(rings);
 let last=-1,prev=null,travel=0,stepAt=-4,from=null;
 function update(t,player){
  if(last>=0&&Math.abs(t-last)<.043)return;
  last=t;updateRegionalWater(material,t,true);
  for(let i=0;i<count;i++){
   const z=-14+((i*3.733+t*(.49+(i%7)*.025))%26.2),a=fieldBrook(0,z),k=((i*17)%29)/28-.5;
   const x=a.center+k*a.width*1.56,w=.014+.024*(i%4)/3,y=a.y+.014,s=.16+.27*(i%7)/6;
   positions.setXYZ(i*3,x-w,y,z);positions.setXYZ(i*3+1,x+w,y,z+.034);positions.setXYZ(i*3+2,x+.031*Math.cos(z),fieldBrook(0,z+s).y+.018,z+s);
  }
  positions.needsUpdate=true;
  const water=player&&fieldBrook(player.x,player.z);
  if(water?.shallow&&prev&&atmosphere){
   travel+=Math.hypot(player.x-prev.x,player.z-prev.z);
   if(travel>=.23){from={...player,y:water.y};travel=0;stepAt=t;}
  }else travel=0;
  if(t-stepAt<.58&&from){
   rings.visible=true;rings.position.set(from.x,from.y+.018,from.z);
   rings.children.forEach((r,i)=>{r.position.y=.002*i;r.scale.setScalar(.68+(t-stepAt)*(1.7+i));r.material.opacity=(1-(t-stepAt)/.58)*(.50-.14*i);});
  }else rings.visible=false;
  prev=player?{x:player.x,z:player.z}:null;
 }
 update(0);
 return {update};
}

export function addOldRoadPuddle(scene,height){
 const x=-4.08,z=17.14,h=height(x,z),shape={p:[],c:[]};
 for(let i=0;i<18;i++){
  const point=j=>{const a=j/18*Math.PI*2,r=1+.11*Math.cos(3*a+.45);
   const X=x+.57*r*Math.cos(a),Z=z+.34*r*Math.sin(a);
   return [X,height(X,Z)+.014,Z];};
  face(shape,[x,h+.017,z],point(i),point(i+1),new T.Color(i%3===0?0x809883:0x839c86));
 }
 const puddle=new T.Mesh(geometryFor(shape),new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.87}));
 puddle.name='old-road-puddle';scene.add(puddle);
 const ripple=new T.Mesh(new T.RingGeometry(.17,.185,18),new T.MeshBasicMaterial({color:0xd0e0b9,transparent:true,opacity:.5,depthWrite:false,side:T.DoubleSide}));
 ripple.rotation.x=-Math.PI/2;ripple.position.set(x,h+.032,z);scene.add(ripple);
 return t=>{const u=(t*.77)%1; ripple.scale.set(1.0+1.8*u,.58+1.06*u,1);ripple.material.opacity=.56*(1-u);};
}
