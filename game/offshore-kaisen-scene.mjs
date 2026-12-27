// A real distant cargo ship, anchored at its shared exploration coordinate.
// Batched model, not a camera-facing card or baked background. Boarding and
// cabin contents are unlocked by later story vessel capabilities.
import * as T from './assets/three.mjs';
import {meshData,face,geometryFor} from './ink-props.mjs?v=rockPaint1';
import {celMaterial} from './toon.mjs';
import {OFFSHORE_KAISEN as SITE} from './sea-vessel-stage.mjs?v=offshoreHorizon2';
const C=x=>new T.Color(x);
const quad=(g,a,b,c,d,col)=>{face(g,a,b,c,col);face(g,a,c,d,col);};
const mat=celMaterial({vertexColors:true,side:T.DoubleSide});
function box(g,x,y,z,w,h,d,col){
 const a=[x-w/2,y,z-d/2],b=[x+w/2,y,z-d/2],c=[x+w/2,y,z+d/2],e=[x-w/2,y,z+d/2],A=[a[0],y+h,a[2]],B=[b[0],y+h,b[2]],D=[c[0],y+h,c[2]],E=[e[0],y+h,e[2]];
 for(const [i,j,k,l,f] of [[A,E,D,B,1.07],[a,b,B,A,.81],[b,c,D,B,.90],[c,e,E,D,1],[e,a,A,E,.87]])quad(g,i,j,k,l,C(col).multiplyScalar(f));
}
function rope(g,a,b,width,col){
 const A=new T.Vector3(...a),B=new T.Vector3(...b),n=B.clone().sub(A).normalize();
 const u=new T.Vector3(1,0,0).multiplyScalar(width),v=n.clone().cross(u).normalize().multiplyScalar(width);
 if(v.lengthSq()<1e-8)v.set(0,width,0);
 for(const d of [u,v]){quad(g,A.clone().sub(d).toArray(),A.clone().add(d).toArray(),B.clone().add(d).toArray(),B.clone().sub(d).toArray(),C(col));}
}
function shipGeometry(){
 const g=meshData(),L=6.7,W=2.30;
 // Carvel-like timber courses along a real curved, closed, deep hull.
 const sections=[[-.5,.05,.75],[-.39,.66,.54],[-.20,.96,.45],[.05,1,.45],[.31,.72,.52],[.47,.18,.72],[.5,.04,.84]];
 const rings=[[.34,-.32],[.66,-.06],[.88,.28],[1,.55]];
 function hpoint(n,k,s){const [z,r,b]=sections[n],[f,y]=rings[k];return [s*r*f*W/2,y+(b-.45)*((k+1)/4),z*L];}
 for(let i=0;i<sections.length-1;i++){
  for(const side of [-1,1]){
   for(let k=0;k<3;k++)quad(g,hpoint(i,k,side),hpoint(i+1,k,side),hpoint(i+1,k+1,side),hpoint(i,k+1,side),C([0x64452f,0x946742,0xbb8755][k]).multiplyScalar(.96+.045*Math.sin(i*3+k)));
   quad(g,hpoint(i,3,side),hpoint(i+1,3,side),[hpoint(i+1,3,side)[0]*.95,hpoint(i+1,3,side)[1]+.055,hpoint(i+1,3,side)[2]],[hpoint(i,3,side)[0]*.95,hpoint(i,3,side)[1]+.055,hpoint(i,3,side)[2]],C(0x785238));
  }
  const a=hpoint(i,3,-1),b=hpoint(i,3,1),c=hpoint(i+1,3,1),d=hpoint(i+1,3,-1);
  quad(g,[a[0]*.93,a[1]-.08,a[2]],[b[0]*.93,b[1]-.08,b[2]],[c[0]*.93,c[1]-.08,c[2]],[d[0]*.93,d[1]-.08,d[2]],C(0x9a754f));
 }
 // Cargo cabin, low wooden enclosure, mildly curved tiled plank roof.
 box(g,0,.47,-1.30,1.39,.83,1.72,0x9a7653);box(g,0,.66,-.43,.83,.50,.06,0x493d32);
 for(let i=-2;i<=2;i++)box(g,i*.145,.68,-.39,.038,.47,.035,0x74533c);
 for(const side of [-1,1]){
  const a=[side*.90,1.27,-2.28],b=[side*.90,1.27,-.32],c=[0,1.54,-.32],d=[0,1.54,-2.28];
  quad(g,a,b,c,d,C(0x655d4d));for(let j=0;j<6;j++){const z=-2.25+j*.32;rope(g,[side*.9,1.27,z],[0,1.54,z],.023,0x827461);}
 }
 box(g,0,1.51,-1.30,.10,.11,2.08,0x52483e);
 // Tall rig and partly reefed Japanese square sail. At bridge distance it
 // reads as a small unmistakable white sail, not a decorative island.
 box(g,0,.52,.0,.13,3.75,.13,0x745139);box(g,0,4.00,.01,2.51,.095,.09,0x776047);
 const H=3.94,lo=2.16;
 for(let j=0;j<10;j++){const a=-1.23+j*.246,b=a+.246;
  const pt=(x,v)=>[x*(1-.13*v),H-(H-lo)*v,.06+.18*Math.cos(x/1.23*Math.PI/2)*v];
  quad(g,pt(a,0),pt(b,0),pt(b,1),pt(a,1),C(j%2?0xd9d2b7:0xe9dfc4));
  rope(g,pt(b,0),pt(b,1),.012,0xbcb395);
 }
 for(const side of [-1,1])rope(g,[0,4.05,0],[side*.94,.63,1.85],.016,0x77634a);
 for(const side of [-1,1])for(let i=0;i<4;i++)box(g,side*.82,.61,.65+i*.48,.075,.26,.075,0x7d5b41);
 // Bow forecastle and small timber crate hints, not a reward marker.
 box(g,0,.51,2.35,.54,.27,.52,0x936440);
 return geometryFor(g);
}
export function mountOffshoreKaisen(scene,{convert=p=>p,seaY=0}={}){
 const p=convert(SITE),root=new T.Group();
 root.name=SITE.id;root.position.set(p.x,seaY,p.z);root.rotation.y=SITE.yaw;root.scale.setScalar(.84);
 const model=new T.Mesh(shipGeometry(),mat);model.name='offshore-kaisen-real-hull';root.add(model);scene.add(root);
 return {root,update(t){root.position.y=seaY+.028*Math.sin(t*1.7);root.rotation.x=.013*Math.sin(t*1.37);root.rotation.z=.016*Math.sin(t*1.14+.8);}};
}
