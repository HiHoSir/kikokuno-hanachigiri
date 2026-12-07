// Walking-distance shelves. Coordinates come from the same atlas as the
// trails; the land isn't subdivided just for the renderer's benefit.
const clamp=t=>Math.max(0,Math.min(1,t));
const sm=t=>(t=clamp(t),t*t*(3-2*t));
const data=[
 // [region, kind, x, z, width, depth, tilt, height]
 ['east','shelf',94.56,18.91,.91,.58,.51,.089],
 ['east','shelf',95.67,19.44,1.15,.61,.45,.119],
 ['east','shelf',96.83,20.23,1.20,.57,.55,.105],
 ['east','shelf',97.16,17.14,1.04,.51,-.62,.102],
 ['east','shelf',97.69,16.18,.79,.43,-.66,.128],
 ['east','shelf',98.69,18.37,1.09,.57,.40,.108],
 ['east','bench',96.87,13.12,.93,.57,-.48,.116],
 ['east','bench',95.93,11.4,.84,.64,-.54,.095],
 ['east','bench',92.4,10.93,.73,.45,.60,.087],
 ['east','bench',91.64,12.04,.71,.48,.44,.099],
 ['east','bench',98.21,12.19,.90,.62,-.70,.108],
 ['east','bench',101.45,14.80,.86,.54,.43,.067],
 ['east','bench',105.90,16.17,.82,.46,-.80,.091],
 ['east','trench',96.15,18.36,1.15,.22,.78,-.069],
 ['east','trench',96.75,19.64,.82,.23,.86,-.071],
 ['east','trench',98.19,16.75,1.24,.25,.95,-.083],
 ['east','trench',97.32,12.59,.84,.24,-.61,-.074],
 ['east','trench',92.28,11.86,.68,.22,.93,-.059],
 ['east','trench',103.66,22.08,1.64,.32,1.09,-.102],
 ['east','trench',109.23,21.54,1.37,.25,1.34,-.082],
 ['east','trench',112.52,24.58,1.46,.30,-.63,-.092],
 ['main','bench',28.69,26.73,.73,.55,.48,.080],
 ['main','bench',29.92,24.86,.83,.55,.41,.074],
 ['main','bench',27.80,25.72,.74,.57,-.67,.094],
 ['main','bench',31.80,22.98,.82,.45,-.54,.094],
 ['main','bench',34.09,22.02,.82,.56,.62,.109],
 ['main','bench',35.98,20.68,.97,.59,.52,.107],
 ['main','bench',40.28,19.60,.95,.47,.63,.102],
 ['main','bench',42.20,19.14,.94,.55,-.60,.089],
 ['main','bench',44.50,19.92,.95,.50,.56,.115],
 ['main','bench',47.78,20.43,1.08,.57,.75,.112],
 ['main','bench',48.69,18.55,1.08,.59,.62,.117],
 ['main','trench',46.46,19.70,1.22,.26,.63,-.084],
 ['main','trench',49.62,21.82,1.33,.26,-.81,-.095],
 ['main','bench',32.79,11.49,1.18,.50,-.68,.093],
 ['main','bench',33.39,12.67,.82,.51,.56,.083],
 ['main','trench',34.02,11.57,.87,.28,-.64,-.060],
];
// Small bins bound the cost regardless of total atlas size.
const bins=new Map(),key=(x,z)=>Math.floor(x/2)+':'+Math.floor(z/2);
for(const [id,kind,x,z,w,d,a,h] of data){
 const entry={id,kind,x,z,w,d,c:Math.cos(a),s:Math.sin(a),h};
 const r=(w+d)*1.24;
 for(let u=Math.floor((x-r)/2);u<=Math.floor((x+r)/2);u++)
  for(let v=Math.floor((z-r)/2);v<=Math.floor((z+r)/2);v++){
   const k=u+':'+v;
   if(!bins.has(k))bins.set(k,[]);
   bins.get(k).push(entry);
  }
}
const empty={lift:0,face:0,lip:0,worn:0};
export function fieldForm(x,z,id){
 const list=bins.get(key(x,z));
 if(!list)return empty;
 let cut=0,height=0,face=0,lip=0,worn=0;
 for(const f of list){
  if(f.id!==id)continue;
  const dx=x-f.x,dz=z-f.z,t=(dx*f.c+dz*f.s)/f.w,n=(-dx*f.s+dz*f.c)/f.d;
  if(Math.abs(t)>1.28||Math.abs(n)>1.43)continue;
  const a=n+.13*Math.sin(t*4.3+f.x)+.046*Math.sin(t*12.1+f.z);
  if(f.kind==='trench'){
   const u=(1-sm((Math.abs(t)-.20)/.92))*(1-sm((Math.abs(a)-.21)/.91));
   cut=Math.max(cut,-f.h*u);worn=Math.max(worn,u);
   continue;
  }
  const q=Math.hypot(t,a*.92);
  // Broad flat ledges divided by short exposed lips, not rounded bumps.
  const step=(1-sm((q-.65)/.21))*.69+(1-sm((q-.98)/.23))*.31;
  const lean=.84+.16*sm((t+.32)/.9);
  height=Math.max(height,f.h*step*lean);
  const edge=sm((q-.58)/.15)*(1-sm((q-.86)/.12));
  face=Math.max(face,edge*(.70+.30*Math.cos(t*2.5+f.z)));
  lip=Math.max(lip,(1-sm(Math.abs(q-.64)/.16))*.74);
 }
 return {lift:height-cut,face,lip,worn};
}
