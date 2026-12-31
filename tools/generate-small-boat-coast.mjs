// Derive the approved calm-water envelope from real atlas land, not decorative
// outlines or a larger bounding box. Re-run when a chapter changes its coast.
import {windTerrain} from '../game/wind-field-model.mjs';
import {writeFileSync} from 'node:fs';
const w=371,h=246,land=new Uint8Array(w*h);
for(let z=0;z<h;z++)for(let x=0;x<w;x++){
 const t=windTerrain(x,z);
 if(t.kind!=='land')continue;
 land[z*w+x]=['preserved','corridor','wind','forest','inner-islet'].includes(t.region)||t.outlineIsland==='fire'?1:2;
}
// Nearest land distances; the closest point outside land is necessarily a
// boundary sample. Only the 24m neighbourhood can alter the permitted zone.
const near=new Float32Array(w*h).fill(Infinity),other=new Float32Array(w*h).fill(Infinity);
for(let z=0;z<h;z++)for(let x=0;x<w;x++){
 const i=z*w+x,v=land[i];if(!v)continue;
 const dest=v===1?near:other;dest[i]=0;
 if(x>0&&x<w-1&&z>0&&z<h-1&&[i-1,i+1,i-w,i+w].every(j=>land[j]===v))continue;
 const r=v===1?24:4;
 for(let dz=-r;dz<=r;dz++)for(let dx=-r;dx<=r;dx++){
  if(x+dx<0||x+dx>=w||z+dz<0||z+dz>=h)continue;
  const d=dx*dx+dz*dz,j=(z+dz)*w+x+dx;
  if(d<dest[j])dest[j]=d;
 }
}
const rows=[];
for(let z=0;z<h;z++){
 const row=[];let first=null;
 for(let x=0;x<=w;x++){
  const i=z*w+x;
  const inner=x>=222&&x<=337&&z>=40&&z<=128&&near[i]<=23**2&&other[i]>=6**2;
  const permitted=x<w&&other[i]>=4**2&&(near[i]<=16**2||inner);
  if(permitted&&first===null)first=x;
  if(!permitted&&first!==null){row.push(first,x-1);first=null;}
 }
 rows.push(row);
}
writeFileSync(new URL('../game/small-boat-coast-data.mjs',import.meta.url),'// Generated from windTerrain by tools/generate-small-boat-coast.mjs. Do not hand-edit.\nexport const SMALL_BOAT_COAST_ROWS='+JSON.stringify(rows)+';\n');
