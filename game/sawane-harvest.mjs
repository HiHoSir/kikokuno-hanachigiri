import * as T from './assets/three.mjs';
import {celMaterial} from './toon.mjs';
export const SAWANE_BASKET=Object.freeze({x:-1.82,z:-9.42,r:.16});
export function mountSawaneHarvest(scene,height){
 const fruit=scene.userData.sawaneHarvestFruit;if(!fruit)return null;
 const {x,z,r}=SAWANE_BASKET,y=height(x,z)+.018,root=new T.Group();
 root.name='sawane-harvest-basket';root.position.set(x,y,z);
 const weave=celMaterial({color:0x9b7c50,side:T.DoubleSide}),edge=celMaterial({color:0x755738}),inside=celMaterial({color:0x5c4c35});
 const body=new T.Mesh(new T.CylinderGeometry(r,.115,.25,16,1,true),weave);body.position.y=.14;root.add(body);
 const foot=new T.Mesh(new T.CylinderGeometry(.115,.11,.035,16),inside);foot.position.y=.035;root.add(foot);
 for(let i=0;i<5;i++){
  const ring=new T.Mesh(new T.TorusGeometry(.122+i*.009,.008,4,16),edge);ring.rotation.x=Math.PI/2;ring.position.y=.05+i*.052;root.add(ring);
 }
 // Closely braided rim: no floating prop or transparent cutout.
 const rim=new T.Mesh(new T.TorusGeometry(r,.014,5,20),edge);rim.rotation.x=Math.PI/2;rim.position.y=.265;root.add(rim);
 scene.add(root);
 const start=fruit.position.clone(),originalRotation=fruit.rotation.clone(),target=new T.Vector3(x,y+.15,z),delta=new T.Vector3(),release=new T.Vector3();
 let state='plant',releaseAt=0;
 return {root,fruit,get state(){return state;},reset(){state='plant';fruit.position.copy(start);fruit.rotation.copy(originalRotation);},update(hand,contact,workTime){
  if(state==='plant'&&contact&&hand.distanceTo(start)<.135){
   delta.subVectors(start,hand);state='held';
  }
  if(state==='held'){
   fruit.position.copy(hand).add(delta);fruit.rotation.x=.14;
   if(workTime>=3.78&&Math.hypot(fruit.position.x-x,fruit.position.z-z)<.20){
    release.copy(fruit.position);releaseAt=workTime;state='dropping';
   }
  }
  if(state==='dropping'){
   const t=Math.max(0,Math.min(1,(workTime-releaseAt)/.27));fruit.position.lerpVectors(release,target,t*t);fruit.rotation.x=.14+t*.68;
   if(t>=1)state='basket';
  }
 }};
}
