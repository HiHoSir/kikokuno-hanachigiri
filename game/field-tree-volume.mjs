import * as T from './assets/three.mjs';
import {geometryFor,meshData} from './ink-props.mjs?v=rockPaint1';
import {fitBoughMesh} from './sawane-painted.mjs?v=rockPaint1';

export const FIELD_TREE_VOLUME_BUDGET=11;
const TAU=Math.PI*2;
const seed=(a,b)=>{const n=Math.sin(a*31.728+b*77.29)*41249.43;return n-Math.floor(n);};
const species={
 cedar:{w:.295,bend:.075,trunk:.049,bark:0x78614a,leaves:[0x344a35,0x586d40,0x879358]},
 pine:{w:.365,bend:.19,trunk:.046,bark:0x80674c,leaves:[0x354b38,0x576f47,0x879960]},
 maple:{w:.37,bend:.09,trunk:.052,bark:0x736146,leaves:[0x455737,0x718456,0xa6ad72]},
 amber:{w:.34,bend:.085,trunk:.050,bark:0x796447,leaves:[0x645537,0x978458,0xc5ad73]}
};
const palette=(arr)=>arr.map(c=>new T.Color(c));
const light=new T.Vector3(-.51,.72,.47).normalize();
const horizon=n=>Math.max(0,Math.min(1,n));
const v=p=>new T.Vector3(...p);
const add=(p,dx,dy,dz)=>[p[0]+dx,p[1]+dy,p[2]+dz];
function quad(out,a,b,c,d,colour){
 const vs=[a,b,c,a,c,d];
 for(const p of vs){out.p.push(...p);colour(p).toArray(out.c,out.c.length);}
}
function tri(out,a,b,c,colour){
 for(const p of [a,b,c]){out.p.push(...p);colour(p).toArray(out.c,out.c.length);}
}
function limb(out,points,ring,tint,tone){
 const centres=points.map(p=>v(p.slice(0,3)));
 const rings=centres.map((center,i)=>{
  const axis=centres[Math.min(i+1,centres.length-1)].clone().sub(centres[Math.max(0,i-1)]).normalize();
  const up=Math.abs(axis.y)>.87?new T.Vector3(1,0,0):new T.Vector3(0,1,0);
  const u=up.cross(axis).normalize(), w=axis.clone().cross(u);
  return Array.from({length:ring},(_,j)=>{
   const a=TAU*j/ring,r=points[i][3]*(.93+.09*Math.cos(j*7.41));
   return center.clone().addScaledVector(u,Math.cos(a)*r).addScaledVector(w,Math.sin(a)*r*.9).toArray();
  });
 });
 for(let i=1;i<rings.length;i++)for(let j=0;j<ring;j++){
  const a=rings[i-1][j],b=rings[i-1][(j+1)%ring],d=rings[i][j],c=rings[i][(j+1)%ring];
  const n=v(b).sub(v(a)).cross(v(d).sub(v(a))).normalize();
  const lit=.78+.33*Math.max(0,n.dot(light))+.08*Math.sin(j*2.1);
  quad(out,a,b,c,d,p=>{
   const base=centres[0].y, top=centres[centres.length-1].y;
   const warmth=horizon((p[1]-base)/Math.max(.2,top-base));
   return tint.clone().multiplyScalar(tone*lit*(.89+.13*warmth+.12*(seed(p[0]*1.6,p[2]*1.8)-.5)));
  });
 }
}

