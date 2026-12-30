// Future islands are authored in the already adopted atlas, in world metres.
// They are real land in the shared geographic space, not decorative scenery.
// Fine relief, plants, roads, settlements and walkable unlocks are later work.
import {COASTS} from './world-expedition-geography.mjs?v=worldAtlas2';
import {coastAt,UNIT,WORLD_WIDTH,WORLD_HEIGHT} from './world-expedition-model.mjs?v=worldAtlasMain1';
import {SEA} from './overland.mjs?v=woodworkVillage1';
export const OUTLINE_ISLANDS=Object.freeze(Object.keys(COASTS).filter(id=>id!=='west'&&id!=='wind').map(id=>{
 const pts=COASTS[id].map(([x,z])=>[x*UNIT,z*UNIT]);
 return Object.freeze({id,minX:Math.min(...pts.map(p=>p[0])),maxX:Math.max(...pts.map(p=>p[0])),minZ:Math.min(...pts.map(p=>p[1])),maxZ:Math.max(...pts.map(p=>p[1]))});
}));
const near=(b,x,z,pad)=>x>=b.minX-pad&&x<=b.maxX+pad&&z>=b.minZ-pad&&z<=b.maxZ+pad;
export function outlineChunkAt(i,j,chunkSize){
 const x=i*chunkSize,z=j*chunkSize;
 return OUTLINE_ISLANDS.some(b=>x<=b.maxX+3&&x+chunkSize>=b.minX-3&&z<=b.maxZ+3&&z+chunkSize>=b.minZ-3);
}
export function futureIslandTerrain(x,z){
 if(!Number.isFinite(x)||!Number.isFinite(z)||x<0||x>=WORLD_WIDTH||z<0||z>=WORLD_HEIGHT||!OUTLINE_ISLANDS.some(b=>near(b,x,z,8)))return null;
 const {region,shore}=coastAt(x,z);
 if(!OUTLINE_ISLANDS.some(b=>b.id===region)||shore<-8)return null;
 // Keep the actual coast at the shared sea height; a very gentle interior
 // is only an outline, not an invented mountain or final forest terrain.
 const t=Math.max(0,Math.min(1,shore/4)),y=shore<=0?SEA+Math.max(-4,shore*.45):SEA+(.12*shore*(1-t)+1.25*t);
 return {x,z,shore,region:'adjacent',outlineIsland:region,kind:shore>0?'land':'sea',y,road:Infinity,forest:0,crack:0,ridge:0,ravine:0,bridge:false};
}
