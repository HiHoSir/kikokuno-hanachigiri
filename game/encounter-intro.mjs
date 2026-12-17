// Flower Binding's approved transition (yaksha-hanamusubi 27a2b117).
// The scene stays live and in color; the overlay only contains one pulse and text.
export const ENCOUNTER_MS=2390;
export const encounterTiming=timing=>({...timing,enter:{...timing.enter,length:ENCOUNTER_MS}});
const unit=x=>Math.min(1,Math.max(0,x));
const ramp=(t,a,b)=>unit((t-a)/(b-a));
const ease=x=>x*x*(3-2*x);
export function encounterIntroAt(t,reduced=false){
 return {
  cover:1-ease(ramp(t,1650,2300)),
  flash:reduced?0:.78*Math.pow(1-ramp(t,0,140),2),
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
 let cover,flash,glyphs;
 function stop(){cover?.remove();cover=flash=glyphs=null;}
 function start(){
  stop();
  cover=document.createElement('div');cover.className='entry-veil';cover.setAttribute('aria-hidden','true');
  flash=document.createElement('div');flash.className='entry-flash';cover.append(flash);
  const words=document.createElement('div');words.className='entry-words';
  glyphs=['接','敵'].map(c=>{const s=document.createElement('span');s.textContent=c;words.append(s);return s;});
  cover.append(words);parent.append(cover);
 }
 function update(t,reduced){
  if(!cover)return;
  const f=encounterIntroAt(t,reduced);
  cover.style.opacity=f.cover;flash.style.opacity=f.flash;
  for(const [i,g] of glyphs.entries()){
   const v=f.glyphs[i];g.style.opacity=v.opacity;
   g.style.transform=`translateY(${v.offset}px) rotate(${i?-7:5}deg) scale(${v.scale})`;
  }
 }
 return {start,update,stop};
}
