// A small natural reserve, isolated from story geography.
const sea=-.085, cl=x=>Math.max(0,Math.min(1,x)), sm=x=>(x=cl(x),x*x*(3-2*x));
const lerp=(a,b,t)=>a+(b-a)*t,rgb=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));
const oval=(x,z,a,b,u,v)=>Math.hypot((x-a)/u,(z-b)/v);
const noise=(x,z)=>.48*Math.sin(x*2.32+z*2.82)+.30*Math.cos(x*5.73-z*2.19)+.22*Math.sin(x*10.2+z*8.7);
const rnd=i=>{const n=Math.sin(31.5*i+2.13)*17517.70;return n-Math.floor(n);};
export const id='springs',exclusive=true,camera='islandHighland',region=[89,115,28,56];
export const start='springGrove',goal='springSource',reset='木漏れ日の森から';
export const marks={
 springGrove:[100.88,46.10,'木漏れ日の森','forest'],
 springVista:[102.42,44.34,'青鏡の淵','lookout'],
 springEast:[106.99,42.45,'花の水縁','field'],
 springTerrace:[107.64,39.43,'苔段の小径','field'],
 springSource:[105.68,36.85,'雲透の湧水','lookout'],
 springWest:[101.40,38.78,'大樹の根元','forest'],
};
const heights={springGrove:.187,springVista:.223,springEast:.273,springTerrace:.489,springSource:.642,springWest:.534};
const paths=[
 ['springGrove','springVista',[[100.97,45.50,.201],[101.38,45.02,.208],[101.97,44.82,.218]]],
 ['springVista','springEast',[[103.14,44.81,.211],[104.01,45.21,.197],[104.87,45.17,.202],[105.68,44.75,.217],[106.48,43.97,.237],[106.98,43.25,.257]]],
 ['springEast','springTerrace',[[107.37,41.92,.307],[108.09,41.47,.357],[108.13,40.70,.409],[107.44,40.09,.459]]],
 ['springTerrace','springSource',[[108.15,38.69,.532],[107.78,38.06,.565],[107.14,37.78,.590],[106.68,37.10,.632]]],
 ['springGrove','springWest',[[100.34,45.60,.235],[99.83,44.75,.286],[100.40,44.02,.348],[100.24,43.28,.401],[99.92,42.31,.440],[100.60,41.45,.485],[101.02,40.73,.508],[100.94,39.81,.518]]],
 ['springWest','springSource',[[101.12,37.91,.566],[101.65,37.13,.602],[102.34,36.70,.619],[103.02,36.10,.631],[104.15,35.92,.646],[105.03,36.21,.65]]],
];
export const roads=paths.map(([a,b,v])=>[a,b,v.map(p=>p.slice(0,2))]);
const end=k=>[...marks[k].slice(0,2),heights[k]];
const segments=paths.flatMap(([a,b,v])=>{
 const l=[end(a),...v,end(b)];
 return l.slice(1).map(([x,z,h],i)=>{
  const [u,w,y]=l[i],a=x-u,b=z-w;return [u,w,y,a,b,h-y,1/(a*a+b*b)];
 });
});
export function track(x,z){
 let d=99;const picks=[];
 for(const [u,v,y,a,b,h,k] of segments){
  if(Math.abs(x-u)>Math.abs(a)+1.3||Math.abs(z-v)>Math.abs(b)+1.3)continue;
  const t=cl(((x-u)*a+(z-v)*b)*k),dist=Math.hypot(x-u-a*t,z-v-b*t);
  d=Math.min(d,dist);picks.push(dist,y+h*t);
 }
 let sum=0,w=0;for(let i=0;i<picks.length;i+=2){
  const k=(1-sm((picks[i]-d)/.34))**2;sum+=picks[i+1]*k;w+=k;
 }
 return {d,height:w?sum/w:0};
}
export function coast(x,z){
 if(x<91||x>115||z<27.8||z>55.5)return -99;
 const a=(1-oval(x,z,104.0,43.0,7.4,7.45))*6.10;
 const b=(1-oval(x,z,103.11,36.36,6.45,5.89))*5.55;
 return Math.max(a,b)+Math.max(0,.86-Math.abs(a-b))**2*.22+noise(x*.58,z*.61)*.20;
}

