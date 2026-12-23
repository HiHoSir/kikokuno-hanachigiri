import * as T from './assets/three.mjs';
import {celMaterial} from './toon.mjs';
// Small fired-clay bell: flared skirt, hollow rim, cord loop and clapper.
export function createClayBell(){
 const root=new T.Group();root.name='offering-clay-bell';
 const bell=new T.Group(),clay=celMaterial({color:0xb4764e,side:T.DoubleSide}),edge=celMaterial({color:0x865137}),cord=celMaterial({color:0x8a653d});
 const profile=[[.04,.33],[.072,.32],[.105,.26],[.115,.12],[.152,.04],[.154,0],[.132,0],[.129,.046],[.098,.13],[.087,.25],[.057,.30]];
 const shell=new T.Mesh(new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),22),clay);
 bell.add(shell);
 const ring=new T.Mesh(new T.TorusGeometry(.043,.012,8,18),cord);ring.position.y=.368;bell.add(ring);
 const rim=new T.Mesh(new T.TorusGeometry(.144,.008,6,24),edge);rim.rotation.x=Math.PI/2;rim.position.y=.025;bell.add(rim);
 const clapper=new T.Mesh(new T.SphereGeometry(.034,10,8),edge);clapper.position.y=.052;bell.add(clapper);
 // Subtle impressed flower shapes, baked in rather than floating symbols.
 const motif=new T.Mesh(new T.SphereGeometry(.012,6,4),edge);
 for(let j=0;j<5;j++){const o=motif.clone(),a=j*Math.PI*2/5;o.position.set(Math.sin(a)*.027,.18+Math.cos(a)*.027,.116);o.scale.set(1,.85,.5);bell.add(o);}
 bell.position.y=-.34;root.add(bell);
 root.userData.ring=age=>{root.rotation.z=age>=0&&age<1.3?Math.sin(age*19)*.25*Math.exp(-age*2.9):0;};
 return root;
}