// Closed piles of leaves, with hanging edges at each branch. Alternating
// ring spans make an irregular hand-drawn edge at both side and front views.
function bunch(out,center,radii,phase,colors,tone,style='broad'){
 const [rx,ry,rz]=radii, [x,y,z]=center, n=style==='spray'?(rx>.66?12:8):(rx>.78?12:8);
 const shape=style==='spray'?[[-.82,.25],[-.40,.81],[.03,1],[.65,.42]]:[[-.74,.35],[-.30,.92],[.24,1],[.75,.61]];
 const ring=shape.map(([up,w],r)=>Array.from({length:n},(_,i)=>{
  const a=i*TAU/n+phase+.09*Math.sin(r*2+i*3.4),jitter=seed(i+r*3,phase*7.51);
  const teeth=style==='spray'?(i%2?.75:1.08):(.88+.23*Math.sin(5*a+phase));
  const s=(.87+.31*jitter+.16*Math.sin(3*a+phase))*teeth;
  const q=(r===1||r===2)?(jitter-.5)*.47:0;
  return [x+Math.cos(a)*rx*w*s,y+ry*(up+q+(style==='spray'?.16:.10)*Math.sin(a*3.0)),z+Math.sin(a)*rz*w*s];
 }));
 const color=p=>{
  const h=horizon((p[1]-y)/ry*.58+.48),u=h<.56?h/.56:(h-.56)/.44;
  const c=colors[h<.56?0:1].clone().lerp(colors[h<.56?1:2],u);
  const direction=((p[0]-x)/rx)*-.26+((p[2]-z)/rz)*.19;
  return c.multiplyScalar(tone*(.95+.38*direction+.12*(seed(p[0]+p[1]*6,p[2])- .5)));
 };
 for(let j=1;j<ring.length;j++)for(let i=0;i<n;i++)quad(out,ring[j-1][i],ring[j-1][(i+1)%n],ring[j][(i+1)%n],ring[j][i],color);
 for(let i=0;i<n;i++){
  tri(out,ring[0][(i+1)%n],ring[0][i],[x,y-ry*.82,z],color);
  tri(out,ring[3][i],ring[3][(i+1)%n],[x-rx*.14,y+ry*.92,z+rz*.09],color);
 }
}
export function fieldTreeForm(tree,height,painted=false){
 const {x,y,z,sy:h}=tree,kind=tree.kind.split('-')[0],s=species[kind]??species.maple;
 const angle=tree.angle??0,k=angle+seed(x,z), tone=tree.tone??1;
 const c=Math.cos(angle),sn=Math.sin(angle), lean=s.bend*(.57+.43*seed(x,z));
 const stem=u=>[x+c*lean*h*u*u+sn*.065*h*Math.sin(u*3)*u,y+h*u,z+sn*lean*h*u*u-c*.065*h*Math.sin(u*3)*u];
 const branchT=h*s.trunk, L=palette(s.leaves), bark=new T.Color(s.bark), wood=meshData(),crown=meshData(),cards=[];
 function foliageCore(batch,center,radii,phase,colors,shade,style){
  const q=painted?[.42,.32,.49]:[1,1,1];
  bunch(batch,center,radii.map((r,i)=>r*q[i]),phase,colors,shade*.98,style);
 }
 function tuft(center,a,w,h,tile,tint){
  const ux=Math.cos(a),uz=Math.sin(a),px=-uz,pz=ux;
  for(const pitch of (painted?[.23,.95,1.63]:[.12,1.10])){
   const rise=Math.cos(pitch),side=Math.sin(pitch),root=add(center,px*side*h*.055,rise*h*.055,pz*side*h*.055);
   const V=(u,v0)=>new T.Vector3(root[0]+ux*u+px*v0*side,root[1]+v0*rise+u*.14,root[2]+uz*u+pz*v0*side);
   cards.push({vertices:[V(-w*.52,-h*.48),V(w*.57,-h*.48),V(w*.57,h*.51),V(-w*.52,h*.51)],tile,tint:tint*tone});
  }
 }
 limb(wood,[[x,y-.10,z,branchT*1.40],[...stem(.10),branchT*.86],[...stem(.35),branchT*.64],[...stem(.62),branchT*.46],[...stem(.82),branchT*.28],[...stem(1.00),branchT*.018]],8,bark,tone);
 for(let j=0;j<5;j++){
  const a=angle+j*TAU/5,r=branchT*(2.65+seed(x+j,z)*1.75),dx=Math.cos(a)*r,dz=Math.sin(a)*r;
  const socket=height?.(x+dx,z+dz) ?? y;
  // Only roots follow the local relief; never shift the trunk or collider.
  limb(wood,[[x,y+branchT*.48,z,branchT*.45],[x+dx*.58,Math.min(y+.015,socket+.045),z+dz*.58,branchT*.25],[x+dx,socket-.058,z+dz,.012]],5,bark,tone*.94);
 }
 const spreadXY=Math.max(.68,Math.min(1.12,tree.sx/h)),spreadZ=Math.max(.68,Math.min(1.11,tree.sz/h));
 if(kind==='cedar'){
  for(let i=0;i<7;i++){
   const f=i/6,u=.37+f*.53,r=h*s.w*(1-.76*f)*(.91+.17*seed(x+i,z)),a=angle+i*2.32;
   const root=stem(u),dx=Math.cos(a)*r*.77,dz=Math.sin(a)*r*.77;
   const tip=add(root,dx,-h*.048,dz);
   limb(wood,[[...stem(u-.038),branchT*.44*(1-f*.56)],[...add(root,dx*.53,-h*.026,dz*.54),branchT*.25],[...tip,.006]],5,bark,tone*.9);
   // An irregular core and individual drooping needle fans, rather than
   // identical round tiers. Opposed branches give all sides a solid edge.
   foliageCore(crown,add(root,dx*.12,h*.021,dz*.15),[r*.66*spreadXY,h*(.111-.052*f),r*.62*spreadZ],k+f*1.8,L,tone,'spray');
   if(i<6){
    foliageCore(crown,add(tip,-dx*.20,h*.018,-dz*.18),[r*.54*spreadXY,h*.063,r*.51*spreadZ],k+i*.89,L,tone*.99,'spray');
    if(i<5)foliageCore(crown,add(root,-dx*.40-dz*.26,h*.012,-dz*.42+dx*.24),[r*.49*spreadXY,h*.069,r*.43*spreadZ],k-i*.81,L,tone*.93,'spray');
    // Fixed-space needle sprays extend just beyond each solid cluster. They
    // never form a whole-tree card and do not rotate with the viewer.
    tuft(add(tip,dx*.19,h*.068,dz*.19),a,r*1.57,h*.182,i%2,.78);
    if(painted)tuft(add(root,dx*.02,h*.073,dz*.02),a+1.43,r*1.38,h*.176,(i+1)%2,.70);
    if(i<5)tuft(add(root,-dx*.66-dz*.26,h*.06,-dz*.64+dx*.24),a+Math.PI+.29,r*1.34,h*.178,(i+1)%2,.72);
   }
  }
  if(painted)tuft(stem(.947),angle,h*.21,h*.14,0,.81);
  foliageCore(crown,stem(.955),[h*.066,h*.073,h*.063],angle,L,tone,'spray');
 }else{
  const pine=kind==='pine';
  for(let j=0;j<(pine?6:7);j++){
   const f=j/(pine?5:6),a=angle+j*2.379+
     (seed(x+j,z)-.5)*.43,r=h*s.w*(.52-.30*f)*(1.10+.35*seed(x,z+j));
   const u=(pine?.42:.45)+(pine?.45:.44)*f;
   const root=stem(u),dx=Math.cos(a)*r,dz=Math.sin(a)*r,
    mid=add(root,dx*.60,h*(pine?.032:.071),dz*.63),
    end=add(root,dx,h*(pine?.049:.094),dz);
   limb(wood,[[...stem(u-.046),branchT*(.54-.23*f)],[...mid,branchT*.31],[...end,.006]],6,bark,tone);
   const w=h*s.w*(pine?.54:.62)*(1.05-.49*f);
   foliageCore(crown,end,[w*spreadXY,h*(pine?.092:.131)*(1-.24*f),w*spreadZ*(pine?.77:.94)],a,L,tone,pine?'spray':'broad');
   tuft(add(end,dx*.35,h*.09,dz*.35),a,w*2.43,h*(pine?.169:.213),kind==='amber'?2:3,.81);
   if(j<4)tuft(add(end,-dz*.70,h*.045,dx*.74),a+1.13,w*2.24,h*.192,kind==='amber'?2:3,.76);
   if(j<4){
    const tip=add(end,dx*.36-dz*.57,h*(pine?.026:.046),dz*.34+dx*.57);
    limb(wood,[[...mid,branchT*.24],[...tip,.003]],5,bark,tone);
    if(painted)tuft(add(tip,0,h*.054,0),a+.59,w*1.64,h*.156,kind==='amber'?2:3,.69);
    foliageCore(crown,tip,[w*.49*spreadXY,h*.059,w*.51*spreadZ],a+.44,L,tone,pine?'spray':'broad');
   }
  }
  if(painted)tuft(stem(.93),angle,h*.26,h*.20,kind==='amber'?2:3,.84);
  foliageCore(crown,stem(.93),[h*.106,h*.106,h*.11],k,L,tone,pine?'spray':'broad');
 }
 return {wood,crown,cards};
}

