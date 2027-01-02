// Authored woven straw geometry: the pair travels together as one little yokai.
// The woven soles, braided straps and independent legs are actual 3D surfaces.
import * as T from './assets/three.mjs';
import {celMaterial} from './toon.mjs';
import {mergeGeometries,mergeVertices} from './assets/gltf/BufferGeometryUtils.mjs';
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
  const m=new T.Mesh(new T.TubeGeometry(curve,steps,r,4,closed),mat);p.add(m);return m;
 };
 // Merge each fixed pose by material to keep draw calls low on mobile.
 function compact(group){
  const map=new Map();
  for(const mesh of group.children.filter(c=>c.isMesh)){mesh.updateMatrix();const g=(mesh.geometry.index?mesh.geometry.clone():mergeVertices(mesh.geometry)).applyMatrix4(mesh.matrix);if(!map.has(mesh.material))map.set(mesh.material,[]);map.get(mesh.material).push(g);mesh.geometry.dispose();group.remove(mesh);}
  for(const [mat,geos] of map){const geo=mergeGeometries(geos);geos.forEach(g=>g.dispose());const m=new T.Mesh(geo,mat);m.userData.inkForm=2;group.add(m);}
 }
 function sandal(x,scale,offset){
  const bodyGroup=new T.Group();bodyGroup.position.set(x,.30,0);bodyGroup.scale.setScalar(scale);rig.add(bodyGroup);
  const body=new T.Group();bodyGroup.add(body);
  // Upright sandal: broad-toed upper end, narrower heel and a gently
  // tapered waist. The straps originate at the toe, not at the heel.
  // Preserve the pair and the same feet/rig anchors and overall height.
  const width=y=>{
   const t=(y-.49)/.51;
   return .29*Math.sqrt(Math.max(.025,1-t*t))*(1+.25*t-.085*Math.exp(-(((t+.38)/.27)**2)));
  };
  const contour=Array.from({length:56},(_,i)=>{
   const t=i/56*2*Math.PI,y=.48+.51*Math.sin(t);
   return [Math.sign(Math.cos(t))*width(y),y];
  });
  const shape=new T.Shape(contour.map(([x,y])=>new T.Vector2(x,y)));
  const sole=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.13,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.024,bevelThickness:.025,curveSegments:8}),materials[2]);
  sole.position.z=-.065;body.add(sole);
  // Under/over rows follow the sole shape. Long warp bands anchor each
  // row to a continuous weave; neither loose rungs nor stacked spheres.
  for(let i=0;i<21;i++){
   const y=.025+i*.045,w=width(y);
   for(const side of [-1,1])for(let j=0;j<2;j++){
    const pts=Array.from({length:17},(_,k)=>{
     const u=k/16,v=(2*u-1)*w;
     const ripple=.008*Math.cos((v/.055)*Math.PI+i*Math.PI);
     return [v,y+j*.018+.003*Math.sin(i*1.6+u*5),side*(.097+ripple-.015*Math.abs(2*u-1)**5)];
    });
    tube(body,pts,.012,materials[(i+j+side+5)%5],false,12);
   }
  }
  for(const side of [-1,1])for(let j=-3;j<=3;j++){
   const pts=Array.from({length:39},(_,i)=>{
    const y=.048+i*.0238,x=width(y)*j*.259;
    return [x,y,side*(.110+.007*Math.cos(((y-.025)/.045)*Math.PI+j*Math.PI))];
   });
   tube(body,pts,.010,materials[(j+9)%5],false,32);
  }
  // Each side of the sole has a wrapped edge. Small offset rings and
  // alternating stitches continue the weave onto the side and back.
  for(const side of [-1,1])for(let j=0;j<3;j++)tube(body,Array.from({length:84},(_,i)=>{
   const t=i/84*2*Math.PI,y=.48+.51*Math.sin(t),x=Math.sign(Math.cos(t))*width(y);
   const rad=.011*Math.cos(t*22+j*2*Math.PI/3);
   return [x+rad*Math.cos(t),y+rad*Math.sin(t),side*(.074+.014*Math.sin(t*22+j*2*Math.PI/3))];
  }),.018,materials[(j+1)%5],true,64);
  for(let i=0;i<42;i++){
   const t=i/42*2*Math.PI,y=.48+.51*Math.sin(t),x=Math.sign(Math.cos(t))*width(y),dx=.012*Math.cos(t),dy=.012*Math.sin(t);
   tube(body,[[x,y,-.073],[x+dx,y+dy,-.035],[x+dx*1.5,y+dy*1.5,.025],[x,y,.078]],.009,materials[(i+2)%5],false,6);
  }
  for(const sign of [-1,1])for(let j=0;j<3;j++){
    const pts=Array.from({length:29},(_,i)=>{
     const t=i/28,angle=t*Math.PI*9+j*2*Math.PI/3;
     return [sign*(.018+.205*Math.sin(t*Math.PI*.52))+.010*Math.cos(angle),.89-.48*t+.008*Math.sin(angle),.125+.071*Math.sin(t*Math.PI)+.008*Math.sin(angle)];
    });
    tube(body,pts,.017,materials[j+1],false,28);
  }
  ellipsoid(body,0,.89,.143,.062,.036,.033,materials[3],0,.35);
  for(const sign of [-1,1])for(let j=0;j<3;j++)tube(body,[[sign*.012,.95,j*.013],[sign*.11,1.05,.015+j*.012],[sign*.26,1.10,.028],[sign*.36,1.04,.055],[sign*.41,1.02+j*.022,.08]],.010,materials[j+1],false,28);
  // Expressive openings nestled under the rope edges; leave the actual
  // weave visible between eyebrows, eyes and a small curved smile.
  for(const sign of [-1,1]){
   ellipsoid(body,sign*.093,.59,.123,.060,.039,.014,cream,0,sign*.10);
   ellipsoid(body,sign*.089,.589,.136,.023,.027,.012,iris);
   ellipsoid(body,sign*.087,.588,.147,.014,.020,.006,dark);
   ellipsoid(body,sign*.095,.599,.152,.008,.009,.006,cream);
   tube(body,[[sign*.036,.637,.129],[sign*.09,.642,.145],[sign*.148,.624,.136]],.010,dark,false,12);
  }
  tube(body,[[-.078,.45,.124],[-.043,.416,.13],[.012,.408,.134],[.058,.420,.13],[.09,.46,.124]],.014,dark,false,14);
  ellipsoid(body,.012,.423,.125,.052,.025,.011,dark,0,.05);
  ellipsoid(body,.011,.411,.14,.023,.009,.004,tongue);
  compact(body);
  const legs=[];
  for(const sign of [-1,1]){
   const leg=new T.Group();leg.name=offset===0&&sign===-1?'waraji-left-leg':'waraji-leg';leg.position.set(sign*.112,.04,0);bodyGroup.add(leg);
   tube(leg,[[0,0,0],[sign*.045,-.11,.015],[sign*.047,-.23,.03]],.049,materials[3],false,12);
   ellipsoid(leg,sign*.045,-.253,.067,.079,.045,.107,materials[3]);
   for(let n=0;n<3;n++)tube(leg,[[sign*.045-.06,-.25,.055+n*.028],[sign*.045,-.205,.062+n*.028],[sign*.045+.06,-.25,.055+n*.028]],.009,materials[(n+1)%5],false,10);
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
