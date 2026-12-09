// Independent art study: nothing here defines the sequel's actual final boss.
const sea=-.085, clamp=x=>Math.max(0,Math.min(1,x)), sm=x=>(x=clamp(x),x*x*(3-2*x));
const lerp=(a,b,k)=>a+(b-a)*k,rgb=(a,b,k)=>a.map((v,i)=>lerp(v,b[i],k));
const wave=(x,z)=>.49*Math.sin(x*2.8+z*2.3)+.34*Math.cos(x*5.8-z*3.21)+.17*Math.sin(x*12.3+z*13.1);
const oval=(x,z,a,b,u,v)=>Math.hypot((x-a)/u,(z-b)/v);
const rand=i=>{const r=Math.sin(i*54.379+1.88)*12718.924;return r-Math.floor(r);};
export const id='citadel',exclusive=true,camera='islandHighland',region=[89,115,28,56];
export const start='keepArrival',goal='keepGate',reset='灰哭の尾根から';
export const marks={
 keepArrival:[102.55,44.80,'灰哭の尾根','field'],
 keepTorii:[104.0,42.83,'崩れ鳥居','gate'],
 keepSpan:[104.68,40.27,'火裂けの石渡り','bridge'],
 keepBell:[105.12,37.94,'弔いの鐘楼','lookout'],
 keepGate:[103.58,35.70,'黒燼の居城・外郭門','castle'],
 keepLedge:[100.73,42.33,'逆さ岩の見張り台','lookout'],
};
const elevations={keepArrival:.295,keepTorii:.337,keepSpan:.377,keepBell:.526,keepGate:.572,keepLedge:.391};
const paths=[
 ['keepArrival','keepTorii',[[103.14,44.44,.304],[103.70,44.12,.320],[104.06,43.51,.331]]],
 ['keepTorii','keepSpan',[[103.84,42.16,.343],[104.01,41.57,.353],[104.52,40.97,.368]]],
 ['keepSpan','keepBell',[[104.84,39.66,.397],[105.51,39.24,.445],[105.65,38.64,.491]]],
 ['keepBell','keepGate',[[104.41,37.56,.543],[103.92,36.98,.557],[103.64,36.38,.572]]],
 ['keepArrival','keepLedge',[[101.85,44.53,.310],[101.39,43.91,.344],[100.91,43.16,.380]]],
 ['keepLedge','keepTorii',[[101.59,42.86,.375],[102.42,43.28,.354],[103.19,43.58,.341],[104.06,43.51,.331]]],
];
const endpoint=k=>[...marks[k].slice(0,2),elevations[k]];
export const roads=paths.map(([a,b,pts])=>[a,b,pts.map(p=>p.slice(0,2))]);
const segments=paths.flatMap(([a,b,v])=>{
 const l=[endpoint(a),...v,endpoint(b)];
 return l.slice(1).map(([x,z,h],i)=>{
  const [u,w,y]=l[i],a=x-u,b=z-w;
  return [u,w,y,a,b,h-y,1/(a*a+b*b)];
 });
});
export function track(x,z){
 let best=100;const near=[];
 for(const [u,v,y,a,b,h,k] of segments){
  if(Math.abs(x-u)>Math.abs(a)+1.3||Math.abs(z-v)>Math.abs(b)+1.3)continue;
  const t=clamp(((x-u)*a+(z-v)*b)*k),d=Math.hypot(x-u-a*t,z-v-b*t);
  best=Math.min(best,d);near.push(d,y+h*t);
 }
 let sum=0,weight=0;
 for(let i=0;i<near.length;i+=2){
  const w=(1-sm((near[i]-best)/.36))**2;sum+=near[i+1]*w;weight+=w;
 }
 return {d:best,height:weight?sum/weight:0};
}
export function coast(x,z){
 if(x<91||x>114||z<27.8||z>52)return -99;
 const a=(1-oval(x,z,103.63,43.91,6.15,6.44))*5.70;
 const b=(1-oval(x,z,103.04,35.63,6.72,6.18))*5.80;
 const join=Math.max(0,.72-Math.abs(a-b))/.72;
 return Math.max(a,b)+join*join*.18+wave(x*.42,z*.55)*.35;
}
export function fissure(x,z){
 const center=40.30+.58*Math.sin((x-102.3)*.72)+.19*Math.sin((x-102.3)*2.1);
 const primary=Math.abs(z-center)-(.24+.30*sm((105.5-x)/4.2)+.08*wave(x,z));
 const fork=Math.abs(z-(41.12-.46*(x-101.1)+.13*Math.sin((x-100.2)*3.1)))-.19;
 return x<102.6&&x>97?Math.min(primary,lerp(fork,9,1-sm((102.6-x)/.64)*sm((x-97)/.50))):primary;
}
export function waters(x,z,road=track(x,z).d){
 // The same signed edge carves the lava bed, colors it, and blocks movement.
 return {lake:Math.max(fissure(x,z),(.57-road)*.94),river:99,brook:99,part:'study'};
}
export function heightAt(x,z,d=coast(x,z)){
 if(d<=0)return sea;
 const r=track(x,z),cut=waters(x,z,r.d).lake,n=wave(x,z);
 const north=1-sm((z-35.5)/8.5),plate=1-sm((oval(x,z,102.82,34.1,4.7,2.91)-.64)/.60);
 const knobs=(1-sm((oval(x,z,98.38,37.24,1.18,2.13)-.17)/.99))*.28
  +(1-sm((oval(x,z,107.82,36.0,1.22,2.6)-.14)/1.04))*.30
  +(1-sm((oval(x,z,107.61,44.01,1.72,2.45)-.22)/.81))*.19;
 const shelf=.21+n*.026+.17*north+.19*plate+knobs+.05*Math.sin(z*1.49-x*.63);
 const slope=lerp(.011+n*.004,shelf,sm((cut+.023)/.54));
 const h=lerp(slope,r.height,1-sm((r.d-.43)/.68));
 return lerp(sea,h,sm(d/.65));
}
export function pigment(x,z,y,d){
 const n=.52+.44*wave(x,z),r=track(x,z),rift=waters(x,z,r.d).lake;
 if(d<=0)return rgb([37,28,48],[102,45,64],sm((d+1.2)/1.2));
 if(rift<.020){
  const vein=.5+.5*Math.sin(x*15+z*26+wave(x*1.7,z*1.3)*2.9);
  return rgb([120,17,30],[255,111,34],(1-sm((rift+.22)/.29))*.58+vein*.36);
 }
 const vx=heightAt(x+.115,z)-heightAt(x-.115,z),vz=heightAt(x,z+.115)-heightAt(x,z-.115);
 const rock=sm((Math.hypot(vx,vz)-.024)/.069),strata=.5+.5*Math.sin(y*113+x*.40+z*.49);
 let color=rgb(rgb([57,52,68],[106,80,91],n),rgb([41,39,54],[110,94,113],strata*.83),rock);
 const ember=sm((.66-rift)/.66)*(.58+.18*n);color=rgb(color,[128,41,56],ember);
 const dust=sm((.14-y)/.25)*sm((.78-d)/.67);color=rgb(color,[104,67,80],dust);
 const route=sm((.57-r.d)/.25);
 const blocks=.5+.5*Math.sin(z*18+x*11+.55*Math.sin(x*14-z*9));
 return rgb(color,rgb([117,92,95],[179,141,121],n*.57+blocks*.27),route*.93);
}