export function pickFieldVolume(placements,routeDistance,budget=FIELD_TREE_VOLUME_BUDGET){
 const close=placements.map((p,i)=>({p,i,d:routeDistance(p.x,p.z)}))
  .filter(({p,d})=>!p.kind.endsWith('-far')&&p.sy>=1.7&&d<=5.4);
 const taken=[], pool=close.slice();
 // Balance distance to routes with coverage instead of using the entire
 // budget on the tightest entrance planting.
 while(pool.length&&taken.length<budget){
  let best=0,bestScore=Infinity;
  for(let i=0;i<pool.length;i++){
   const {p,d}=pool[i],gap=taken.length?Math.min(...taken.map(q=>Math.hypot(q.x-p.x,q.z-p.z))):8;
   const score=d+Math.max(0,4.2-gap)*.65+seed(p.x,p.z)*.05;
   if(score<bestScore){best=i;bestScore=score;}
  }
  taken.push(pool.splice(best,1)[0].p);
 }
 return taken;
}

export function makeFieldVolume(placements,height,name,atlas){
 const batch=meshData(),surfaces=[],items=[],edgeAnchors=[];
 for(const q of placements){
  const {wood,crown,cards}=fieldTreeForm(q,height,Boolean(atlas)), p=[];
  for(const m of [wood,crown])for(let i=0;i<m.p.length;i+=3){
   p.push(m.p[i],m.p[i+1],m.p[i+2]);
   batch.p.push(m.p[i],m.p[i+1],m.p[i+2]);
   batch.c.push(m.c[i],m.c[i+1],m.c[i+2]);
  }
  const anchor=[q.x,q.y,q.z,q.sy];
  surfaces.push({p,anchor});
  if(atlas&&cards.length){
   items.push([{x:0,y:0,z:0},cards]);
   edgeAnchors.push({p:{length:cards.length*18},anchor});
  }
 }
 const mesh=new T.Mesh(geometryFor(batch),new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
 mesh.material.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 brushGrainAt;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nbrushGrainAt=position;');
  shader.fragmentShader='varying vec3 brushGrainAt;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  vec2 q=brushGrainAt.xz+vec2(brushGrainAt.y*.78,brushGrainAt.y*1.31);
  vec2 f=floor(q*23.),r=floor(q*56.);
  float coarse=fract(sin(dot(f,vec2(12.9898,78.233)))*43758.5453);
  float grain=fract(sin(dot(r,vec2(39.614,13.799)))*8327.823);
  diffuseColor.rgb*=.951+.083*coarse+.040*grain;`);
 };
 mesh.name=name+'-solid-volume';mesh.userData.solidTrees=placements;mesh.userData.inkForm=1;
 const edges=atlas?fitBoughMesh(items,atlas):null;
 if(edges){edges.name=name+'-painted-sprays';edges.userData.detailSprays=true;}
 return {mesh,surfaces,edges,edgeAnchors};
}
