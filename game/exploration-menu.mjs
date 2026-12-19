// Hanamusubi's layout: three columns, two rows, independent exploration controls.
export const FIELD_COMMANDS=Object.freeze(['items','status','settings','magic','equipment','record']);
export function gridMove(index,dir){
 const col=index%3, row=index-col;
 if(dir==='left'||dir==='right')return row+(col+(dir==='left'?2:1))%3;
 return dir==='up'||dir==='down'?(index+3)%6:index;
}

export function bindExplorationMenu(panel){
 const grid=panel.querySelector('[data-field-grid]');
 const entries=Array.from(grid.querySelectorAll('[data-field-command]'));
 const panes=Array.from(panel.querySelectorAll('[data-field-page]'));
 const confirm=panel.querySelector('[data-menu-confirm]');
 const goBack=panel.querySelector('[data-menu-back]');
 const note=panel.querySelector('[data-menu-note]');
 let page='', selected=0, detail=0;
 const activePane=()=>panes.find(node=>node.dataset.fieldPage===page);
 const choices=()=>page?Array.from(activePane().querySelectorAll('button:not([disabled])')):entries;
 function paint(focus=false){
  grid.hidden=Boolean(page);
  for(const pane of panes)pane.hidden=pane.dataset.fieldPage!==page;
  const buttons=choices(), current=buttons[page?detail:selected];
  for(const el of buttons){
   el.toggleAttribute('data-field-current',el===current);
   el.tabIndex=el===current&&!el.disabled?0:-1;
  }
  confirm.disabled=!current||current.disabled;
  if(focus){
   const anchor=current&&!current.disabled?current:page?activePane().querySelector('h3'):grid;
   anchor?.focus({preventScroll:true});
   if(page&&current)current.scrollIntoView({block:'nearest'});
  }
 }
 function openCommand(index){
  if(entries[index]?.disabled)return;
  selected=index;detail=0;page=FIELD_COMMANDS[index];note.textContent='';paint(true);
 }
 function move(dir){
  if(page){
   if(dir==='left'||dir==='right')return;
   const length=choices().length;if(!length)return;
   detail=(detail+(dir==='up'?-1:1)+length)%length;
  }else selected=gridMove(selected,dir);
  paint(true);
 }
 function back(){
  if(!page){panel.close();return;}
  page='';detail=0;note.textContent='';paint(true);
 }
 function accept(){choices()[page?detail:selected]?.click();}
 entries.forEach((button,index)=>button.addEventListener('click',()=>openCommand(index)));
 for(const pane of panes)pane.addEventListener('focusin',event=>{
  if(pane.hidden)return;
  const index=choices().indexOf(event.target);
  if(index>=0){detail=index;paint();}
 });
 panel.querySelector('[data-menu-close]').addEventListener('click',()=>panel.close());
 for(const button of panel.querySelectorAll('[data-menu-dir]'))button.addEventListener('click',()=>move(button.dataset.menuDir));
 confirm.addEventListener('click',accept);goBack.addEventListener('click',back);
 panel.addEventListener('cancel',event=>{event.preventDefault();back();});
 panel.addEventListener('keydown',event=>{
  if(event.ctrlKey||event.altKey||event.metaKey)return;
  const key=event.key.toLowerCase();
  const dir={arrowup:'up',arrowdown:'down',arrowleft:'left',arrowright:'right',w:'up',s:'down',a:'left',d:'right'}[key];
  let action=dir?()=>move(dir):null;
  if(key==='m')action=()=>panel.close();
  if(['escape','backspace','x'].includes(key))action=back;
  if(['enter',' ','z'].includes(key))action=()=>{if(event.target!==goBack&&event.target.dataset.menuClose===undefined&&event.target.dataset.menuDir===undefined)accept();else event.target.click();};
  if(!action)return;
  event.preventDefault();event.stopPropagation();
  if(!event.repeat)action();
 });
 return {reset(){page='';selected=detail=0;},focus(){paint(true);}};
}
