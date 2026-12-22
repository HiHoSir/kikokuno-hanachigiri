import * as T from './assets/three.mjs';
const clamp=x=>Math.max(0,Math.min(1,x));
// Wide, shallow crest with a trailing transparent face. It follows a single
// wave from pool to bank at the contact beat, not the defender's movements.
export function mountMizuchiWaterStrike(scene){
 const n=22,positions=new Float32Array(n*6*3),colors=new Float32Array(positions.length);
 const geo=new T.BufferGeometry(),pos=new T.BufferAttribute(positions,3);pos.setUsage(T.DynamicDrawUsage);geo.setAttribute('position',pos);
 const dark=new T.Color(0x347c84),foam=new T.Color(0x81c6c6);
 for(let i=0;i<n;i++)for(const [j,c] of [[0,dark],[1,foam],[2,foam],[3,dark],[4,foam],[5,dark]]){
  const k=(i*6+j)*3;colors[k]=c.r;colors[k+1]=c.g;colors[k+2]=c.b;
 }
 geo.setAttribute('color',new T.BufferAttribute(colors,3));
 const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false,opacity:0}));mesh.name='mizuchi-water-strike';mesh.frustumCulled=false;scene.add(mesh);
 const crestGeo=new T.BufferGeometry(),crestPos=new T.BufferAttribute(new Float32Array(n*6*3),3);crestPos.setUsage(T.DynamicDrawUsage);crestGeo.setAttribute('position',crestPos);
 const crest=new T.Mesh(crestGeo,new T.MeshBasicMaterial({color:0xe7f4e8,transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false}));crest.name='mizuchi-water-foam';crest.frustumCulled=false;scene.add(crest);
 const points=new T.BufferGeometry(),dropPos=new T.BufferAttribute(new Float32Array(44*3),3);dropPos.setUsage(T.DynamicDrawUsage);points.setAttribute('position',dropPos);
 const drops=new T.Points(points,new T.PointsMaterial({color:0xe0f5f2,size:.045,transparent:true,opacity:0,depthWrite:false}));drops.frustumCulled=false;scene.add(drops);
 mesh.visible=crest.visible=drops.visible=false;
 return (age,impact,origin,hero,water,ground,reduced=false)=>{
  // Age begins at the wind-up; crest contacts the bank at impact.
  const start=impact-470,end=impact+260;
  const active=age>=start&&age<=end&&Boolean(hero);
  mesh.visible=crest.visible=active;drops.visible=active&&!reduced;if(!active)return;
  const u=clamp((age-start)/(impact-start)),tail=clamp((age-impact)/(end-impact));
  const dx=hero.x-origin.x,dz=hero.z-origin.z,len=Math.hypot(dx,dz)||1,rx=-dz/len,rz=dx/len;
  const x=origin.x+dx*u,z=origin.z+dz*u,y=water+(ground+.035-water)*u;
  const width=(.32+.56*u)*(1+.12*tail),amp=(.11+.61*Math.sin(Math.PI*(.15+.58*u)))*(1-.88*tail);
  function pt(v,top){const w=width*v,back=(1-v*v)*(top?.06:-.32),h=top?amp*(.18+.82*Math.max(0,1-v*v))*(.91+.09*Math.sin(9*v+u*3)):.008;return [x+rx*w-dx/len*back,y+h,z+rz*w-dz/len*back];}
  for(let i=0;i<n;i++){const a=i/n*2-1,b=(i+1)/n*2-1,vs=[pt(a,false),pt(a,true),pt(b,true),pt(a,false),pt(b,true),pt(b,false)];
   for(let j=0;j<6;j++)pos.setXYZ(i*6+j,...vs[j]);
   const A=pt(a,true),B=pt(b,true),offset=(p,k)=>[p[0]-dx/len*k,p[1]-.035*(1-tail),p[2]-dz/len*k];
   const w=(.04+.075*Math.sin(i*2.3+u*4)**2)*(1-tail);const f=i%5===4?[A,A,A,A,A,A]:[A,offset(A,w),offset(B,w),A,offset(B,w),B];
   for(let j=0;j<6;j++)crestPos.setXYZ(i*6+j,...f[j]);}
  pos.needsUpdate=crestPos.needsUpdate=true;mesh.material.opacity=(reduced?.58:.78)*(1-tail)*Math.min(1,.25+u*4);crest.material.opacity=.91*(1-tail)*Math.min(1,u*4);
  for(let i=0;i<44;i++){
   const r=((i*37)%47)/47,v=Math.sin(i*2.39996),d=.02+r*(.14+.36*tail),h=amp*(.3+r*.65)+Math.sin(Math.PI*tail)*(.12+.77*r)+.035;
   dropPos.setXYZ(i,x+rx*v*width*(.38+.72*r+tail*.25)+dx/len*d,y+h,z+rz*v*width*(.38+.72*r+tail*.25)+dz/len*d);
  }
  dropPos.needsUpdate=true;drops.material.opacity=.72*(1-tail)*u;
 };
}
