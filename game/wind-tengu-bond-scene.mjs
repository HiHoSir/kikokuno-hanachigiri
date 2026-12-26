import * as T from './assets/three.mjs';
import {celActor} from './character-cel.mjs';
import {loadLakeResidentModel} from './lake-residents.mjs?v=windVillage1';
import {makeContactShadow,placeContactShadow} from './contact-light.mjs';
// Paper diamond kite and its bamboo spine, original small prop. Existing children
// are only mounted during the requested cutaway, never persistent duplicate NPCs.
export function makeWindKite(){
 const root=new T.Group();root.name='wind-paper-kite';
 const geom=new T.BufferGeometry();
 geom.setAttribute('position',new T.Float32BufferAttribute([0,.46,0,-.33,.06,.045,0,-.51,0,0,.46,0,0,-.51,0,.33,.06,.045],3));
 geom.computeVertexNormals();
 const mat=new T.MeshBasicMaterial({color:0xe5c49b,side:T.DoubleSide});root.add(new T.Mesh(geom,mat));
 const lineMat=new T.LineBasicMaterial({color:0x86583a});
 const lines=new T.BufferGeometry().setFromPoints([new T.Vector3(0,.46,.008),new T.Vector3(0,-.51,.008),new T.Vector3(-.33,.06,.053),new T.Vector3(.33,.06,.053)]);
 root.add(new T.LineSegments(lines,lineMat));
 const tail=new T.BufferGeometry();tail.setAttribute('position',new T.Float32BufferAttribute(new Array(18).fill(0),3));const ribbon=new T.Line(tail,new T.LineBasicMaterial({color:0xaf4c37}));root.add(ribbon);
 return {root,update(p,base,time){root.position.set(p.x,base+p.y,p.z);root.rotation.set(-.35,.25+p.yaw,.14*Math.sin(time*3));const a=tail.attributes.position;for(let i=0;i<6;i++)a.setXYZ(i,.08*Math.sin(time*4+i*.85)*i/5,-.51-i*.13,.045*i);a.needsUpdate=true;tail.computeBoundingSphere();},dispose(){root.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});root.removeFromParent();}};
}
export function mountWindBondScene(scene,points,height,soft){
 const kite=makeWindKite(),children=new T.Group();children.visible=false;scene.add(kite.root,children);
 const stringGeo=new T.BufferGeometry();stringGeo.setAttribute('position',new T.Float32BufferAttribute(new Array(9).fill(0),3));const string=new T.Line(stringGeo,new T.LineBasicMaterial({color:0x8c7153}));string.frustumCulled=false;children.add(string);kite.root.visible=false;
 let disposed=false,count=0;
 const loaded=Promise.allSettled(points.map(async(p,i)=>{
  const {geometry,texture}=await loadLakeResidentModel({asset:i?'errand-girl':'shore-boy'},false);
  if(disposed){geometry.dispose();texture?.dispose();return;}
  const actor=celActor(geometry,3,soft,null,texture),y=height(p.x,p.z);
  actor.position.set(p.x,y,p.z);actor.rotation.y=i?-1.07:.8;actor.name=i?'wind-bond-girl':'wind-bond-boy';
  const sh=makeContactShadow(.19,.12,soft);placeContactShadow(sh,p.x,p.z,y,height);children.add(actor,sh);count++;
 }));
 return {kite,children,loaded,updateString(p,base){const h=points[0],attr=stringGeo.attributes.position,y=height(h.x,h.z)+.55;attr.setXYZ(0,h.x+.19,y,h.z);attr.setXYZ(1,(h.x+p.x)/2,(y+base+p.y)/2-.11,(h.z+p.z)/2);attr.setXYZ(2,p.x,base+p.y-.38,p.z);attr.needsUpdate=true;},get count(){return count;},dispose(){disposed=true;kite.dispose();const geos=new Set(),mats=new Set(),textures=new Set();children.traverse(o=>{if(o.geometry)geos.add(o.geometry);if(o.material){mats.add(o.material);for(const v of Object.values(o.material.uniforms??{}))if(v?.value?.isTexture)textures.add(v.value);}});for(const g of geos)g.dispose();for(const m of mats)m.dispose();for(const t of textures)t.dispose();children.removeFromParent();}};
}