// Water follows a single signed channel through three benches. The two
// short falls and their plunge pools use the same height field as the bank.
export const currentX=z=>104.25+.37*Math.sin((z-39.6)*.69)+.060*(z-40.3);
export function channel(x,z){
 const width=.52+.25*sm((z-39.4)/.66)+.24*sm((z-41.18)/.58)+.079*Math.sin(z*6.1)+.036*Math.cos(z*11.8);
 const stream=(Math.abs(x-currentX(z))-width)+Math.max(0,36.48-z)*3.2+Math.max(0,z-44.52)*3.02;
 const top=(oval(x,z,103.88,37.74,1.40,1.57)-1)*1.02;
 const pool=(oval(x,z,104.52,42.86,1.96,1.22)-1)*1.42;
 return Math.min(stream,top,pool)+noise(x,z)*.032;
}
export function waters(x,z,road=track(x,z).d){
 return {lake:Math.max(channel(x,z),(.56-road)*.92),river:99,brook:99,part:'study'};
}
export function cascadeY(z){
 return .623-.222*sm((z-39.48)/.65)-.194*sm((z-41.32)/.68)-.043*sm((z-43.69)/.62)-.16*sm((z-44.65)/1.19);
}
export function heightAt(x,z,d=coast(x,z)){
 if(d<=0)return sea;
 const r=track(x,z),wet=waters(x,z,r.d).lake,n=noise(x,z),waterY=cascadeY(z);
 const mesa=(1-sm((oval(x,z,102.35,35.08,4.5,3.74)-.58)/.75))*.20;
 const east=(1-sm((oval(x,z,107.77,38.67,2.22,3.9)-.28)/.99))*.115;
 const west=(1-sm((oval(x,z,100.16,39.16,2.5,4.64)-.25)/1.16))*.126;
 const far=sm((44-z)/5.4);
 const bank=.155+.234*far+mesa+east+west+n*.021+.030*Math.sin(x*1.90+z*.52);
 // Positive lip is carved down to the visible water edge. No separate
 // collision-only shelves are needed.
 const y=lerp(waterY+n*.0025,bank,sm((wet+.011)/.78));
 const path=lerp(y,r.height,1-sm((r.d-.42)/.69));
 return lerp(sea,path,sm(d/1.13));
}
export function pigment(x,z,y,d){
 const n=.52+.48*noise(x,z),r=track(x,z),wet=waters(x,z,r.d).lake;
 if(d<=0)return rgb([32,122,150],[107,183,162],sm((d+1.12)/1.12));
 if(wet<.025){
  const foam=sm((z-39.48)/.15)*(1-sm((z-40.14)/.31))*.93+sm((z-41.30)/.14)*(1-sm((z-42.02)/.35))*.96;
  const lace=.5+.5*Math.sin(x*40.0+noise(x,z)*2.1);
  return rgb(rgb([32,126,144],[80,189,173],sm((wet+.63)/.70)*.74+n*.14),[170,226,219],cl(foam*(.45+.38*lace)+sm((wet+.10)/.14)*.22));
 }
 const vx=heightAt(x+.13,z)-heightAt(x-.13,z),vz=heightAt(x,z+.13)-heightAt(x,z-.13), steep=sm((Math.hypot(vx,vz)-.024)/.077);
 const stripes=.5+.5*Math.sin(y*113+x*.45+z*.41),shade=sm((.50-d)/.44);
 const clear=sm(1-oval(x,z,105.3,44.15,3.31,2.04))*.32+sm(1-oval(x,z,106.65,36.86,2.71,2.55))*.47;
 const moss=rgb([53,97,62],[158,184,91],cl(n*.63+clear));
 const rock=rgb([94,110,99],[179,175,135],stripes*.81);
 let c=rgb(moss,rock,steep*.89);
 c=rgb(c,[105,148,111],sm((.56-wet)/.56)*.66);
 c=rgb(c,[202,195,140],shade*(1-.6*steep)*.61);
 const path=sm((.57-r.d)/.23);
 return rgb(c,rgb([147,126,90],[217,188,126],n*.87),path*.89);
}

