// Contiguous garment IDs of the archived 2026-12-17, 12,454-vertex C2.
const legs=[[8608,8809,1],[9447,9645,-1]];
// Inner blue hip cloth from the C2 export; the hand influences were excluded.
const underlayer=[
 8,9,10,11,13,14,15,16,23,24,25,166,167,168,170,171,173,
 182,183,216,217,443,444,450,451,452,453,454,655,656,657,658,659,660,
 685,686,908,909,910,911,912,913,1126,1128,1129,1141,1159,1165,1166,1409,1410,
 1411,1412,1597,1598,1599,1610,1614,1631,1632,1633,1635,1636,1649,1654,1655,1656,1657,
 1892,1893,1894,1895,2083,2084,2085,2086,2099,2100,2101,2111,2112,2337,2338,2341,2344,
 2345,2523,2524,2525,2526,2527,2529,2538,2547,2548,2565,2756,2757,2766,2767,2768,2769,
 2770,2974,2975,2992,2993,2994,2995,2996,3009,3010,3011,3012,3013,3214,3407,3408,3409,
 3410,3411,3412,3413,3414,3420,3438,3439,3676,3677,3678,3679,3682,3683,3859,3860,3866,
 3895,3896,4102,4103,4104,4105,4110,4111,4274,4281,4299,4302,4586,4587,4588,4589,4596,
 4762,4763,4764,4772,4773,4780,4781,4782,4783,4801,4802,4805,4806,4807,5047,5048,5049,
 5050,5051,5052,5053,5059,5060,5271,5272,5275,5276,5297,5298,5299,5300,5301,5302,5303,
 5330,5331,5538,5546,5729,5730,5731,5732,5747,5748,5761,5762,5778,5779,5780,5781,5784,
 5785,5980,5981,5992,5993,6179,6180,6181,6186,6209,6210,6462,6466,6631,6632,6633,6634,
 6635,6636,6642,6661,6662,6663,6901,6903,6904,6905,7134,7135,7138,7139,7140,7141,7158,
];
const sat=v=>Math.max(0,Math.min(1,v));
const smooth=v=>{const k=sat(v);return k*k*(3-2*k);};

export function prepareHakamaFit(geo){
 const p=geo.attributes.position.array;
 if(geo.attributes.position.count!==12454)return {trimmedTriangles:0,changedVertices:[],applyFrames(){}};
 const rig=legs.map(([start,end,sign])=>{
  const seam=[],move=[];
  for(let i=start;i<end;i++){
   const y=p[i*3+1];
   if(y>.621)seam.push(i);
   if(y>.52)move.push([i,smooth((y-.52)/.074)]);
  }
  return {sign,seam,move};
 });
 const lining=underlayer.map(i=>[i,smooth((p[i*3+1]-.50)/.049)*smooth((.73-p[i*3+1])/.031)]);
 const old=geo.index.array,out=[];
 for(let i=0;i<old.length;i+=3){
  const a=old[i],b=old[i+1],c=old[i+2];
  const leg=legs.some(([s,e])=>a>=s&&b>=s&&c>=s&&a<e&&b<e&&c<e);
  if(leg&&Math.max(p[a*3+1],p[b*3+1],p[c*3+1])>.621)continue;
  out.push(a,b,c);
 }
 // Remove the top rim faces, not the thigh panels or any of the upper clothing.
 geo.setIndex(out);
 const changedVertices=[...new Set([...rig.flatMap(leg=>leg.move.map(x=>x[0])),...underlayer])];
 function apply(a,offset,scale,integer){
  const centers=rig.map(({seam})=>{
   let x=0,z=0;
   for(const i of seam){const k=offset+i*3;x+=a[k];z+=a[k+2];}
   return [x*scale/seam.length,z*scale/seam.length];
  });
  const mx=(centers[0][0]+centers[1][0])/2,mz=(centers[0][1]+centers[1][1])/2;
  const quantize=integer?Math.round:v=>v;
  for(let r=0;r<2;r++){
   const {sign,move}=rig[r],cz=centers[r][1];
   for(const [i,w] of move){
    const k=offset+i*3,x=a[k]*scale,z=a[k+2]*scale;
    const dx=sign*(x-mx)-.108;
    if(dx<=0)continue;
    a[k]=quantize((x-sign*dx*.95*w)/scale);
    a[k+2]=quantize((z-(z-cz)*.18*w*smooth(dx/.085))/scale);
   }
  }
  // Draw the hidden liner inward as well, so it cannot show through the red outer fabric.
  for(const [i,w] of lining){
   const k=offset+i*3,x=a[k]*scale,z=a[k+2]*scale;
   a[k]=quantize((x-(x-mx)*w*.10)/scale);
   a[k+2]=quantize((z-(z-mz)*w*.22)/scale);
  }
 }
 apply(p,0,1,false);
 return {trimmedTriangles:(old.length-out.length)/3,changedVertices,applyFrames(frames,width,scale){
  for(let f=0;f<frames.length;f+=width)apply(frames,f,scale,true);
 }};
}
