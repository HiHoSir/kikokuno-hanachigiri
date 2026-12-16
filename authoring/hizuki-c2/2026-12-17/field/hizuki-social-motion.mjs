// Review-only one-shots. Cameras, NPC state, and the idle/walk/run table are not modified.
export const SOCIAL_MOTIONS=Object.freeze({
 greet:Object.freeze({duration:1.25,magic:0x485a4731,asset:'hizuki-c2-greet.bin'}),
 converse:Object.freeze({duration:1.70,magic:0x485a4331,asset:'hizuki-c2-converse.bin'})
});
export function decodeSocialPose(buffer, name, vertexCount){
 const preset=SOCIAL_MOTIONS[name];
 if(!preset||buffer.byteLength<12)throw new Error('No social animation');
 const dv=new DataView(buffer),width=vertexCount*3;
 const count=dv.getUint16(8,true),bits=dv.getUint16(10,true);
 if(dv.getUint32(0)!==preset.magic||dv.getUint32(4,true)!==vertexCount||count<2||bits!==13||12+count*width*2!==buffer.byteLength)throw new Error('Invalid social animation');
 return {duration:preset.duration,width,count,scale:2**-bits,data:new Int16Array(buffer,12)};
}
export function sampleSocialPose(m,elapsed,dst){
 if(dst.length!==m.width)throw new Error('Pose size mismatch');
 const f=Math.min(1,Math.max(0,elapsed/m.duration))*(m.count-1);
 const a=Math.floor(f),b=Math.min(m.count-1,a+1);
 for(let i=0;i<m.width;i++){
  const l=m.data[a*m.width+i],r=m.data[b*m.width+i];
  dst[i]=(l+(r-l)*(f-a))*m.scale;
 }
 return f===m.count-1;
}
