export const commandBreathLength=2880;
export function commandBreathFrame(now,count){
 const phase=((now%commandBreathLength)+commandBreathLength)%commandBreathLength;
 return Math.min(count-1,Math.floor(phase*count/commandBreathLength));
}
export function sampleCommandBreath(tracks,shot,mode,now,reduced){
 const track=tracks[shot];
 return mode==='ready'&&!reduced&&track?.count>0?commandBreathFrame(now,track.count):null;
}
export function drawBreathTile(ctx,{atlas,tileW,tileH,cols},i,x,y,w,h){
 ctx.drawImage(atlas,(i%cols)*tileW,Math.floor(i/cols)*tileH,tileW,tileH,x,y,w,h);
}
