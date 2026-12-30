// Approved miniature field entrances, atlas metres. Off the through-road.
const p=(x,z)=>Object.freeze({x,z});
export const FOREST_ACCESS=Object.freeze([
 Object.freeze({id:'a',field:p(278.5,71),back:p(277,71),through:Object.freeze([1,0]),from:p(276,71),level:2.4}),
 Object.freeze({id:'b',field:p(280,44.5),back:p(281.2,45),through:Object.freeze([-1,0]),from:p(281,45),level:3.5}),
 Object.freeze({id:'c',field:p(292.5,82.8),back:p(292.5,84.1),through:Object.freeze([0,-1]),from:p(292,84),level:2.1})
]);
export const sacredFieldScale=.58;
export const forestAccessNear=(x,z,r=1.55)=>FOREST_ACCESS.some(a=>Math.hypot(x-a.field.x,z-a.field.z)<r||Math.hypot(x-a.back.x,z-a.back.z)<r);
export const forestPlantationProxy=(x,z)=>Math.hypot(x-280.5,z-71)<4.4;
