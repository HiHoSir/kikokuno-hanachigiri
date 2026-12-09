const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
const frac=x=>x-Math.floor(x);
// Broaden the view toward the lake using the existing crop, never a zoom.
export function ridgeVistaAt(x,z,[px,pz]){
 const m=smooth(1-Math.hypot((x-px)*.82,(z-pz)*1.08)/1.67);
 return m>.002?[.50+m*.274,.56+m*.043]:undefined;
}
export function valleyVeil(x,z,y){
 if(y>=.50||x<27.02||x>36.18||z<10.65||z>15.15)return 0;
 const xy=smooth(1-Math.hypot((x-31.6)/4.58,(z-12.9)/2.25));
 return .14*xy*smooth((.50-y)/.28);
}
export function ridgeChisel(x,y,z){
 // Stagger broad fracture planes with thin seams, not a striping
 // shader shared by every face at the same height.
 const column=frac((x*.92+z*.63)+.10*Math.sin(y*17+x*2.8));
 const fold=Math.floor(x*.92+z*.63);
 const bed=frac(y*12.8+z*.47+x*.18+.12*Math.sin(x*4+z*2.4)+fold*.31);
 const seam=smooth((.083-Math.min(bed,1-bed))/.083)
             *smooth((column-.06)/.28)*smooth((.93-column)/.27);
 const shoulder=smooth((bed-.09)/.19)*smooth((.43-bed)/.34);
 return {seam,shoulder};
}
