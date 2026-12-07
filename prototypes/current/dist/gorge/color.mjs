import {river,WATER,HEAD,FALL_Z,bridge} from './model.mjs';
// Scenic materials are rendered from world positions; the sprite is not graded.
const blend=(a,b,f)=>a+(b-a)*f;
const sat=t=>Math.max(0,Math.min(1,t));
const smooth=t=>{const u=sat(t);return u*u*(3-2*u);};
export function gorgeColor(src,depth,w,h,c,faces,sun){
 const out=new Uint8Array(src.length);
 const {right:r,up:u,depth:d}=c;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=y*w+x,o=i*4,dd=depth[i],du=(c.oy-y-.5)/c.s,dr=(x+.5-c.ox)/c.s;
  let R=56,G=67,B=61;
  if(Number.isFinite(dd)){
   const wx=dr*r[0]+du*u[0]+dd*d[0], wy=du*u[1]+dd*d[1],wz=dr*r[2]+du*u[2]+dd*d[2];
   const rr=src[o],gg=src[o+1],bb=src[o+2],k=i*3,inc=faces[k];
   const lit=smooth((inc-.025)/.81)*(inc>.04?sun(wx,wy,wz,inc,faces[k+1],faces[k+2]):0);
   const px=Math.floor(wx*30),pz=Math.floor(wz*27+wy*29);
   const grain=(((px*151+pz*73+(px*pz)%39)%31+31)%31-15)*.46;
   if(bb>gg+11&&gg>rr+12){
    const white=wy>-.57&&wz>-5.21&&wz<-4.52&&Math.abs(wx+1.81)<.99;
    if(white){
     const stream=Math.sin(wx*30+Math.sin(wy*5)*1.54)*.28+Math.sin(wx*76+wy*3)*.19;
     const mist=(1-smooth((wy+.55)/2.7))*.35;
     const f=sat(.30+stream*.54+mist+grain*.011);
     R=blend(rr,234,f);G=blend(gg,244,f);B=blend(bb,234,f);
    }else{
     const a=Math.sin(wx*8+Math.sin(wz*5)*1.61+Math.sin(wx*22+wz*11)*.33);
     const b=Math.sin(wz*19-wx*4+Math.sin(wx*21+wz*2)*2.4+Math.sin(wz*8+wx*31)*.6);
     const ripple=sat((a+b-.92)*.66);
     const {l,r:bank}=river(wz);
     const above=wy>HEAD-.08;
     const edge=Math.min(wx-l,bank-wx);
     const shelf=(1-smooth((edge-(above?.04:.39))/.76));
     const shoal=shelf*(.32+.34*Math.sin(wz*4+wx*9)+.23*Math.sin(wz*11-wx*15));
     const sheen=Math.max(0,Math.sin(wz*7.7+wx*5.1+Math.sin(wx*8+wz*1.7)*.85));
     const light=above?.95:.67;
     const nearFall=Math.exp(-((wx+1.8)**2*.62+(wz+4.55)**2*.82));
     const reflected=.59*nearFall + .21*ripple*(.43+lit)*light+ .068*sheen**7*lit;
     R=blend(10+rr*.44,193,reflected*.72)+grain+shoal*17;
     G=blend(29+gg*.51,218,reflected*.70)+grain+shoal*48;
     B=blend(47+bb*.51,221,reflected*.71)+grain*.52+shoal*24;
    }
   }else{
    const moss=gg>rr+5&&rr>bb+11;
    const plank=gg<rr*.80&&wx>=bridge.x0-.09&&wx<=bridge.x1+.09&&wz>bridge.z0-.08&&wz<bridge.z1+.08&&wy>.9&&wy<2.0;
    const creek=river(wz), bank=Math.min(Math.abs(wx-creek.l),Math.abs(wx-creek.r));
    const wet=(1-smooth((wy-WATER-.01)/.91))*(1-smooth((bank-.10)/.74));
    const strata=wy*38+Math.sin(wx*5+wz*1.8)*1.8+Math.sin(wz*4.9-wx*1.9);
    const grainWood=Math.sin(wx*83+Math.sin(wz*12+wx*3)*1.35)+Math.sin(wx*37+wz*4.6);
    const tex=moss
      ?Math.sin(wx*37+wz*11)*2.9+Math.sin(wx*14+wy*31+wz*21)*4.5+Math.sin(wx*7.1+Math.sin(wz*5)*1.7)*3.4
      :plank?grainWood*3.45:Math.sin(wx*43+wz*20+wy*35)*2.25+Math.sin(strata)*4.2;
    const ambient=.52+.09*inc-wet*.095;
    R=rr*(ambient+lit*.73)+6+lit*19+tex+grain;
    G=gg*(ambient+lit*.64)+8+lit*12+tex+grain;
    B=bb*(ambient+lit*.40)+19+lit*5+tex*.53+grain*.74+wet*14;
    const haze=sat((-wz-2.8)/11)*.32;
    R=blend(R,163,haze);G=blend(G,163,haze);B=blend(B,141,haze);
   }
  }
  const v=1-.28*smooth(((x/w-.51)**2*2.2+(y/h-.48)**2*1.4)*1.32);
  out[o]=sat(R*v/255)*255;out[o+1]=sat(G*v/255)*255;out[o+2]=sat(B*v/255)*255;out[o+3]=255;
 }
 return out;
}
