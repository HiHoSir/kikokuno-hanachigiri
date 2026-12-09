import {biotaScale} from './field-scale.mjs?v=fieldparity1';
import {decoration} from './biota-data.mjs?v=fieldparity1';
const aligned=decoration.map(([x,z,h,t,kind,style,r])=>[x,z,biotaScale(kind,h),t,kind,style,biotaScale(kind,r)]);
export {aligned as decoration};
const hash=new Map(),key=(x,z)=>Math.floor(x)+':'+Math.floor(z);
for(const [x,z,,,,,r] of aligned){
 if(!r)continue;
 // Match the rendered trunk, stone or crate footprint; never the canopy.
 for(let i=Math.floor(x-r-.04);i<=Math.floor(x+r+.04);i++)
  for(let j=Math.floor(z-r-.04);j<=Math.floor(z+r+.04);j++){
   const k=key(i,j);
   if(!hash.has(k))hash.set(k,[]);
   hash.get(k).push([x,z,r]);
  }
}
export const decorationBlocks=(x,z)=>(hash.get(key(x,z))??[]).some(([a,b,r])=>(x-a)**2+(z-b)**2<(r+.03)**2);

const greens={
 pine:[[31,80,79],[82,140,106],[154,174,107]],mixed:[[39,80,64],[94,146,81],[168,180,96]],
 alder:[[43,95,90],[91,154,129],[167,187,124]],maple:[[121,64,40],[187,105,51],[237,165,70]],
 fir:[[42,87,90],[109,157,151],[193,211,203]],scrub:[[90,103,77],[140,149,98],[174,172,111]],
 dry:[[117,108,68],[167,149,97],[214,187,115]]
};
const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
export function placeBiota(tools,wrap){
 for(const item of aligned){
  if(wrap)wrap(item,detail=>plant(tools,item,detail));
  else plant(tools,item,false);
 }
}
function plant({T,Q,P,ground,box,blockerLook},[x,z,h,turn,type,style,r],detail){
  const y=ground(x,z), form=greens[style]??greens.mixed;
  const phase=(Math.sin(turn*13.127+x*4.78+z*1.12)+1)/2;
  const p=(u,v,f)=>P(x+u,y+f,z+v);
  const radial=(angle,rise,radius)=>p(Math.cos(angle)*radius,Math.sin(angle)*radius*.85,rise);
  const col=(t)=>t<.5?lerp(form[0],form[1],t*2):lerp(form[1],form[2],(t-.5)*2);
  if(type==='tree'){
   const isRound=style==='alder'||style==='maple'||style==='mixed'&&phase>.32;
   // Split canopies, lit tips, and visible trunks. Lower crowns have
   // uneven silhouettes rather than repeating the same cone.
   const visibleFoot=r>0&&blockerLook?.(x,z);
   const bark=visibleFoot?[139,104,71]:style==='fir'?[87,91,79]:[89,67,45], trunk=.038+phase*.018;
   const tilt=style==='pine'?.045+phase*.054:phase*.032;
   const ox=Math.cos(turn)*tilt,oz=Math.sin(turn)*tilt;
   for(let i=0;i<3;i++)T(radial(i*2.094+turn,-.025,trunk),radial((i+1)*2.094+turn,-.025,trunk),p(ox*.48,oz*.48,h*.65),lerp(bark,visibleFoot?[172,133,91]:[144,110,73],i*.21));
   const half=(f,s,v,n)=>{
    const ring=[];for(let k=0;k<n;k++){
     const a=turn+k*6.283185/n,r=s*(1+.18*Math.cos(k*13+turn)),off=Math.cos(a)*r,q=Math.sin(a)*r;
     ring.push(p(ox*f+off,oz*f+q*.78,h*(f+.045*Math.sin(a*2))));
    }
    for(let k=0;k<n;k++){
     const lit=.50+.28*Math.cos(turn+(k+.5)*6.283185/n+1.2)+phase*.15;
     T(ring[k],ring[(k+1)%n],p(ox*v+.062*Math.cos(turn+v),oz*v,h*v),col(lit));
     T(ring[(k+1)%n],ring[k],p(ox*f*.50,oz*f*.50,h*(f-.17)),col(lit*.52));
    }
   };
   if(detail&&!isRound){
    // Close view: alternate asymmetric, drooping boughs around the trunk.
    // Dark undersides break the cone silhouette without changing its base.
    for(let j=0;j<6;j++){
     const f=.26+j*.106, n=j<4?7:5;
     for(let i=0;i<n;i++){
      const a=turn+i*2*Math.PI/n+j*.93,dx=Math.cos(a),dz=Math.sin(a);
      const u=h*(1.21-f)*(.81+.27*Math.cos(a*7+j)),w=u*(.24+.07*Math.sin(i*3+j)),cx=ox*f,cz=oz*f;
      const pt=(d,k,e)=>p(cx+(dx*d-dz*k)*u,cz+(dz*d+dx*k)*u,h*f+e);
      const core=pt(.06,0,.060*u),l=pt(.60,-w/u,.05*u),rr=pt(.63,w/u,.018*u);
      const tip=pt(1.04,.035,-.15*u),ridge=pt(.53,0,.25*u),base=pt(.43,0,-.17*u);
      const lit=.48+.12*Math.cos(a+1.7)+.16*f+.05*Math.sin(j*3+i*5);
      T(core,l,ridge,col(lit+.15));T(ridge,l,tip,col(lit+.17));
      T(core,ridge,rr,col(lit));T(rr,ridge,tip,col(lit-.024));
      T(l,base,tip,col(lit*.63));T(tip,base,rr,col(lit*.74));
     }
    }
    half(.72,h*.47,1.05,7);
   }else if(isRound){
    const broad=h*(1.04+phase*.40);
    half(.50,broad,.86,6);half(.70,broad*.72,1.05,5);
   }else{
    half(.39,h*(.98+phase*.27),.76,5);half(.60,h*.80,1.06,5);
   }
  }else if(type==='thicket'||type==='sculpture'){
   const radius=type==='thicket'?.098+h*.84:r*.86,c=type==='sculpture'?[[83,102,105],[132,141,130],[180,178,149]]:form;
   for(let i=0;i<5;i++){
    const a=turn+i*6.283185/5,d=turn+(i+1)*6.283185/5;
    const lower=.012+(i%2)*h*.08;
    T(radial(a,lower,radius),radial(d,lower,radius*.93),p(radius*.145,0,h),lerp(c[0],c[2],.34+Math.cos(a+1)*.23+phase*.37));
   }
  }else if(type==='grass'||type==='flowers'){
   const stem=col(.35+phase*.37), petals=style==='maple'?[244,183,77]:style==='alder'?[168,218,205]:style==='dry'?[221,182,129]:phase>.55?[235,205,135]:[209,216,164];
   for(let j=0;j<(type==='flowers'?2:3);j++){
    const a=turn+j*2.39,k=(.034+phase*.018)*(j-1),u=Math.cos(a),v=Math.sin(a),ht=h*(.70+.30*Math.cos(a*2));
    const f=k+u*.067,g=k+v*.063;
    T(p(k-.016,k+.008,-.002),p(k+.016,k-.008,-.002),p(f,g,ht),lerp(stem,form[2],j*.18));
    if(type==='flowers')T(p(f-.030,g+.009,ht-.003),p(f+.027,g-.009,ht-.003),p(f+.011,g,ht+.025),petals);
   }
  }else if(type==='post'){
   box(x,y-.024,z,.078,h*1.47,.072,[104,81,53]);
   box(x-.023,y+h*.79,z+.013,.20,.061,.055,[152,121,73]);
  }else if(type==='load'||type==='wood'){
   for(let j=0;j<3;j++)box(x+(j-1)*r*.53,y-.013+(j%2)*h*.17,z+(j-1)*.028,r*1.42,h*.47,r*.53,j%2?[161,118,70]:[123,91,59]);
   if(type==='load')box(x,y+h*.43,z+.016,r*1.54,.022,r*1.33,style==='sea'?[122,145,137]:[204,170,104]);
  }else if(type==='crate'){
   box(x,y-.012,z,r*1.61,h*.78,r*1.53,[141,104,60]);
   box(x,y+.021,z+r*.70,r*1.42,.022,.014,[191,148,86]);
  }else if(type==='barrel'){
   const radius=r*.76,ht=h*.94, cap=[166,127,76];
   for(let i=0;i<6;i++){
    const a=i*6.283185/6,d=(i+1)*6.283185/6;
    Q(radial(a,-.012,radius*.87),radial(d,-.012,radius*.87),radial(d,ht,radius),radial(a,ht,radius),lerp([83,66,52],cap,.38+i*.055));
    T(radial(a,ht,radius),radial(d,ht,radius),p(0,ht,0),cap);
    Q(radial(a,ht*.60,radius),radial(d,ht*.60,radius),radial(d,ht*.68,radius*1.02),radial(a,ht*.68,radius*1.02),[74,84,82]);
   }
  }
}