const trees=[];
const patches=[
 [99.8,45.65,2.43,2.55,32],[101.19,46.56,2.40,2.39,27],[99.04,41.11,2.64,2.68,31],
 [100.02,35.91,2.93,2.36,31],[103.7,33.56,3.55,1.95,34],
 [108.79,40.48,2.22,3.04,29],[108.15,36.22,2.21,2.41,22],[105.87,46.66,2.09,1.88,21],
];
for(const [a,b,rx,rz,count] of patches){
 for(let i=0;i<count;i++){
  const k=(i+Math.floor(a*14+b*40)),t=i*2.399,r=Math.sqrt(rnd(k)),x=a+Math.cos(t)*r*rx,z=b+Math.sin(t)*r*rz;
  const radius=.128+rnd(k+78)*.095,size=.29+rnd(k+15)*.34;
  if(track(x,z).d<.53+radius||waters(x,z).lake<.16||coast(x,z)<.53)continue;
  if(trees.some(t=>Math.hypot(t.x-x,t.z-z)<.43))continue;
  const bright=rnd(k+35);
  const broad=i%4===2||i%9===1;
  // Low canopy at the entrance keeps the party readable; tall broadleaf
  // crowns collect on the sides of the gorge rather than in the path.
  const stature=z>46.03&&x>100.17&&x<102.03?size*.61:size;
  trees.push({x,z,type:broad?'springBroad':'tree',size:stature,radius,broad:i%4!==0,color:rgb([41,91,62],[132,174,77],bright)});
 }
}
const features=[
 {x:100.47,z:38.63,type:'ancient',size:.74,radius:.30},
 {x:103.17,z:40.57,type:'mossRock',size:.67,radius:.23},
 {x:105.74,z:40.24,type:'mossRock',size:.53,radius:.20},
 {x:102.35,z:42.77,type:'mossRock',size:.39,radius:.16},
 {x:106.31,z:41.28,type:'mossRock',size:.41,radius:.15},
];
const undergrowth=[];
for(const [a,b,u,v,count] of [[106.2,43.58,2.32,1.31,59],[103.8,45.9,2.92,1.42,53],[101.96,40.98,2.3,1.40,43],[106.45,37.59,1.51,1.31,36],[102.64,36.14,1.55,1.31,35],[99.7,46.8,1.21,1.82,39]]){
 for(let i=0;i<count;i++){
  const k=i+Math.floor(a*11+b*7),t=i*2.399,f=Math.sqrt(rnd(k)),x=a+Math.cos(t)*u*f,z=b+Math.sin(t)*v*f;
  const distance=track(x,z).d,w=waters(x,z,distance).lake;
  if(coast(x,z)<.30||w<.08||distance<.34)continue;
  const type=w<.48?'reed':i%4===2?'fern':'flower';
  undergrowth.push({x,z,type,size:.044+.102*rnd(k+119),radius:0,color:i%7===2?[246,220,137]:i%4===2?[222,169,188]:[240,236,209]});
 }
}
export const props=[...trees.filter(t=>!features.some(p=>Math.hypot(t.x-p.x,t.z-p.z)<p.radius+t.radius+.19)),...features,...undergrowth];
export function obstacle(x,z){return props.some(p=>p.radius>0&&(x-p.x)**2+(z-p.z)**2<p.radius**2);}
