const query=new URLSearchParams(location.search);
let high=query.get('height')!=='standard';
const root=document.documentElement;
const controls=[...document.querySelectorAll('[data-height]')];
const modeLinks=[...document.querySelectorAll('[data-mode-link]')];
export const isHigh=()=>high;
export function displayHeight(value,{writeUrl=false}={}){
 high=Boolean(value);
 const key=high?'high':'standard';
 root.dataset.height=key;
 for(const control of controls)control.setAttribute('aria-pressed',String(key===control.dataset.height));
 for(const a of modeLinks)a.href=a.dataset.modeLink+'?height='+key;
 if(writeUrl){
  const p=new URLSearchParams(location.search);p.set('height',key);
  history.replaceState(null,'',location.pathname+'?'+p+location.hash);
 }
}
export function onHeightChange(fn){for(const b of controls)b.addEventListener('click',()=>{const requested=b.dataset.height==='high';if(requested!==high)fn(requested)})}
export function enableHeight(value){for(const b of controls)b.disabled=!value;}
displayHeight(high);
