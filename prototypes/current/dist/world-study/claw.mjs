// Cross section and paths for the fictional battlefield. x,z are atlas units; h is world height.
export const EAST_EDGE=130;
export const cuts=[
 [[114.0,9.2],[111.9,12.4],[110.35,15.85],[108.86,18.96],[107.65,22.88],[105.75,26.7],[104.1,28.5]],
 [[118.8,10.1],[117.45,13.25],[115.69,16.42],[114.61,19.67],[112.76,23.18],[111.65,27.09],[110.25,29.61],[109.4,31.9]],
 [[124.3,12.15],[122.64,15.48],[120.87,18.96],[119.88,22.1],[118.7,24.96],[117.0,28.7],[116.1,30.5]]
];
export const passRoad=[[104.3,13.8,.62],[105.1,14.55,.70],[106.3,14.2,.82],[107.4,13.54,.88],[108.7,13.55,.91],[109.15,14.0,.92]];
export const descentRoad=[
 [109.15,14.0,.92],[108.38,14.65,.89],[108.15,15.49,.77],[109.46,15.70,.57],[110.3,16.45,.33],[109.2,17.34,.22],[109.1,18.54,.22]
];
export const lowerRoad=[[109.1,18.54,.22],[108.42,20.25,.19],[108.0,21.85,.16],[107.54,23.15,.13],[107.16,24.62,.12],[106.45,25.64,.108],[105.52,26.7,.100]];
export const refugeRoad=[[105.52,26.7,.10],[104.44,27.42,.10],[103.55,28.26,.088],[102.65,28.85,.074],[102.24,29.68,.053]];
export const eastTrail=[[105.52,26.7,.10],[106.65,27.9,.18],[108.0,28.24,.31],[108.95,27.7,.45],[109.26,26.47,.55],[110.44,26.0,.61],[111.35,25.1,.55],[111.62,24.07,.33],[112.78,23.41,.16],[113.54,22.6,.13]];
const all=[passRoad,descentRoad,lowerRoad,refugeRoad,eastTrail];
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const ease=v=>(v=clamp(v),v*v*(3-2*v));
const mix=(a,b,t)=>a+t*(b-a);
function near(x,z,p){
 let d=999,h=0;
 for(let i=1;i<p.length;i++){
  const [a,b,c=0]=p[i-1],[u,v,w=0]=p[i],dx=u-a,dz=v-b,f=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz));
  const r=Math.hypot(x-a-dx*f,z-b-dz*f);if(r<d){d=r;h=mix(c,w,f);}
 }
 return {d,h};
}
const wiggle=(x,z)=>Math.sin(x*2.7+z*3.15)*.13+Math.cos(x*4.31-z*1.56)*.104+Math.sin(z*6.11+x*2.05)*.069;
export function scarAt(x,z){
 let idx=-1,d=99;
 // Signed area deliberately blends to the forest rather than stamping a red rectangle.
 const zone=ease((x-99.15)/6.7)*ease((z-6.15)/5.1)*ease((34.2-z)/6.1)*ease((129.4-x)/4);
 if(zone<.002)return {zone,d,idx,floor:0,wall:0};
 for(let i=0;i<cuts.length;i++){const q=near(x,z,cuts[i]).d;if(q<d){d=q;idx=i;}}
 const center=d+wiggle(x,z),floor=1-ease((center-.33)/.91),wall=ease((center-.30)/.48)*(1-ease((center-.94)/1.10));
 return {zone,d,idx,floor,wall};
}
export function scarHeight(x,z,initial,rim,c){
 if(c.zone<.002)return initial;
 const table=.44+.22*ease((17-z)/8)+.33*ease((x-102)/13)+.14*Math.cos(x*.62-z*.71)+.065*Math.sin(x*1.53+z*.89);
 const floor=.09+.11*ease((26-z)/13)+.019*Math.sin(z*1.6);
 const trench=mix(table+wiggle(x,z)*(.34+.47*c.wall),floor,c.floor);
 let h=mix(initial,trench,c.zone*rim);
 let d=99,w=0;
 for(const p of all){const a=near(x,z,p);if(a.d<d){d=a.d;w=a.h;}}
 const graded=1-ease((d-.28)/.69);
 if(graded>.001)h=mix(h,w+wiggle(x,z)*.029,graded*rim);
 return h;
}
export const clawWalls=[
 [109.18,15.38,.85],[108.53,18.25,.68],[107.26,21.1,.72],
 [115.05,17.89,.77],[113.83,20.99,.75],[111.8,26.46,.67],
 [121.2,18.3,.86],[119.41,23.05,.79]
];
