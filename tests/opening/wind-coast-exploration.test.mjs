import test from 'node:test';
import assert from 'node:assert/strict';
import {WIND_NORTHWEST_TRAIL,WIND_NORTHWEST_TREASURE} from '../../game/wind-road-stops.mjs';
import {windTerrain,windFloor,windWalkable,walkWind,toContinuousWorld,continuousWalkable} from '../../game/wind-field-model.mjs';
import {LOOT,fieldLootTarget,claimLoot} from '../../game/exploration-loot.mjs';
import {equipmentEmpty} from '../../game/equipment.mjs';
import {migrateInventory} from '../../game/inventory.mjs';
test('northwestern cove is a real, continuous, returnable walking detour on existing terrain',()=>{
 for(const route of [WIND_NORTHWEST_TRAIL,[...WIND_NORTHWEST_TRAIL].reverse()]){
  let p={...route[0]};
  for(let i=1;i<route.length;i++){
   const q=route[i],dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz);
   assert.ok(walkWind(p,dx,dz,d)>d-.04,JSON.stringify({i,p,q}));
   assert.ok(Math.hypot(p.x-q.x,p.z-q.z)<.1);
  }
 }
 for(let i=1;i<WIND_NORTHWEST_TRAIL.length;i++){
  const a=WIND_NORTHWEST_TRAIL[i-1],b=WIND_NORTHWEST_TRAIL[i],n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.2);
  let last=windFloor(a);
  for(let k=0;k<=n;k++){
   const p={x:a.x+(b.x-a.x)*k/n,z:a.z+(b.z-a.z)*k/n};
   assert.ok(windWalkable(p.x,p.z,.24),JSON.stringify(p));
   const w=toContinuousWorld(p);assert.ok(continuousWalkable(w.x,w.z,.16,true,true,true));
   const h=windFloor(p);assert.ok(Math.abs(h-last)<.4,JSON.stringify({p,h,last}));last=h;
  }
 }
 const t=windTerrain(WIND_NORTHWEST_TREASURE.x,WIND_NORTHWEST_TREASURE.z);
 assert.equal(t.kind,'land');assert.ok(t.shore>.32&&t.shore<2.7);assert.ok(t.y<1.7);
 const q=LOOT['wind-northwest-shell'];assert.equal(q.visible,undefined);
 const p=toContinuousWorld(WIND_NORTHWEST_TREASURE);
 const found=fieldLootTarget('world',p,[0,-1],[]);assert.equal(found.id,'wind-northwest-shell');
 let r=claimLoot(found.id,[],migrateInventory({hp:42,mp:15,items:0}),equipmentEmpty(),0);
 assert.equal(r.equipment.bag.tideCharm,1);
 assert.equal(fieldLootTarget('world',p,[0,-1],r.handled),null);
 assert.equal(claimLoot(found.id,r.handled,r.vitals,r.equipment,r.money).status,'taken');
});
test('exposed mountain face is not walkable below the old height limit, while paths and beaches remain accessible',async()=>{
 const W=await import('../../game/wind-field-model.mjs');
 const rock={x:179,z:125};
 assert.equal(W.windWalkable(rock.x,rock.z),false);
 assert.equal(W.continuousWalkable(...Object.values(W.toContinuousWorld(rock)),.16,true,true,true),false);
 assert.ok(WIND_NORTHWEST_TRAIL.every(p=>W.windWalkable(p.x,p.z)),'preserve the new beach detour');
 const safe=W.restoreWindRoadPosition(rock,true);
 assert.ok(safe&&W.windWalkable(safe.x,safe.z)&&Math.hypot(safe.x-rock.x,safe.z-rock.z)<8,'old saves on a cliff recover nearby');
});
