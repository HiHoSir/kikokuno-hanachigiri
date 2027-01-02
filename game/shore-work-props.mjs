// Satoyama shore work: two distinct small domestic workplaces, not new transit
// infrastructure. Metres, world X/Z; all visible pieces have editable geometry.
import * as T from './assets/three.mjs';
import {meshData,face,geometryFor} from './ink-props.mjs?v=rockPaint1';
import {celMaterial} from './toon.mjs';
import {makeContactShadow,placeContactShadow} from './contact-light.mjs';

const freezeProps=rows=>Object.freeze(rows.map(Object.freeze));
// Lake: the fisher's net rack is to the west of the existing house, clear of
// its south-facing doorway and pier approach. East: an unrigged repair hull,
// deliberately far from the functional vessel/boarding lane.
export const LAKE_SHORE_WORK=freezeProps([
 {kind:'net',x:-2.28,z:-36.60,ry:0,rx:.80,rz:.30},
 {kind:'creel',x:-1.80,z:-35.50,ry:0,rx:.23,rz:.23},
 {kind:'basket',x:-2.85,z:-36.00,ry:0,rx:.27,rz:.23}
]);
export const EAST_SHORE_WORK=freezeProps([
 {kind:'repair',x:232.58,z:50.57,ry:Math.PI/2,rx:1.27,rz:.49},
 {kind:'timber',x:233.18,z:50.65,ry:Math.PI/2,rx:.77,rz:.18},
 {kind:'tools',x:232.64,z:52.05,ry:0,rx:.31,rz:.21}
]);
const wood=[0x6c523a,0x877052,0x9a805e,0xa89169,0xb19b72],rattan=[0x89673f,0xb19458,0xc0a16b],rope=[0x9c8964,0xc1ae85,0xa59472];
const c=n=>new T.Color(n),v=(x,y,z)=>new T.Vector3(x,y,z);
const quad=(g,a,b,d,e,col)=>{face(g,a,b,d,col);face(g,a,d,e,col);};
function tri(g,a,b,d,col){face(g,a,b,d,c(col));}
function q(g,a,b,d,e,col){quad(g,a,b,d,e,c(col));}
function box(g,x,y,z,w,h,d,col){
 const a=x-w/2,b=x+w/2,e=z-d/2,f=z+d/2,t=y+h;
 q(g,[a,t,e],[a,t,f],[b,t,f],[b,t,e],col);
 q(g,[a,y,e],[a,t,e],[b,t,e],[b,y,e],wood[1]===col?wood[0]:col);
 q(g,[b,y,f],[b,t,f],[a,t,f],[a,y,f],col);
 q(g,[a,y,f],[a,t,f],[a,t,e],[a,y,e],col);
 q(g,[b,y,e],[b,t,e],[b,t,f],[b,y,f],col);
}
// Low-poly tube: no Line widths or device-dependent wireframe rendering.
function rod(g,a,b,r,col,sides=7){
 const A=v(...a),B=v(...b),d=B.clone().sub(A);if(d.lengthSq()<.00000001)return;
 d.normalize();let n=d.clone().cross(Math.abs(d.y)<.92?v(0,1,0):v(1,0,0)).normalize();
 const m=d.clone().cross(n).normalize();
 const ring=(P,k)=>P.clone().addScaledVector(n,Math.cos(k*2*Math.PI/sides)*r).addScaledVector(m,Math.sin(k*2*Math.PI/sides)*r).toArray();
 for(let k=0;k<sides;k++){q(g,ring(A,k),ring(A,k+1),ring(B,k+1),ring(B,k),col);tri(g,A.toArray(),ring(A,k+1),ring(A,k),col);tri(g,B.toArray(),ring(B,k),ring(B,k+1),col);}
}
function line(g,p,r,col,sides=5){for(let i=1;i<p.length;i++)rod(g,p[i-1],p[i],r,col,sides);}
function coil(g,x,y,z,R=.17,n=3){
 const pts=[];for(let i=0;i<64;i++){const t=i/63,a=t*n*2*Math.PI,r=R*(.25+.75*t);pts.push([x+r*Math.cos(a),y+.012+.013*t,z+r*Math.sin(a)]);}
 line(g,pts,.012,rope[0],5);rod(g,pts.at(-1),[x+R*.84,y+.02,z+R*.88],.012,rope[1]);
}
function netRack(g){
 // Two lash-tied cedar A-frames; net hangs with a relaxed scalloped sag.
 const w=.75,top=1.08;
 for(const s of [-1,1]){
  rod(g,[s*w,.03,-.27],[s*w,top+.12,.015],.038,wood[2]);
  rod(g,[s*w,.03,.27],[s*w,top+.12,.015],.036,wood[1]);
  for(let i=0;i<4;i++)rod(g,[s*w-.037,top-.025+i*.02,-.055],[s*w+.041,top-.025+i*.02,.054],.012,rope[0],5);
 }
 rod(g,[-.89,top,.015],[.89,top,.015],.038,wood[2]);
 const sample=(u,t)=>{
  const x=(u-.5)*1.36*(1-.035*t);
  const depth=.29+.47*Math.sin(Math.PI*u)**.62;
  return [x,top-.055-depth*t, .035+.105*Math.sin(Math.PI*t)*Math.sin(Math.PI*u)+.044*t];
 };
 const N=18,M=12;
 // Woven diagonals follow a single sagged surface; avoid square plane effect.
 for(let a=0;a<N;a++)for(let b=0;b<M;b++){
  const u=a/N,t=b/M,u2=(a+1)/N,t2=(b+1)/M;
  const A=sample(u,t),B=sample(u2,t2),C=sample(u2,t),D=sample(u,t2);
  rod(g,A,B,.0064,rope[(a+b)%3],4);rod(g,C,D,.0064,rope[(a+b+1)%3],4);
 }
 line(g,Array.from({length:25},(_,i)=>sample(i/24,1)),.012,rope[0],5);
 for(const u of [.06,.22,.38,.54,.70,.86,.96]){
  const p=sample(u,1);rod(g,p,[p[0],p[1]-.065,p[2]],.014,wood[0],6);
  const t=sample(u,0);rod(g,t,[t[0],top+.04,.005],.011,rope[0]);
 }
}
function wicker(g,creel=false){
 const H=creel?.42:.25,R=creel?.22:.255,N=16;
 const ring=(y,r,k)=>[r*Math.cos(k*Math.PI*2/N),y,r*.86*Math.sin(k*Math.PI*2/N)];
 const yProfile=creel?[[0,.11],[.045,.19],[.19,R],[.33,.18],[H,.085]]:[[0,.16],[.055,.195],[H,R]];
 for(let z=0;z<yProfile.length-1;z++){
  const [a,r]=yProfile[z],[b,s]=yProfile[z+1];
  for(let j=0;j<N;j++){
   const A=ring(a,r,j),B=ring(b,s,j);
   rod(g,A,B,.011,rattan[j%3],5);
   if(!creel)q(g,ring(a,r,j),ring(a,r,j+1),ring(b,s,j+1),B,rattan[0]);
   for(let layer=0;layer<Math.ceil((b-a)/.042);layer++){
    const t=(layer+.45)/Math.ceil((b-a)/.042),Y=a+(b-a)*t,Rr=r+(s-r)*t;
    rod(g,ring(Y,Rr,j),ring(Y,Rr,j+1),.008,rattan[(j+layer)%3],4);
   }
  }
 }
 const rt=yProfile.at(-1)[1];
 for(let j=0;j<N;j++){
  rod(g,ring(H,rt,j),ring(H,rt,j+1),.018,rattan[1],6);
  tri(g,[0,.013,0],ring(.015,yProfile[0][1],j),ring(.015,yProfile[0][1],j+1),rattan[0]);
 }
 if(!creel){
  for(let j=0;j<6;j++){let a=j*Math.PI/6,b=(j+1)*Math.PI/6;rod(g,[rt*.78*Math.cos(a),H+rt*.70*Math.sin(a),0],[rt*.78*Math.cos(b),H+rt*.70*Math.sin(b),0],.021,rattan[1]);}
 }else{
  // Mouth is a dark open funnel, not a solid cylinder.
  for(let j=0;j<N;j++)rod(g,ring(H-.09,.043,j),ring(H,rt,j),.009,rattan[2],5);
 }
}
function repairHull(g){
 // Hull is a small unrigged historical wooden boat on two trestles. It is
 // decorative and not the player's functional vessel. Seven stations and
 // three strakes define a visibly hollow hull; successively weathered boards
 // sit along the boat, with a spare rib and planks rather than barrels.
 const sections=[[-1.18,.04,.62],[-.98,.25,.47],[-.66,.38,.39],[0,.43,.36],[.66,.37,.40],[.99,.22,.49],[1.18,.035,.62]];
 for(const x of [-.64,.62]){
  for(const s of [-1,1])rod(g,[x,.015,s*.39],[x,.38,s*.23],.049,wood[0],7);
  box(g,x,.32,0,.16,.10,.82,wood[2]);
  box(g,x,.10,0,.105,.08,.62,wood[1]);
 }
 const P=(i,t,s,inner=false)=>{
  const [x,w,h]=sections[i];
  return [x,(h-.17)+(h+.035-(h-.17))*t+(inner?.034:0),s*(w*(.41+.59*t)-(inner?.028:0))];
 };
 for(const side of [-1,1])for(let i=0;i<sections.length-1;i++){
  for(let t=0;t<3;t++){
   const a=t/3,b=(t+1)/3,colour=wood[1+t%3];
   q(g,P(i,a,side),P(i+1,a,side),P(i+1,b,side),P(i,b,side),colour);
   q(g,P(i,b,side,true),P(i+1,b,side,true),P(i+1,a,side,true),P(i,a,side,true),wood[t?2:0]);
   if(t>0)rod(g,P(i,a,side),P(i+1,a,side),.012,wood[0],5);
   // Short worn highlights travel on the strake in the grain direction.
   const h=.13+t/3;let A=P(i,h,side),B=P(i+1,h,side);A[2]+=side*.003;B[2]+=side*.003;
   rod(g,A,B,.004,wood[4],4);
  }
  rod(g,P(i,1,side),P(i+1,1,side),.029,wood[2]);
  q(g,P(i,1,side),P(i+1,1,side),P(i+1,1,side,true),P(i,1,side,true),wood[3]);
 }
 for(let i=0;i<sections.length-1;i++)q(g,P(i,0,1,true),P(i+1,0,1,true),P(i+1,0,-1,true),P(i,0,-1,true),wood[0]);
 for(const i of [1,2,3,4,5])for(const side of [-1,1]){
  let a=P(i,0,side,true),b=P(i,1,side,true);a[2]-=side*.018;b[2]-=side*.02;
  rod(g,a,b,.025,wood[2],6);
 }
 for(const i of [2,4]){const [x,w,h]=sections[i];box(g,x,h-.065,0,.14,.04,w*1.8,wood[3]);}
 for(const i of [0,sections.length-1])rod(g,P(i,0,1),P(i,1,1),.035,wood[2],7);
}
function timber(g){
 const lengths=[1.47,1.29,1.34,1.16];for(let i=0;i<4;i++){
  box(g,.03*(i%2),.023+.055*Math.floor(i/2),-.077+.155*(i%2),lengths[i],.049,.124,wood[(2+i)%wood.length]);
  for(const z of [-.035,.024])rod(g,[-lengths[i]*.37,.076+.055*Math.floor(i/2),-.077+.155*(i%2)+z],[lengths[i]*.40,.076+.055*Math.floor(i/2),-.077+.155*(i%2)+z],.004,wood[0],4);
 }
}
function tools(g){
 // Low open tray containing rope and simple wooden mallet/hand plane.
 box(g,0,.01,0,.55,.049,.32,wood[1]);
 for(const s of [-1,1]){box(g,0,.06,s*.15,.55,.085,.032,wood[2]);box(g,s*.258,.06,0,.035,.085,.28,wood[2]);}
 coil(g,-.115,.062,.012,.118,2.8);
 rod(g,[.048,.10,.02],[.213,.10,-.04],.017,wood[1]);box(g,.197,.09,-.044,.085,.082,.075,wood[0]);
}
const builders={net:netRack,creel:g=>wicker(g,true),basket:g=>wicker(g,false),repair:repairHull,timber,tools};
export function mountShoreWork(scene,props,ground,soft=false){
 const root=new T.Group();root.name=props===LAKE_SHORE_WORK?'lake-fisher-shore-work':'east-port-shipwright-shore-work';
 const material=celMaterial({vertexColors:true,side:T.DoubleSide}),bodies=[];
 for(const p of props){
  const g=meshData();builders[p.kind](g);
  const geometry=geometryFor(g),y=ground(p.x,p.z);
  // The feet of trestles and rack touch the actual triangulated floor even
  // where the terrain has a mild slope. Do not tilt or warp the working hull.
  const positions=geometry.attributes.position,co=Math.cos(p.ry),si=Math.sin(p.ry);
  for(let i=0;i<positions.count;i++){
   const X=positions.getX(i),Y=positions.getY(i),Z=positions.getZ(i);
   if(Y>.115)continue;
   const gy=ground(p.x+X*co+Z*si,p.z-X*si+Z*co);
   positions.setY(i,Y+(gy-y)*Math.max(0,Math.min(1,(.115-Y)/.08)));
  }
  positions.needsUpdate=true;geometry.computeVertexNormals();geometry.computeBoundingBox();
  const model=new T.Mesh(geometry,material);
  model.name='shore-work-'+p.kind;model.position.set(p.x,y,p.z);model.rotation.y=p.ry;
  // A compact mesh contact wash follows existing terrain; no light/camera
  // overrides and the actual occupied ellipse is independent of the net.
  const axis=Math.abs(Math.sin(p.ry))>.6;
  const rx=axis?p.rz:p.rx,rz=axis?p.rx:p.rz;
  const shadow=makeContactShadow(rx*1.04,rz*1.08,soft);placeContactShadow(shadow,p.x,p.z,y,ground);
  root.add(model,shadow);
  // Exact footprints only, no invisible fence around the work area.
  bodies.push({x:p.x,z:p.z,rx:p.rx,rz:p.rz,angle:p.ry});
 }
 scene.add(root);
 return {root,bodies};
}

// Rope casually set down at the landward edge of the existing functional
// harbor pier; below foot height and never an obstacle or another vessel.
export function mountWindPierRope(scene,p){
 const g=meshData(),x=p.a.x+Math.sign(p.b.x-p.a.x)*.65,z=p.a.z+p.width-.19;
 coil(g,x,p.y+.01,z,.14,3.1);
 const o=new T.Mesh(geometryFor(g),celMaterial({vertexColors:true,side:T.DoubleSide}));
 o.name='wind-pier-landward-mooring-rope';scene.add(o);return o;
}
