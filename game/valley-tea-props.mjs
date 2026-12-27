import * as T from './assets/three.mjs';
import {celMaterial} from './toon.mjs';
import {TEA,TRAIL_STONE} from './valley-tea.mjs?v=sawaneHouse1';
const clay=color=>celMaterial({color});
const point=(x,y,z)=>new T.Vector3(x,y,z);
function part(root,geometry,material,x,y,z){
 const mesh=new T.Mesh(geometry,material);mesh.position.set(x,y,z);root.add(mesh);return mesh;
}
function vessel(parent,x,z,scale,color){
 const root=new T.Group();root.position.set(x,0,z);parent.add(root);
 // Origin at the actual foot; 57 mm rim radius and 102 mm height match the rig.
 const shell=[[0,0],[.036,0],[.037,.012],[.048,.021],[.055,.064],[.057,.102],[.050,.102],[.043,.024],[0,.020]];
 const mesh=part(root,new T.LatheGeometry(shell.map(p=>new T.Vector2(...p)),24),clay(color),0,0,0);
 mesh.scale.setScalar(scale);
 const tea=part(root,new T.CylinderGeometry(.048*scale,.048*scale,.002,24),clay(0x8a9b50),0,.083*scale,0);
 return {root,tea};
}
export function buildTeaProps(scene,porch,ground){
 const tray=new T.Group();tray.name='veranda-tea-tray';tray.position.set(TEA.x,porch+.042,TEA.z);scene.add(tray);
 part(tray,new T.BoxGeometry(.54,.042,.31),clay(0x50372e),0,-.021,0);
 for(const z of [-.148,.148])part(tray,new T.BoxGeometry(.54,.02,.017),clay(0x8b5f46),0,.007,z);
 for(const x of [-.263,.263])part(tray,new T.BoxGeometry(.017,.02,.296),clay(0x8b5f46),x,.007,0);
 const white=vessel(tray,-.115,.070,1,0xf2e3bc);
 white.root.name='hizuki-yunomi';
 vessel(tray,.127,-.042,1,0xadb699);
 const steam=new T.Group();tray.add(steam);
 for(let i=0;i<2;i++){
  const curve=new T.CatmullRomCurve3([point(0,0,0),point(.016,.04,.005),point(-.016,.082,0),point(.007,.115,0)]);
  part(steam,new T.TubeGeometry(curve,9,.003,4,false),new T.MeshBasicMaterial({color:0xfff4d2,transparent:true,opacity:.33,depthWrite:false}),i?.127:-.115,.135,i?-.042:.070);
 }

 const stone=new T.Group();stone.name='old-waystone';
 stone.position.set(TRAIL_STONE.x,ground,TRAIL_STONE.z);stone.rotation.y=-.23;scene.add(stone);
 // Irregular top and bevel give the buried marker mass without treating it like a signpost.
 const profile=new T.Shape();
 profile.moveTo(-.245,-.05);profile.lineTo(-.225,.205);profile.lineTo(-.12,.31);
 profile.lineTo(.07,.335);profile.lineTo(.212,.24);profile.lineTo(.248,-.04);profile.closePath();
 const geom=new T.ExtrudeGeometry(profile,{depth:.19,bevelEnabled:true,bevelSegments:1,bevelSize:.046,bevelThickness:.034,steps:1,curveSegments:1});
 part(stone,geom,clay(0x767961),0,0,-.10);
 const moss=clay(0x52673d);
 for(const [x,y,z,a] of [[-.16,.267,.078,.074],[-.22,.184,.081,.055],[.019,.292,.131,.057],[.166,.092,.106,.066],[-.079,.025,.146,.081]]){
  const patch=part(stone,new T.IcosahedronGeometry(1,0),moss,x,y,z);
  patch.scale.set(a,a*.42,.027);
 }
 const incision=clay(0x42463a);
 for(const [dx,tilt,broken] of [[-.046,-.45,false],[.064,.58,true]]){
  const pts=[[0,0],[-.045,.04],[-.036,.091],[0,.119],[.035,.082],[.041,.035],[0,0]];
  if(broken)pts.splice(3,1,[-.011,.098],[.004,.084],[.012,.11]);
  const trail=pts.map(([x,y])=>point(dx+x*Math.cos(tilt)-y*Math.sin(tilt),.113+x*Math.sin(tilt)+y*Math.cos(tilt),.094));
  part(stone,new T.TubeGeometry(new T.CatmullRomCurve3(trail),17,.007,4,false),incision,0,0,0);
 }
 return (t,held)=>{
  // A single cup stays in the tray coordinate frame even during pickup.
  const cup=white.root;
  if(held && held[3]>0)cup.position.set(held[0],held[1],held[2]).sub(tray.position);
  else cup.position.set(-.115,0,.070);
  cup.rotation.x=held?.[4]??0;
  white.tea.rotation.x=-cup.rotation.x;
  white.tea.scale.z=1/Math.cos(cup.rotation.x);
  const plume=steam.children[0];
  plume.position.x=cup.position.x;
  plume.position.z=cup.position.z+.102*Math.sin(cup.rotation.x);
  for(let i=0;i<steam.children.length;i++){
   const m=steam.children[i], phase=(t*.57+i*.46)%1;
   m.position.y=(i?0:cup.position.y)+.103+phase*.093;m.scale.setScalar(.7+phase*.4);m.rotation.y=.45*Math.sin(t+i);
   m.material.opacity=.32*Math.sin(Math.PI*phase)*(i?1:1-.88*(held?.[3]??0));
  }
 };
}
