import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {buildOverland} from '../../game/overland-scene.mjs';
import {repairShot,REPAIR_SECONDS} from '../../game/earth-repair.mjs';
import {worldCrackCenter,overlandWalkable} from '../../game/overland.mjs';
test('repair film has a stable start, visible gradual healing and a final continuous road',()=>{
 const scene=new T.Scene(),stage=buildOverland(scene,true,true,false,false);
 const broken=scene.getObjectByName('world-earth-fissure'),healed=scene.getObjectByName('world-earth-restored');
 const p=broken.geometry.attributes.position.array,final=healed.geometry.attributes.position.array;
 let index=1;for(let i=1;i<p.length;i+=3)if(final[i]-p[i]>final[index]-p[index])index=i;
 assert(final[index]-p[index]>3);
 const before=p[index];
 stage.setRepairProgress(.45);assert(p[index]>before+.5&&p[index]<final[index]-.5);
 assert.equal(stage.isResolved(),false);
 assert.equal(overlandWalkable(worldCrackCenter(-10),-10,.18,false,false),false);
 stage.setRepairProgress(1);assert.equal(stage.isResolved(),true);assert(healed.visible&&!broken.visible);
 stage.setResolved(false);assert.equal(p[index],before);assert(broken.visible&&!healed.visible);
 for(const aspect of [.46,1.6]){assert.equal(repairShot(0,aspect).progress,0);assert(repairShot(REPAIR_SECONDS/2,aspect).progress>0);assert.equal(repairShot(REPAIR_SECONDS,aspect).progress,1);}
});
