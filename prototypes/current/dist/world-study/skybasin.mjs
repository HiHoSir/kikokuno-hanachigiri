// Ring island and sea bridge. x/z use atlas units; height uses the existing world unit.
export const deck={a:[106.05,32.10],b:[111.00,37.71],half:.47,baseA:.43,baseB:.62,sag:.154};
const {a,b}=deck,dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),nx=-dz/L,nz=dx/L;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const smooth=v=>(v=clamp(v),v*v*(3-2*v));
const mix=(a,b,t)=>a+(b-a)*t;
export const deckAt=(t,v=0)=>[mix(a[0],b[0],t)+nx*v,mix(a[1],b[1],t)+nz*v];
export const deckHeight=t=>mix(deck.baseA,deck.baseB,t)-deck.sag*4*t*(1-t);
export function span(x,z){
 const t=((x-a[0])*dx+(z-a[1])*dz)/(L*L),v=(x-a[0])*nx+(z-a[1])*nz;
 return {t,v,walk:t>=-.006&&t<=1.006&&Math.abs(v)<=deck.half,y:deckHeight(clamp(t))};
}
export const rise=[[102.24,29.68,.055],[102.92,30.25,.12],[103.48,30.95,.19],[104.24,31.19,.26],[104.97,31.67,.34],[106.05,32.10,.43]];
export const rim=[[111,37.71,.62],[112.32,37.26,.78],[113.59,37.1,.95],[115.39,36.85,1.10],[116.80,37.60,1.18],[117.42,37.99,1.19]];
export const down=[[111,37.71,.62],[111.61,38.86,.54],[112.4,39.67,.43],[113.77,39.64,.34],[113.31,40.66,.28],[114.5,41.14,.169],[115.48,41.43,.154]];
export const bench=[[115.48,41.43,.154],[115.19,42.36,.151],[115.47,43.26,.16],[116.55,44.17,.185],[117.84,44.50,.21],[118.68,44.53,.24]];
export const rear=[[118.68,44.53,.24],[119.61,44.79,.34],[121.21,44.78,.42],[122.51,44.26,.51],[123.47,43.67,.59],[124.07,42.92,.73]];
export const rimRear=[[117.42,37.99,1.19],[119.23,37.95,1.08],[120.38,38.17,1.09],[122.39,38.82,.94],[123.13,39.67,.91],[124.07,40.64,.88],[124.07,42.92,.73]];
export const bridgeMid=deckAt(.50);
export const basinCenter=[118.76,41.35];
export const poolY=.018;
export const shelfAlcove=([x,z])=>[x+1.17,z-.50];
export const basinCoast=[
 [109.45,39.5],[109.63,38.74],[110.28,38.1],[110.59,36.89],[111.7,36.08],[113.65,35.25],[115.34,35.72],[116.5,35.38],[119.31,35.56],[120.62,36.49],[123,37.2],[124.22,37.82],[125.75,39.01],[126.23,40.56],[125.69,41.19],[126.63,42.73],[125.35,44.40],[123.35,45.46],[121.07,46.22],[119.53,45.95],[117.1,46.49],[115.63,45.55],[114.65,45.81],[112.43,44.9],[111.02,43.7],[110.5,42.33],[109.64,41.7]
];
const walks=[rise,rim,down,bench,rear,rimRear];
function nearest(x,z,r){
 let d=1e3,h=0;
 for(let i=1;i<r.length;i++){
  const [u,v,w]=r[i-1],[a,b,c]=r[i],dx=a-u,dz=b-v,t=clamp(((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz));
  const m=Math.hypot(x-u-dx*t,z-v-dz*t);if(m<d){h=mix(w,c,t);d=m;}
 }
 return {d,h};
}
export function ringRoad(x,z){
 let out={d:1e3,h:0};
 for(const r of walks){const n=nearest(x,z,r);if(n.d<out.d)out=n;}
 return out;
}
export function basinAt(x,z){
 const [u,v]=basinCenter,a=(x-u)/3.6,b=(z-v)/2.67;
 return Math.hypot(a,b)+Math.sin(a*7+b*5)*.024+Math.cos(a*5-b*7)*.02;
}
export function ringHeight(x,z,d){
 const r=basinAt(x,z),k=ringRoad(x,z),cover=smooth(d/.65);
 const f=smooth((r-.76)/.53),t=.46+.46*smooth((42-z)/4.2)+.12*Math.sin(x*.69+z*.7);
 const jag=(Math.sin(x*4.9+z*3.6)*.044+Math.sin(x*2.0-z*4.1)*.055)*f;
 const height=r<.72?poolY-.010:mix(.08,t,f)+jag;
 const trail=1-smooth((k.d-.30)/.68);
 return mix(-.085,mix(height,k.h,trail),cover);
}
export function ringWalkable(x,z,d){
 if(d<.25||basinAt(x,z)<.756)return false;
 const w=ringRoad(x,z);
 if(w.d<.42)return true;
 // Shelves and cliff shoulders use the actual slope, not the color of the floor.
 const a=ringHeight(x-.22,z,d),b=ringHeight(x+.22,z,d),c=ringHeight(x,z-.22,d),j=ringHeight(x,z+.22,d);
 return Math.max(Math.abs(a-b),Math.abs(c-j))<.147&&basinAt(x,z)>.87;
}
// The falls run from a rock lip into the pool. Panel and foam share this path.
export const fallsLine=[[119.28,38.30,1.035],[119.25,38.55,.95],[119.19,38.76,.68],[119.15,38.97,.33],[119.11,39.60,poolY+.006]];
