import {FAR_PIER,FAR_BOAT,farDockHalfWidth,farDockHeight} from './lake-voyage.mjs?v=partyPolish1';
import * as T from './assets/three.mjs';
import {face,geometryFor,meshData} from './ink-props.mjs?v=rockPaint1';
import {celMaterial} from './toon.mjs';
import {LAKE_BOAT,PIER,WATER,lakeWaterLevel,pierHeight} from './lakeside.mjs?v=lakeInteriorFix1';

const timber=celMaterial({vertexColors:true,side:T.DoubleSide});
const tau=2*Math.PI;
const quad=(m,a,b,c,d,t)=>{face(m,a,b,c,t);face(m,a,c,d,t);};
function box(m,x,y,z,w,h,d,t,grade=()=>0){
 const A=(u,v,k)=>[x+u*w/2,y+v*h+grade(x+u*w/2),z+k*d/2];
 const c=new T.Color(t);
 for(const [a,b,e,f,wear] of [
  [A(-1,1,-1),A(-1,1,1),A(1,1,1),A(1,1,-1),1.1],
  [A(-1,0,1),A(1,0,1),A(1,1,1),A(-1,1,1),.92],
  [A(1,0,-1),A(-1,0,-1),A(-1,1,-1),A(1,1,-1),.84],
  [A(-1,0,-1),A(-1,0,1),A(-1,1,1),A(-1,1,-1),.73],
  [A(1,0,1),A(1,0,-1),A(1,1,-1),A(1,1,1),.89]
 ])quad(m,a,b,e,f,c.clone().multiplyScalar(wear));
}
function mesh(name,g){
 const o=new T.Mesh(geometryFor(g),timber);o.name=name;return o;
}
const ropeMaterial=new T.MeshLambertMaterial({color:0x978165});
function makeDock(height){
 const g=meshData(),{start,end,z,width,waterline}=PIER, w=width/2;
 const n=23,space=(end-start)/n;
 const hues=[0x8a6745,0x9a7650,0x9a7956,0x886c4e,0xa07d57];
 for(let i=0;i<n;i++){
  const x=start+(i+.5)*space;
  box(g,x,-.088,z,space-.013,.088,width,hues[i%hues.length],pierHeight);
  // Small grain marks and two nail heads, not a full-screen wood texture.
  box(g,x+.024,.001,z+Math.sin(i*3.12)*.14,.012,.002,.25+(i%4)*.065,0x745639,pierHeight);
  for(const side of [-1,1])box(g,x-.03,.001,z+side*(w-.14),.025,.003,.027,0x57504a,pierHeight);
 }
 for(const dz of [-.44,.44])box(g,(start+end)/2,-.215,z+dz,end-start,.13,.13,0x6e5039,pierHeight);
 for(const x of [1.19,2.22,3.31,4.42]){
  box(g,x,pierHeight(x)-.29,z,.15,.16,width+.10,0x72563f);
  for(const sign of [-1,1]){
   const pz=z+sign*(w-.08),bottom=Math.min(height(x,pz)-.12,WATER-.16);
   const top=pierHeight(x)+(x===4.42?.26:.12);
   box(g,x,bottom,pz,.15,top-bottom,.15,0x72573d);
   if(height(x,pz)<waterline-.13){
    box(g,x,bottom,pz,.156,waterline-bottom,.156,0x645d47);
    box(g,x,waterline-.032,pz,.161,.052,.161,0x86816a);
   }
  }
 }
 // A short stop beam reads as the end without fencing off the view of the hull.
 box(g,end-.055,pierHeight(end),z,.09,.11,width,0x785a3c);
 return mesh('lake-pier',g);
}
export function addLakesidePier(scene,height){
 const {z,width}=PIER,w=width/2,mirror=FAR_PIER.end+PIER.start,offset=FAR_PIER.z-z;
 const dock=makeDock(height);scene.add(dock);
 const farDock=makeDock((x,z)=>height(mirror-x,z+offset));
 farDock.name='lake-far-pier';farDock.scale.x=-1;farDock.position.set(mirror,0,offset);scene.add(farDock);
 const flare=meshData(),planks=13,step=(FAR_PIER.end-25)/planks;
 for(let i=0;i<planks;i++){
  const x=25+(i+.5)*step,half=farDockHalfWidth(x-step/2),extension=half-w;
  for(const sign of [-1,1]){
   const z=FAR_PIER.z+sign*(w+extension/2);
   box(flare,x,-.086,z,step+.002,.087,extension+.008,[0x8a6745,0x9a7650,0x9a7956][i%3],farDockHeight);
  }
 }
 for(const x of [25.9,26.65,27.25])for(const sign of [-1,1]){
  const z=FAR_PIER.z+sign*(farDockHalfWidth(x)-.19),top=farDockHeight(x)-.07,bottom=Math.min(height(x,z)-.08,.50);
  box(flare,x,bottom,z,.14,top-bottom,.14,0x72573d);
 }
 scene.add(mesh('lake-far-pier-flare',flare));

 // Open double-ended wooden hull, with flared strakes, gunwales and two seats.
 const boat=meshData(),{x:bx,z:bz,yaw,length,width:bw,freeboard}=LAKE_BOAT;
 const outline=[[-.5,.033],[-.38,.26],[-.18,.435],[.12,.5],[.34,.388],[.5,.044]];
 const point=([f,w],j,side)=>[f*length*(j===0?.86:1),
   [-.12,-.014,freeboard][j]+Math.pow(Math.abs(f)*2,3)*.10,w*bw*side*[.54,.83,1][j]];
 const rim=new T.Color(0xb38b5c),inner=new T.Color(0x816045),base=new T.Color(0x604630);
 const inw=p=>[p[0],p[1]-.015,p[2]*.85];
 for(let i=0;i<outline.length-1;i++){
  const a=outline[i],b=outline[i+1],aT=point(a,2,1),bT=point(b,2,1);
  for(const side of [-1,1]){
   const p=point(a,2,side),q=point(b,2,side),u=inw(p),v=inw(q);
   quad(boat,point(a,0,side),point(b,0,side),point(b,1,side),point(a,1,side),base);
   quad(boat,point(a,1,side),point(b,1,side),q,p,new T.Color(i%2?0x946d49:0xa27b54));
   quad(boat,p,q,v,u,rim);
   quad(boat,u,v,[v[0],.021,v[2]*.71],[u[0],.021,u[2]*.71],inner);
  }
  quad(boat,[aT[0],.022,-aT[2]*.72],[bT[0],.022,-bT[2]*.72],[bT[0],.022,bT[2]*.72],[aT[0],.022,aT[2]*.72],inner);
 }
 for(const [f,w] of [outline[0],outline.at(-1)])for(let j=0;j<2;j++){
  quad(boat,point([f,w],j,1),point([f,w],j,-1),point([f,w],j+1,-1),point([f,w],j+1,1),rim);
 }
 for(let i=0;i<3;i++)box(boat,0,.024,(i-1)*.155,1.86,.017,.142,0x976f49+(i%2)*0x070202);
 for(const f of [-.42,.43])box(boat,f,.074,0,.23,.055,.72,0xb08b60);
 box(boat,-.12,.13,.128,1.51,.039,.052,0xa37a4e);
 box(boat,.48,.127,.128,.38,.037,.115,0x996b43);
 const hull=mesh('lake-moored-boat',boat);hull.position.set(bx,WATER,bz);hull.rotation.y=yaw;scene.add(hull);

 const endX=bx-1.35*Math.cos(yaw),endZ=bz+1.35*Math.sin(yaw);
 const ropeCurve=level=>new T.CatmullRomCurve3([
  new T.Vector3(4.42,pierHeight(4.42)+.115,z+w-.08),
  new T.Vector3(4.78,.67+(level-WATER)*.70,z+w-.06),
  new T.Vector3(endX-.15,level+.13,endZ+.015),
  new T.Vector3(endX,level+freeboard+.06,endZ)
 ]);
 const rope=new T.Mesh(new T.TubeGeometry(ropeCurve(WATER),12,.025,6),ropeMaterial);rope.name='lake-boat-rope';scene.add(rope);
 const farRope=rope.clone();farRope.name='lake-far-rope';farRope.scale.x=-1;farRope.position.set(mirror,0,offset);farRope.visible=false;scene.add(farRope);
 const marks=meshData(),foam=new T.Color(0xbdd4b1);
 for(const side of [-1,1])for(let i=0;i<5;i++){
  const a=(i*.38-.78), zz=side*(.22+.31*Math.cos(a*1.12));
  quad(marks,[a,0,zz],[a+.20,0,zz-side*.024],[a+.29,0,zz],[a+.11,0,zz+side*.020],foam);
 }
 const ripple=new T.Mesh(geometryFor(marks),new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.36,depthWrite:false}));
 ripple.name='lake-boat-ripples';ripple.position.set(bx,WATER+.011,bz);ripple.rotation.y=yaw;scene.add(ripple);
 const wakeData=meshData();
 for(const side of [-1,1])for(let i=0;i<6;i++){
  const a=1.20+i*.39,b=a+.30,wa=.19+i*.17,wb=wa+.13;
  quad(wakeData,[-a,0,side*wa],[-b,0,side*wb],[-b-.07,0,side*(wb+.035)],[-a-.04,0,side*(wa+.075)],foam.clone().multiplyScalar(1-i*.07));
 }
 const wake=new T.Mesh(geometryFor(wakeData),new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.38,depthWrite:false}));
 wake.name='lake-boat-wake';wake.visible=false;scene.add(wake);
 const sway=!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
 let priorLevel=WATER;
 return (t,restored=false,hero=null,voyage=null)=>{
  const level=lakeWaterLevel(restored);
  if(level!==priorLevel){rope.geometry.dispose();rope.geometry=new T.TubeGeometry(ropeCurve(level),12,.025,6);farRope.geometry=rope.geometry;priorLevel=level;}
  const far=restored&&hero?.x>17, p=voyage??(far?FAR_BOAT:LAKE_BOAT);
  rope.visible=!voyage&&!far;farRope.visible=!voyage&&far;
  hull.position.set(p.x,level+(!voyage&&sway?.009*Math.sin(t*tau/3.75):0),p.z);
  hull.rotation.y=p.yaw;
  hull.rotation.x=!voyage&&sway?.018*Math.sin(t*tau/4.22):0;
  ripple.position.set(p.x,level+.011,p.z);ripple.rotation.y=p.yaw;
  wake.visible=Boolean(voyage?.moving);wake.position.set(p.x,level+.025,p.z);wake.rotation.y=p.yaw;
  wake.material.opacity=.30+.063*Math.sin(t*4.2);
  ripple.scale.set(voyage?.moving?1.35:1,1,voyage?.moving?1.35:1);
  ripple.material.opacity=.29+.085*Math.sin(t*tau/3.75);
 };
}
