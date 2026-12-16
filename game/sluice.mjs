// One footprint for boards, standing surface and the frame which stops feet.
export const SLUICE=Object.freeze({
 x:9.96,z:-3.06,
 boards:8,first:-1.04,spacing:.245,width:.235,depth:1.38,
 topOffset:.085,frameX:.56,frameHalfWidth:.095,
});
export const deckWest=SLUICE.x+SLUICE.first-SLUICE.width/2;
export const deckEast=SLUICE.x+SLUICE.first+(SLUICE.boards-1)*SLUICE.spacing+SLUICE.width/2;
export function onSluiceDeck(x,z){
 return x>=deckWest&&x<=deckEast&&Math.abs(z-SLUICE.z)<=SLUICE.depth/2;
}
export function hitsSluiceFrame(x,z,r){
 return Math.abs(x-SLUICE.x-SLUICE.frameX)<SLUICE.frameHalfWidth+r
   &&Math.abs(z-SLUICE.z)<SLUICE.depth/2+r;
}

// The valley's irrigation gate is distinct from the gate at Tenyo Shrine.
export const gateFarmer=Object.freeze([8.95,-4.0,1.32,'farmer']);
export function sluiceBeat(state){
 if(state==='unmet')return {next:'asked',liftsGate:false,who:'おじいさん',
  lines:['おお、ちょうどよかった。溝に噛んだ枝を、これで押さえとる。','すまんが、そこの水門の板を上げてくれんか。']};
 if(state==='asked')return {next:'helped',liftsGate:true,who:'おじいさん',
  lines:['よし、通った。これで下の田にも水が行く。ありがとな。','そこの家がうちだ。よけりゃ、縁側で茶でも飲んでいきな。']};
 return {next:'helped',liftsGate:false,who:'緋月',lines:['沢の水が、下の田へ流れていく。']};
}