export const stronghold={type:'keep',x:102.96,z:33.88,w:3.96,d:1.92};
const fixed=[
 stronghold,{type:'outerGate',x:103.62,z:34.88,w:2.18,d:.48},
 {type:'brokenTorii',x:104.00,z:42.83,w:1.74,d:.47},{type:'bell',x:106.56,z:37.94,w:.67,d:.63},
 {type:'fang',x:99.55,z:42.12,size:.58,radius:.26},{type:'fang',x:100.02,z:41.52,size:.46,radius:.22},
];
const fields=[[100.13,43.04,2.6,2.52,29],[106.65,44.44,2.4,2.58,24],[99.63,37.98,2.03,3.25,32],[107.25,37.64,2.26,2.87,33],[103.0,31.7,3.7,1.65,24]];
const scattered=[];
for(const [a,b,u,v,count] of fields)for(let i=0;i<count;i++){
 const k=i+Math.round(a*17+b*80),theta=i*2.399,r=Math.sqrt(rand(k));
 const x=a+Math.cos(theta)*u*r,z=b+Math.sin(theta)*v*r;
 const size=.15+rand(k+71)*.36,radius=size*.43;
 if(coast(x,z)<.42||waters(x,z).lake<.19||track(x,z).d<.51+radius)continue;
 if(fixed.some(p=>Math.hypot(p.x-x,p.z-z)<(p.w??.6)*.58+.20)||scattered.some(p=>Math.hypot(p.x-x,p.z-z)<p.radius+radius+.19))continue;
 scattered.push({type:i%5===3?'fang':'rock',x,z,size,radius,color:rgb([49,45,60],[105,90,103],rand(k+30))});
}
const lamps=[];
for(const [x,z] of [[103.42,43.11],[104.60,42.42],[104.05,40.88],[105.45,40.06],[104.27,40.02],[105.99,39.69],[104.6,37.02],[103.02,36.38],[104.21,35.88],[102.92,35.85]]){
 if(track(x,z).d>.59&&coast(x,z)>.21&&waters(x,z).lake>.06)lamps.push({type:'ember',x,z,size:.15,radius:.062});
}
export const props=[...fixed,...scattered,...lamps];
export function obstacle(x,z){
 if(Math.abs(x-stronghold.x)<stronghold.w*.50+.12&&Math.abs(z-stronghold.z)<stronghold.d*.50+.10)return true;
 // Gate passage stays open; only the two columns collide.
 for(const p of fixed.filter(p=>p.type==='outerGate'||p.type==='brokenTorii')){
  if(Math.abs(z-p.z)<p.d*.51&&Math.abs(Math.abs(x-p.x)-p.w*.425)<.21)return true;
 }
 if(Math.abs(x-106.56)<.32&&Math.abs(z-37.94)<.34)return true;
 return props.some(p=>p.radius>0&&(x-p.x)**2+(z-p.z)**2<p.radius**2);
}
