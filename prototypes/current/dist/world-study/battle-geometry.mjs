// The walking map is a miniature. Scale its mature trees about the same
// rooted point for the shoulder view, without duplicating the whole mesh.
function lifeTree(mesh,tree){
 const out=new Float32Array(mesh),{x,y,z,sx,sy}=tree;
 for(let i=0;i<out.length;i+=6){
  out[i]=x+(out[i]-x)*sx;out[i+1]=y+(out[i+1]-y)*sy;out[i+2]=z+(out[i+2]-z)*sx;
 }
 return out;
}
// Layered tapered trunks and irregular branch tiers. These are models,
// not vertical stretches of the atlas cones.
function grownTree({x,y,z,h,sy,broad,style},base){
 const out=[],height=h*sy,spin=x*21.4+z*13.7;
 const bark=[92,70,47],leaf=style==='maple'?[143,85,48]:style==='alder'?[66,118,93]:style==='fir'?[67,109,106]:
  base&&base[4]>base[3]*1.2?[61,107,73]:[57,101,81];
 const tone=(c,t)=>c.map(v=>v*t);
 const trig=(a,f,r)=>[x+Math.cos(a)*r+f*f*.013*Math.cos(spin),y+height*f,z+Math.sin(a)*r+f*f*.013*Math.sin(spin)];
 const T=(a,b,c,col)=>{for(const p of [a,b,c])out.push(...p,...col);};
 const ring=(f,r,n,twist)=>Array.from({length:n},(_,i)=>trig(spin+twist+i*Math.PI*2/n,f,r));
 const trunk=Math.max(.007,Math.min(.016,h*.094)),n=6,root=ring(-.026,trunk,n,0),mid=ring(.38,trunk*.73,n,0),tip=ring(broad?.76:.92,trunk*.26,n,0);
 for(let i=0;i<n;i++){
  const j=(i+1)%n,c=tone(bark,.69+.27*(1+Math.cos(spin+i*1.047))/2);
  T(root[i],root[j],mid[j],c);T(root[i],mid[j],mid[i],c);
  T(mid[i],mid[j],tip[j],c);T(mid[i],tip[j],tip[i],c);
 }
 const layers=broad?3:5,verts=broad?7:8;
 for(let j=0;j<layers;j++){
  const f=(broad?.51:.33)+j*(broad?.145:.144),rad=h*.26*(broad?1.56:1.28)*(1-j*(broad?.12:.135));
  const rim=[],inner=[],twist=j*.77;
  for(let i=0;i<verts;i++){
   const a=spin+twist+i*2*Math.PI/verts,v=1+.25*Math.cos(i*2.51+j*.8+spin);
   rim.push(trig(a,f+.033*Math.sin(i*1.9+spin+j),rad*v));
   inner.push(trig(a+.16,f+(broad?.135:.094)+.022*Math.cos(i*2.13+j),rad*v*.55));
  }
  const cap=trig(spin,f+(broad?.22:.205),.012),belly=trig(spin,f-.064,0);
  for(let i=0;i<verts;i++){
   const k=(i+1)%verts,light=.89+.20*Math.sin(i*.79+twist)+.038*j;
   T(rim[i],rim[k],belly,tone(leaf,light*.65));
   T(rim[i],inner[i],rim[k],tone(leaf,light*.96));
   T(inner[i],inner[k],rim[k],tone(leaf,light*1.04));
   T(inner[i],cap,inner[k],tone(leaf,light*1.13));
  }
 }
 return new Float32Array(out);
}
export function* battleSegments(mesh,regions,event,{lifeTrees=false,coastGeometry=false,treeRadius=4.8}={}){
 let ranges=regions??[];
 if(lifeTrees&&ranges.trees?.length){
  const byStart=new Map(ranges.filter(q=>!q.coast||coastGeometry).map(q=>[q.from,q]));
  for(const t of ranges.trees){
   if(Math.hypot(t.x-event.hero.x,t.z-event.hero.z)>treeRadius)continue;
   const q=byStart.get(t.from);
   byStart.set(t.from,{...t,material:3,vertices:q?.coast?lifeTree(q.vertices,t):grownTree(t,mesh.subarray(t.from,t.to))});
  }
  ranges=Array.from(byStart.values()).sort((a,b)=>a.from-b.from);
 }
 let at=0;
 for(const q of ranges){
  if(q.coast&&!coastGeometry)continue;
  if(q.from>at)yield [mesh.subarray(at,q.from),0];
  yield [q.vertices,q.material??1];
  at=q.to;
 }
 if(at<mesh.length)yield [mesh.subarray(at),0];
}
