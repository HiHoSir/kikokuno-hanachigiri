import {TEA_SEAT} from './valley-tea.mjs?v=oldRoadHint1';
export const TEA_TIMING=Object.freeze({approach:.48,duration:TEA_SEAT.duration});
export function decodeTeaMotion(buffer,expected){
 const d=new DataView(buffer), points=d.getUint32(4,true),count=d.getUint16(8,true),bits=d.getUint16(10,true);
 const width=points*3+5;
 if(d.getUint32(0,false)!==0x485a5432||points!==expected||count<2||bits!==13||buffer.byteLength!==12+width*count*2)throw Error('Invalid veranda animation');
 return {width,count,scale:2**-bits,frames:new Int16Array(buffer,12)};
}
export function sampleTeaMotion(m,t,position,cup){
 const f=Math.max(0,Math.min(1,t/TEA_TIMING.duration))*(m.count-1);
 const j=Math.floor(f),w=f-j,i0=j*m.width,i1=Math.min(m.count-1,j+1)*m.width;
 const at=i=>(m.frames[i0+i]*(1-w)+m.frames[i1+i]*w)*m.scale;
 for(let i=0;i<position.length;i++)position[i]=at(i);
 // HZT2: bottom centre, grasp weight, signed pitch. Same clock as the hands.
 for(let i=0;i<5;i++)cup[i]=at(position.length+i);
 return cup;
}


// Existing approved animation: at 4.58 s the cup has been returned to the
// tray, both knees still seated. Do not advance into the rise during speech.
export const TEA_DIALOGUE_HOLD=4.58;
export function teaDialogueFrame(time,dt,state){
 if(state==='conversing')return {time:TEA_DIALOGUE_HOLD,state};
 const t=Math.min(TEA_TIMING.duration,time+Math.max(0,dt));
 if(state==='approach'&&t>=TEA_DIALOGUE_HOLD)return {time:TEA_DIALOGUE_HOLD,state:'conversing'};
 return {time:t,state:t>=TEA_TIMING.duration?'done':state};
}
