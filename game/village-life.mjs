// Short, authored daily-life routes. Quest-critical and service NPCs remain
// at their narrative stations. These are local excursions, not random wandering.
const route=(role,x,z,speed,stride,wait,far,home)=>Object.freeze({role,end:Object.freeze({x,z}),speed,stride,wait,rest:Object.freeze([far,home])});
export const VILLAGE_LIFE=Object.freeze({
 'east-port-kite-boy':route('kite',219.8,53.4,.67,.61,.55,2.1,3.1),
 'east-port-kite-girl':route('kite',222.3,53.6,.62,.60,1.65,2.9,3.3),
 'east-port-weaver':route('errand',218,50.35,.53,.66,3.25,4.4,5.6),
 'bridge-cloth-woman':route('errand',191.3,118.2,.53,.66,1.45,4.2,5.3)
});
export function createVillageRoutine(n){
 const config=VILLAGE_LIFE[n.id];if(!config)return null;
 const {x,z,yaw}=n;
 return {x,z,yaw,route:[{x,z},config.end],config,goal:1,phase:0,wait:config.wait,travel:0};
}
// Exactly the same footprint used by local player movement; the authored
// point is the fallback for static maps and for models still loading.
export function villageResidentBlocks(people,positions,ax,az,x,z,r=.16,policy=null,except=null){
 const feet=policy?Math.min(r,policy.footRadius):r;
 for(const n of people){
  if(n.id===except)continue;
  const at=positions.get(n.id)??n,d=(x-at.x)**2+(z-at.z)**2;
  if(d<(feet+(n.child?.16:.23))**2&&d<=(ax-at.x)**2+(az-at.z)**2&&!policy?.npcContact?.(n.id))return true;
 }
 return false;
}
