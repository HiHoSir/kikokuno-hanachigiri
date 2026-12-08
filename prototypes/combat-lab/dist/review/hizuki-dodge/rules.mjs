export const dodgeChance=.08;
export const attackAt=565;
export const exchangeDuration=1660;
export function sampleAttack(random=Math.random){
 const missed=random()<dodgeChance;
 return {missed,damage:missed?0:11};
}
