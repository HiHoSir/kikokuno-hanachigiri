import * as T from './assets/three.mjs';
import {face,geometryFor,meshData} from './ink-props.mjs?v=rockPaint1';
import {shrineHeight,shrineShallowWidth,SHRINE_WATER} from './tenyo-sanctum.mjs?v=bridgeVillageSeparate1';
import {tenyoLightAt} from './tenyo-sacred.mjs?v=bridgeVillageSeparate1';
const TAU=Math.PI*2,C=n=>new T.Color(n);
const seed=(a,b)=>{const q=Math.sin(a*37.451+b*89.57)*43758.545;return q-Math.floor(q);};
export function makeSubmergedPebbles(scene,soft){
 const g=meshData(),step=soft?.27:.20;
 // Water-polished pebbles are embedded in the actual bed. Their irregular
 // silhouettes and scale taper toward the deep edges, not flat repeated tiles.
 let i=0;
 for(let zi=-8.5;zi<8.3;zi+=step)for(let xi=-3.25;xi<=3.25;xi+=step,i++){
  const x=xi+(seed(i,4)-.5)*step*.88,z=zi+(seed(i,6)-.5)*step*.88;
  const w=shrineShallowWidth(z),y=shrineHeight(x,z);
  if(y>-.042||y<-.71||Math.abs(x)>w+.42||seed(i,2)<.26)continue;
  const n=6+Math.floor(seed(i,19)*3),r=(.045+seed(i,1)*.106)*(seed(i,8)>.92?1.45:1);
  const rz=r*(.63+.53*seed(i,7)),angle=seed(i,9)*TAU,peak=Math.min(SHRINE_WATER-.015,y+.025+.02*seed(i,16));
  const col=C([0x9fae9d,0x778d85,0x758c87,0xb0ad96,0x657c77,0x8c9286][Math.floor(seed(i,10)*6)])
   .multiplyScalar((.84+.20*seed(i,11))*tenyoLightAt(x,z));
  const p=[],lower=[];
  for(let j=0;j<n;j++){
   const a=j/n*TAU+angle,k=.82+.27*seed(i,j+55),X=x+Math.cos(a)*r*k,Z=z+Math.sin(a)*rz*k;
   const floor=shrineHeight(X,Z);
   p.push([X,Math.min(SHRINE_WATER-.022,floor+.012),Z]);
   lower.push([X,floor-.012,Z]);
  }
  const midpoint=[x,peak,z];
  for(let j=0;j<n;j++){const k=(j+1)%n;
   face(g,p[j],midpoint,p[k],col.clone().multiplyScalar(.93+.11*seed(i,j+25)));
   face(g,p[j],p[k],lower[k],col.clone().multiplyScalar(.76));
   face(g,p[j],lower[k],lower[j],col.clone().multiplyScalar(.76));
  }
 }
 const bed=new T.Mesh(geometryFor(g),new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
 bed.name='tenyo-submerged-pebble-bed';scene.add(bed);return bed;
}
export function mountShallowRipples(scene){
 const group=new T.Group();group.name='tenyo-shallow-foot-ripples';scene.add(group);
 const rings=[];
 const geometry=new T.RingGeometry(.91,1,32,1,0,TAU*.88);geometry.rotateX(-Math.PI/2);
 for(let i=0;i<6;i++){
  const mat=new T.MeshBasicMaterial({color:0xe0f2e6,transparent:true,depthWrite:false,opacity:0,side:T.DoubleSide});
  const m=new T.Mesh(geometry,mat);m.visible=false;m.renderOrder=2;group.add(m);
  rings.push({m,born:-Infinity,x:0,z:0});
 }
 let prev=null,distance=0,tick=0,last=-1;
 return (t,p)=>{
  if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.z)){prev=null;return;}
  if(t<last){for(const r of rings){r.born=-Infinity;r.m.visible=false;}prev=null;distance=0;}
  last=t;
  const wet=shrineHeight(p.x,p.z)<-.025;
  if(prev){
   const dx=p.x-prev.x,dz=p.z-prev.z,d=Math.hypot(dx,dz);
   if(d>1.2||!wet){distance=0;}
   else if(d>.001){
    distance+=d;
    if(distance>.25){const r=rings[tick++%rings.length],side=tick%2===0?1:-1;
     r.x=p.x+side*dz/d*.087;r.z=p.z-side*dx/d*.087;r.born=t;distance%=.25;
     r.m.rotation.y=tick*1.37;
    }
   }
  }
  prev={x:p.x,z:p.z};
  for(const r of rings){
   const age=t-r.born,u=age/.90;
   r.m.visible=age>=0&&u<1;
   if(!r.m.visible)continue;
   r.m.position.set(r.x,SHRINE_WATER+.010,r.z);const size=.08+.53*u;
   r.m.scale.set(size,1,size);r.m.material.opacity=.48*Math.sin(Math.PI*Math.min(1,u+.07))*(1-u);
  }
 };
}
