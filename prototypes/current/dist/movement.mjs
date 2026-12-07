import {cameras} from './webgl/camera.mjs?v=hozuki2';
export function screenMove(key,x,y){
 const strength=Math.min(1,Math.hypot(x,y));
 if(strength<.00001)return [0,0];
 const {right,up}=cameras[key];
 const u=-up[0],v=-up[2],det=right[0]*v-right[2]*u;
 const dx=(v*x-right[2]*y)/det,dz=(right[0]*y-u*x)/det,l=Math.hypot(dx,dz);
 return [dx/l*strength,dz/l*strength];
}
const q=Math.SQRT1_2;
const axes=[[1,0],[q,q],[0,1],[-q,q],[-1,0],[-q,-q],[0,-1],[q,-q]];
const names=['右','右下','下','左下','左','左上','上','右上'];
const arrows=['→','↘','↓','↙','←','↖','↑','↗'];
export function padSample(dx,dy,radius=57,previous=-1){
 if(Math.hypot(dx,dy)<radius*.255)return {sector:-1,x:0,y:0};
 const angle=Math.atan2(dy,dx);
 let sector=(Math.round(angle/(Math.PI/4))+8)%8;
 // Hold the previous sector through a narrow seam so a thumb on the boundary does not flicker.
 if(previous>=0&&previous<8){
  const separation=Math.abs(Math.atan2(Math.sin(angle-previous*Math.PI/4),Math.cos(angle-previous*Math.PI/4)));
  if(separation<=Math.PI/8+Math.PI/42)sector=previous;
 }
 const [x,y]=axes[sector];return {sector,x,y};
}
export function bindPad(pad,onMove){
 const knob=pad.querySelector('.pad-knob');
 const label=pad.parentElement.querySelector('.pad-state');
 const marks=arrows.map((symbol,i)=>{
  const mark=document.createElement('span');mark.className='pad-mark';mark.textContent=symbol;
  mark.style.left=(50+axes[i][0]*34)+'%';mark.style.top=(50+axes[i][1]*34)+'%';
  mark.setAttribute('aria-hidden','true');pad.append(mark);return mark;
 });
 let pointer=null,sector=-1;
 function apply(next,x=0,y=0){
  if(sector===next)return;
  if(sector>=0)marks[sector].classList.remove('is-active');
  sector=next;
  if(sector>=0)marks[sector].classList.add('is-active');
  pad.dataset.direction=sector>=0?names[sector]:'停止';
  knob.style.transform='translate(calc(-50% + '+(x*24)+'px),calc(-50% + '+(y*24)+'px))';
  label.textContent=sector>=0?names[sector]:'停止';
  onMove(x,y);
 }
 const reset=()=>{
  if(pointer!==null){
    const id=pointer;pointer=null;
    if(pad.hasPointerCapture(id))pad.releasePointerCapture(id);
  }
  apply(-1);
 };
 function track(e){
  const r=pad.getBoundingClientRect();
  const next=padSample(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2,r.width/2,sector);
  apply(next.sector,next.x,next.y);
 }
 pad.addEventListener('pointerdown',e=>{
  if(pointer!==null||e.button!==0||pad.getAttribute('aria-disabled')==='true')return;
  e.preventDefault();pointer=e.pointerId;pad.setPointerCapture(pointer);track(e);
 });
 pad.addEventListener('pointermove',e=>{if(e.pointerId===pointer)track(e)});
 for(const n of ['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(n,e=>{if(e.pointerId===pointer)reset()});
 window.addEventListener('blur',reset);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)reset()});
 return reset;
}
