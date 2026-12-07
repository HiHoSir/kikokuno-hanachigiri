// Keep one live control/listener set while moving the stick between its
// original tray and the map. Release an active drag before reparenting.
export function dockMapPad(pad,stage,release,orientation=matchMedia('(orientation: landscape)')){
 const home=pad.parentElement;
 stage.classList.add('map-play-stage');
 const update=event=>{
  const landscape=orientation.matches;
  const target=landscape?stage:home;
  if(pad.parentElement===target)return;
  const rect=pad.getBoundingClientRect();
  const inView=rect.bottom>0&&rect.top<window.innerHeight;
  release();
  if(landscape)stage.append(pad);else home.prepend(pad);
  pad.classList.toggle('pad-on-map',landscape);
  stage.classList.toggle('has-map-pad',landscape);
  if(event&&landscape&&inView)stage.scrollIntoView({block:'nearest',inline:'nearest'});
 };
 orientation.addEventListener('change',update);
 update();
}
