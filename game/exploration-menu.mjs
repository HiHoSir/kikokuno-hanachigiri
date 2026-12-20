export const FIELD_COMMANDS=Object.freeze(['items','status','settings','magic','equipment','record','suspend']);
export function gridMove(index,dir){
 if(index===6)return dir==='up'?4:dir==='down'?1:index;
 const col=index%3, row=index-col;
 if((index>=3&&dir==='down')||(index<3&&dir==='up'))return 6;
 if(dir==='left'||dir==='right')return row+(col+(dir==='left'?2:1))%3;
 return dir==='up'||dir==='down'?(index+3)%6:index;
}
export function partyCardValues({level,hp,maxHp,mp,maxMp}){
 const vital=(current,max)=>({text:`${current}/${max}`,ratio:max>0?Math.max(0,Math.min(1,current/max)):0});
 return {level:level==null?'':`${level} 段`,hp:vital(hp,maxHp),mp:vital(mp,maxMp)};
}
export function renderMenuParty(container,members){
 const doc=container.ownerDocument;
 function node(tag,cl,text){
  const el=doc.createElement(tag);if(cl)el.className=cl;if(text!=null)el.textContent=text;return el;
 }
 const cards=members.map(member=>{
  const stats=partyCardValues(member),card=node('article','menu-member');
  const bust=node('div','menu-portrait');bust.setAttribute('aria-hidden','true');
  if(member.portrait){const img=node('img');img.alt='';img.src=member.portrait;bust.append(img);}
  else bust.classList.add('menu-portrait-placeholder');
  const values=node('div','menu-member-values'), heading=node('div','menu-person');
  heading.append(node('strong','',member.name),node('small','',stats.level));values.append(heading);
  for(const [key,label] of [['hp','体力'],['mp','技']]){
   const meter=node('div','menu-vital '+key), bar=node('i');
   bar.setAttribute('aria-hidden','true');bar.style.setProperty('--value',`${stats[key].ratio*100}%`);
   meter.append(node('small','',label),node('b','',stats[key].text),bar);values.append(meter);
  }
  card.append(bust,values);return card;
 });
 container.hidden=!cards.length; container.dataset.count=String(cards.length); container.replaceChildren(...cards);
}
export function bindExplorationMenu(panel){
 const grid=panel.querySelector('[data-field-grid]');
 const entries=Array.from(grid.querySelectorAll('[data-field-command]'));
 const panes=Array.from(panel.querySelectorAll('[data-field-page]'));
 const closeButton=panel.querySelector('[data-menu-close]');
 const note=panel.querySelector('[data-menu-note]');
 let page='',selected=0,detail=0;
 const activePane=()=>panes.find(node=>node.dataset.fieldPage===page);
 const choices=()=>page?Array.from(activePane().querySelectorAll('button:not([disabled])')):entries;
 function paint(focus=false){
  grid.hidden=Boolean(page);
  for(const pane of panes)pane.hidden=pane.dataset.fieldPage!==page;
  closeButton.textContent=page?'戻る':'閉じる';
  if(focus){
   const current=choices()[page?detail:selected];
   const anchor=panel.classList.contains('menu-keyboard')&&!current?.disabled&&current
    ||(page?activePane().querySelector('h3'):grid);
   anchor?.focus({preventScroll:true});
   if(page&&anchor===current)current.scrollIntoView({block:'nearest'});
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
 entries.forEach((button,index)=>{
  button.addEventListener('click',()=>openCommand(index));
  button.addEventListener('focus',()=>{selected=index;});
 });
 for(const pane of panes)pane.addEventListener('focusin',event=>{
  if(pane.hidden)return;
  const index=choices().indexOf(event.target);if(index>=0)detail=index;
 });
 closeButton.addEventListener('click',back);
 panel.addEventListener('pointerdown',()=>panel.classList.remove('menu-keyboard'),true);
 panel.addEventListener('cancel',event=>{event.preventDefault();back();});
 panel.addEventListener('keydown',event=>{
  if(event.ctrlKey||event.altKey||event.metaKey)return;
  panel.classList.add('menu-keyboard');
  const key=event.key.toLowerCase();
  const dir={arrowup:'up',arrowdown:'down',arrowleft:'left',arrowright:'right',w:'up',s:'down',a:'left',d:'right'}[key];
  let action=dir?()=>move(dir):null;
  if(key==='m')action=()=>panel.close();
  if(['escape','backspace','x'].includes(key))action=back;
  if(key==='z')action=()=>event.target===closeButton?back():accept();
  if(['enter',' '].includes(key)){
   if(event.target.matches?.('button')){
    // Preserve native activation, including Tab focus, and keep held input out of the world.
    event.stopPropagation();if(event.repeat)event.preventDefault();return;
   }
   action=accept;
  }
  if(!action)return;
  event.preventDefault();event.stopPropagation();if(!event.repeat)action();
 });
 return {reset(){page='';selected=detail=0;panel.classList.remove('menu-keyboard');},focus(){paint(true);}};
}
