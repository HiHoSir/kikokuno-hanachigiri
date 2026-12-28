// One read-only help panel shared by title and the existing settings menu.
// Native modal focus keeps it separate from movement and from save actions.
export function bindControlsGuide(doc){
 const guide=doc.getElementById('controls-guide'),close=doc.getElementById('controls-guide-close'),more=doc.getElementById('controls-guide-more');
 const triggers=['opening-help','settings-help'].map(id=>doc.getElementById(id));
 let opener=null;
 function setAll(all){
  if(all)guide.dataset.allInputs='true';else delete guide.dataset.allInputs;
  more.setAttribute('aria-expanded',String(all));
 }
 more.addEventListener('click',()=>setAll(guide.dataset.allInputs!=='true'));
 for(const button of triggers)button.addEventListener('click',()=>{
  if(guide.open)return;
  opener=button;setAll(false);
  guide.showModal();
  close.focus({preventScroll:true});
 });
 close.addEventListener('click',()=>guide.close());
 guide.addEventListener('close',()=>{
  if(opener?.isConnected)opener.focus({preventScroll:true});
  opener=null;
 });
}
