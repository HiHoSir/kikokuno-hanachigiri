// Flower Binding's approved transition (yaksha-hanamusubi 27a2b117).
// A single battle-clock timeline keeps the effect, music and controls in sync.
export const ENCOUNTER_MS=2390;
export const encounterTiming=timing=>({...timing,enter:{...timing.enter,length:ENCOUNTER_MS}});
const unit=x=>Math.min(1,Math.max(0,x));
const ramp=(t,a,b)=>unit((t-a)/(b-a));
const ease=x=>x*x*(3-2*x);
export function encounterIntroAt(t,reduced=false){
 return {
  cover:1-ease(ramp(t,1650,2300)),
  mono:reduced?1:1-Math.pow(1-ramp(t,125,445),3),
  ink:1-Math.pow(1-ramp(t,0,600),3),
  flash:reduced||t<25?0:.94*Math.pow(1-ramp(t,125,335),3),
  glyphs:[0,1].map(i=>{
   const arrive=300+i*390,leave=1580+i*110;
   const end=ease(ramp(t,leave,leave+320));
   return {
    opacity:(1-Math.pow(1-ramp(t,arrive,arrive+120),3))*(1-end),
    scale:reduced?1:1+.75*Math.pow(1-ramp(t,arrive,arrive+260),4)-.03*end,
    offset:reduced?0:-11*end,
   };
  }),
 };
}
export function createEncounterIntro(parent,document=parent.ownerDocument){
 let cover,still,ink,flash,glyphs;
 function capture(view){
  // Copy once, immediately after rendering the last field frame.
  const c=document.createElement('canvas'),scale=Math.min(1,960/Math.max(view.width,view.height,1));
  c.width=Math.max(1,Math.round(view.width*scale));c.height=Math.max(1,Math.round(view.height*scale));
  try{const ctx=c.getContext('2d');if(!ctx)return null;ctx.drawImage(view,0,0,c.width,c.height);return c;}catch{return null;}
 }
 function stop(){cover?.remove();cover=still=ink=flash=glyphs=null;}
 function start(frame){
  stop();
  cover=document.createElement('div');cover.className='entry-veil';cover.setAttribute('aria-hidden','true');
  still=frame;if(still){still.className='entry-still';cover.append(still);}
  ink=document.createElement('div');ink.className='entry-ink';
  flash=document.createElement('div');flash.className='entry-flash';cover.append(ink,flash);
  const words=document.createElement('div');words.className='entry-words';
  glyphs=['接','敵'].map(c=>{const s=document.createElement('span');s.textContent=c;words.append(s);return s;});
  cover.append(words);parent.append(cover);
 }
 function update(t,reduced){
  if(!cover)return;
  const f=encounterIntroAt(t,reduced);
  cover.style.opacity=f.cover;ink.style.opacity=f.ink;flash.style.opacity=f.flash;
  if(still)still.style.filter=`grayscale(${f.mono}) contrast(${1+.24*f.mono}) brightness(${1-.17*f.mono})`;
  for(const [i,g] of glyphs.entries()){
   const v=f.glyphs[i];g.style.opacity=v.opacity;
   g.style.transform=`translateY(${v.offset}px) rotate(${i?-7:5}deg) scale(${v.scale})`;
  }
 }
 return {capture,start,update,stop};
}
