import {addForestDepth,addUnderstory,forestSeeds} from './nature-craft.mjs?v=rockPaint1';
import {fitBankPlants} from './sawane-painted.mjs?v=rockPaint1';
import {regionalWoodland} from './sawane-regional-tree.mjs?v=cameraClear1';

const noise=(x,z)=>{const a=Math.sin(x*65.2+z*28.7)*43758.54;return a-Math.floor(a);};
export function addRegionalForestDepth(scene,pockets,ground,nearby,soft,limit=78){
 const atlas=scene.userData.regionalTreeAtlas;
 if(!scene.userData.sawaneRegional||!atlas)return addForestDepth(scene,pockets,ground,nearby,soft);
 const seeds=forestSeeds(pockets,ground,nearby,soft);
 // Preserve the distribution across all of the authored pockets, not just the first ones.
 const stride=Math.max(1,seeds.length/limit);
 const planting=Array.from({length:Math.min(seeds.length,limit)},(_,i)=>{
  const p=seeds[Math.floor(i*stride)],h=p.tall;
  return {x:p.x,y:p.y,z:p.z,kind:p.pine?'cedar-far':'maple-far',angle:p.turn,sx:h*.94,sy:h,sz:h*.92,tone:.83+.13*noise(p.x,p.z)};
 });
 const grove=regionalWoodland(planting,atlas,'regional-forested-ridges');
 if(grove)scene.add(grove);
 return planting.length;
}
export function addRegionalUnderstory(scene,pockets,eligible,soft,limit=65){
 const atlas=scene.userData.regionalHerbAtlas;
 if(!scene.userData.sawaneRegional||!atlas)return addUnderstory(scene,pockets,eligible,soft);
 const planting=[];
 const budget=Math.max(5,Math.min(90,limit));
 const density=Math.max(5,Math.floor(budget/Math.max(1,pockets.length)));
 for(const [i,[cx,cz,rx,rz,n,form]] of pockets.entries()){
  const count=Math.min(n,density);
  for(let j=0;j<count;j++){
   const a=j*2.39996+i*.69,q=Math.sqrt((j+.35)/count);
   const x=cx+Math.cos(a)*rx*q,z=cz+Math.sin(a)*rz*q;
   const y=eligible(x,z,form);
   if(!Number.isFinite(y)||planting.some(v=>Math.hypot(x-v.x,z-v.z)<.43))continue;
   const kind=form==='reed'?'susuki':form==='flower'?(j%3?'sorrel':'shrub'):'fern';
   planting.push({kind,x,y:y-.019,z,h:.23+.33*noise(i,j),seed:a});
  }
 }
 const patch=fitBankPlants(planting,atlas,budget);
 if(patch){patch.name='regional-painted-understory';scene.add(patch);}
 return planting.length;
}
