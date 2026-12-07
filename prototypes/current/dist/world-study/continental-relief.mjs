// Landmarks at walking scale. These are shaped outcrops and cuts, not
// randomized props or a change to the land/water outline.
const smooth=(v)=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v);};
const cap=(v)=>Math.max(0,Math.min(1,v));
const gauss=(v)=>Math.exp(-v*v);

// Profiles: center, angle, along/across radii, ground lift, local geology.
const formations={
 east:[
  [93.48,17.94,.79,1.23,.68,.26,'marine'],
  [96.36,19.55,.87,1.83,.74,.28,'marine'],
  [97.87,20.53,.93,2.03,.76,.22,'marine'],
  [98.16,16.51,1.24,2.01,1.09,.23,'slate'],
  [96.85,14.12,-.59,2.12,.91,.19,'slate'],
  [90.90,12.30,-.74,1.70,.92,.21,'slate'],
  [95.72,9.35,-.41,2.11,.94,.20,'slate'],
  [99.78,10.58,.57,1.96,.74,.19,'slate'],
  [101.58,15.29,1.0,1.71,.83,.16,'slate'],
  [103.53,12.55,.8,1.55,.68,.17,'slate'],
 ],
 main:[
  [30.34,9.18,-.5,2.02,.58,.17,'moraine'],
  [32.32,10.26,-.7,2.04,.67,.18,'moraine'],
  [34.37,11.60,-.64,1.56,.75,.18,'moraine'],
  [34.35,18.47,.91,1.90,.85,.19,'slate'],
  [42.07,19.91,-.24,2.11,.67,.16,'slate'],
  [46.83,19.25,.74,2.26,.89,.27,'red'],
  [48.78,16.52,.48,1.87,.88,.26,'red'],
  [51.55,20.38,.65,1.94,.76,.21,'red'],
  [49.41,22.1,.64,1.77,.76,.16,'red'],
  [55.46,22.13,.46,2.62,.75,.12,'dunes'],
  [59.69,21.73,.32,2.10,.78,.12,'dunes'],
  [62.89,23.57,.49,2.23,.71,.11,'dunes'],
 ]
};
// Side valleys run downhill in coherent lines. Raised ribs sit between cuts.
const gullies={
 east:[
  [95.55,20.25,.94,2.65,.32,.125],
  [97.09,18.08,1.18,2.44,.34,.14],
  [97.75,14.0,.82,2.39,.34,.12],
  [90.10,11.21,-.70,2.02,.36,.10]
 ],
 main:[
  [32.84,11.22,-.67,2.33,.36,.10],
  [47.77,19.28,.69,2.78,.32,.145],
  [50.58,21.40,.98,2.25,.29,.11]
 ]
};
for(const entries of [...Object.values(formations),...Object.values(gullies)]){
 for(const a of entries){const angle=a[2];a.push(Math.cos(angle),Math.sin(angle));}
}
const flat={height:0,cut:0,stone:0,grain:0,kind:''};
export function continentalShape(x,z,id,shore){
 const list=formations[id];
 if(!list||shore<.055||x<27||x>105||z<6||z>27)return flat;
 let height=0,cut=0,stone=0,grain=0,kind='';
 for(const [a,b,,l,w,v,s,c,t] of list){
  const dx=x-a,dz=z-b;
  if(Math.abs(dx)>l+w||Math.abs(dz)>l+w)continue;
  const u=(dx*c+dz*t)/l, side=(-dx*t+dz*c)/w;
  if(Math.abs(u)>=1.18||Math.abs(side)>=1.38)continue;
  const warp=.12*Math.sin(u*4.7+.29)+.06*Math.sin(u*12.4+side*.7);
  const q=Math.hypot(u*.85+.07*Math.sin(side*3),side+warp);
  const caprock=1-smooth((q-.52)/.34);
  const bench=(1-smooth((q-.80)/.36))*.43;
  const shoulder=smooth((1.22-q)/.54);
  if(!shoulder)continue;
  const patch=(s==='dunes'?.85*caprock:.72*caprock)+bench*.49;
  const ledges=shoulder*(s==='moraine'?.23:.34)*Math.sin(q*18.3+u*.69+side*.73);
  height=Math.max(height,v*(patch+ledges*.20));
  let face=smooth((q-.46)/.14)*(1-smooth((q-1.02)/.16))*shoulder;
  if(s==='moraine')face*=.62;
  if(face>stone){
   stone=face;kind=s;
   grain=cap(.49+.39*Math.sin(q*22+u*.61+side*.44)+.12*Math.sin(u*27.7+side*7.1));
  }
 }
 for(const [a,b,,l,w,depth,c,t] of gullies[id]){
  const dx=x-a,dz=z-b;
  if(Math.abs(dx)>l+w||Math.abs(dz)>l+w)continue;
  const along=(dx*c+dz*t)/l;
  if(Math.abs(along)>=1)continue;
  const side=(-dx*t+dz*c)/w-.31*Math.sin(along*3.6)-.13*Math.sin(along*7.3);
  if(Math.abs(side)>2.3)continue;
  cut=Math.max(cut,depth*gauss(side)*(1-smooth((Math.abs(along)-.33)/.67)));
 }
 return {height:height-cut,cut,stone,grain,kind};
}
