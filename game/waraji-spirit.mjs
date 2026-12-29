// Authored woven straw geometry: the pair travels together as one little yokai.
// The woven soles, braided straps and independent legs are actual 3D surfaces.
import * as T from './assets/three.mjs';
import {celMaterial} from './toon.mjs';
import {mergeGeometries} from './assets/gltf/BufferGeometryUtils.mjs';
import {makeContactShadow,placeContactShadow} from './contact-light.mjs';
export function createWarajiSpirit({soft=false}={}){
 const root=new T.Group();root.name='opponent-warajiSpirit';
 const shadow=makeContactShadow(.54,.30,soft),rig=new T.Group();root.add(shadow,rig);
 const straw=[0xb18a4e,0xc59d5c,0xa17b43,0xd6ae65,0xa88149],materials=straw.map(color=>celMaterial({color}));
 const dark=celMaterial({color:0x3c251b}),cream=celMaterial({color:0xffedbf}),iris=celMaterial({color:0x704124}),tongue=celMaterial({color:0xb65842});
 const allMaterials=[...materials,dark,cream,iris,tongue];const moving=[];
 const ellipsoid=(p,x,y,z,sx,sy,sz,mat,rx=0,rz=0)=>{
  const mesh=new T.Mesh(new T.SphereGeometry(1,12,8),mat);mesh.position.set(x,y,z);mesh.scale.set(sx,sy,sz);mesh.rotation.set(rx,0,rz);p.add(mesh);return mesh;
 };
 const tube=(p,pts,r,mat,closed=false,steps=24)=>{
  const curve=new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v)),closed,'centripetal');
  const m=new T.Mesh(new T.TubeGeometry(curve,steps,r,6,closed),mat);p.add(m);return m;
 };
 // Merge each fixed pose by material to keep draw calls low on mobile.
 function compact(group){
  const map=new Map();
  for(const mesh of group.children.filter(c=>c.isMesh)){mesh.updateMatrix();const g=mesh.geometry.clone().applyMatrix4(mesh.matrix);if(!map.has(mesh.material))map.set(mesh.material,[]);map.get(mesh.material).push(g);mesh.geometry.dispose();group.remove(mesh);}
  for(const [mat,geos] of map){const geo=mergeGeometries(geos);geos.forEach(g=>g.dispose());const m=new T.Mesh(geo,mat);m.userData.inkForm=2;group.add(m);}
 }
 function sandal(x,scale,offset){
  const bodyGroup=new T.Group();bodyGroup.position.set(x,.30,0);bodyGroup.scale.setScalar(scale);rig.add(bodyGroup);
  const body=new T.Group();bodyGroup.add(body);
  const yy=t=>.48+.50*Math.sin(t),xx=t=>(.255+.052*Math.sin(t))*Math.cos(t);
  // A round-edged straw sole, woven across the front and back, not a slab.
  ellipsoid(body,0,.48,0,.30,.53,.11,materials[2]);
  for(let i=0;i<19;i++){
   const y=.045+i*.049,t=(y-.49)/.51,w=.30*Math.sqrt(Math.max(.035,1-t*t))*(1+.16*t);
   for(const side of [-1,1])for(let j=0;j<2;j++){
    const pts=Array.from({length:13},(_,k)=>{const u=k/12,v=(2*u-1)*w;return [v,y+.013*Math.sin(u*8*Math.PI+j*Math.PI+i*.8)+j*.018,side*(.055+.070*Math.sqrt(Math.max(0,1-(v/(w+.01))**2)))];});
    tube(body,pts,.018,materials[(i+j+side+5)%5],false,16);
   }
  }
  for(let j=0;j<3;j++)tube(body,Array.from({length:64},(_,i)=>{
   const t=2*Math.PI*i/64,rad=.018*Math.cos(t*15+j*2*Math.PI/3);
   return [xx(t)+rad*Math.cos(t),yy(t)+rad*Math.sin(t),.065+.025*Math.sin(t*15+j*2*Math.PI/3)];
  }),.027,materials[(j+1)%5],true,64);
  for(const sign of [-1,1])for(let j=0;j<3;j++){
   const pts=Array.from({length:25},(_,i)=>{const t=i/24,angle=t*Math.PI*6+j*2*Math.PI/3;return [sign*(.018+.235*t)+.012*Math.cos(angle),.21+.45*t+.012*Math.sin(angle),.15+.021*Math.sin(Math.PI*t)+.011*Math.sin(angle)];});
   tube(body,pts,.023,materials[j+1],false,24);
  }
  ellipsoid(body,0,.22,.16,.073,.05,.044,materials[3],0,.35);
  for(const sign of [-1,1])for(let j=0;j<3;j++)tube(body,[[sign*.012,.95,j*.018],[sign*.11,1.05,.015+j*.012],[sign*.26,1.10,.028],[sign*.36,1.04,.055],[sign*.41,1.02+j*.022,.08]],.012,materials[j+1],false,28);
  ellipsoid(body,0,.977,.073,.085,.055,.054,materials[3]);
  for(const sign of [-1,1]){
   ellipsoid(body,sign*.116,.56,.132,.076,.045,.017,cream,0,sign*.15);
   ellipsoid(body,sign*.110,.558,.149,.028,.034,.013,iris);
   ellipsoid(body,sign*.107,.558,.162,.013,.024,.006,dark);
   ellipsoid(body,sign*.117,.572,.165,.008,.009,.006,cream);
   tube(body,[[sign*.042,.594,.147],[sign*.108,.607,.15],[sign*.195,.576,.13]],.012,dark,false,12);
  }
  ellipsoid(body,0,.428,.145,.094,.051,.017,dark,0,.07);
  ellipsoid(body,.01,.413,.16,.046,.018,.006,tongue);
  compact(body);
  const legs=[];
  for(const sign of [-1,1]){
   const leg=new T.Group();leg.name=offset===0&&sign===-1?'waraji-left-leg':'waraji-leg';leg.position.set(sign*.112,.04,0);bodyGroup.add(leg);
   tube(leg,[[0,0,0],[sign*.045,-.11,.015],[sign*.047,-.23,.03]],.049,materials[3],false,12);
   ellipsoid(leg,sign*.045,-.26,.067,.079,.048,.105,materials[3]);
   for(let n=0;n<3;n++)ellipsoid(leg,sign*.045+(n-1)*.044,-.245,.143,.028,.029,.032,materials[3]);
   for(let j=0;j<2;j++)tube(leg,Array.from({length:17},(_,i)=>{const a=2*Math.PI*i/16;return [sign*.045+.052*Math.cos(a),-.19+j*.026,.03+.052*Math.sin(a)];}),.011,materials[1],true,16);
   compact(leg);legs.push(leg);
  }
  moving.push({group:bodyGroup,body,legs,offset,scale});
 }
 sandal(-.27,1,0);sandal(.35,.73,1.5);
 let disposed=false;
 function update({time=0,reveal=1,lift=0,squash=0,flash=0,groundHeight,motion}={}){
  if(disposed)return;root.visible=reveal>.02;const phase=motion?.mode==='enemy'&&!motion.reduced?(motion.elapsed??0)/140:motion?.reduced?0:time*3.4;
  rig.position.y=lift;rig.scale.set(1+squash*.1,1-squash*.25,1);
  for(const {group,body,legs,offset,scale} of moving){
   const t=phase+offset;group.position.y=.30*scale+.036*Math.abs(Math.sin(t));body.rotation.z=.065*Math.sin(t);
   body.rotation.y=.11*Math.cos(t*.67);
   legs.forEach((leg,i)=>{leg.rotation.x=.37*Math.sin(t+i*Math.PI);leg.rotation.z=.12*Math.sin(t+i*Math.PI);});
  }
  placeContactShadow(shadow,root.position.x,root.position.z,root.position.y,groundHeight,true);
  shadow.material.opacity=shadow.userData.contact.baseOpacity*reveal/(1+3*lift);
 }
 update();
 return {root,modelId:'warajiSpirit',update,faceOpponent(target){root.rotation.y=Math.atan2(target.x-root.position.x,target.z-root.position.z);shadow.rotation.y=-root.rotation.y;},dispose(){if(disposed)return;disposed=true;root.traverse(n=>n.geometry?.dispose());allMaterials.forEach(m=>m.dispose());shadow.material.dispose();root.clear();}};
}
