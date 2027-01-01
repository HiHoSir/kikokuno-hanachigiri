import {heroGrowth} from './hero-growth.mjs?v=coastShoulder1';
import {areaCaptionName} from './arrival-caption.mjs?v=hermitCoastEncounter1';
import {roomPlotFor} from './room-entrances.mjs?v=coastShoulder1';

const blank=row=>row.record.status==='empty'&&row.suspend.status==='empty';
const writable=row=>['record','suspend'].every(k=>!['unavailable','unsupported'].includes(row[k].status));
const loadKind=mode=>mode==='record-load'?'record':mode==='suspend-load'?'suspend':null;
export function slotChoices(rows,mode){
 const kind=loadKind(mode);
 return rows.filter(row=>kind?row[kind].status==='valid':writable(row));
}
export function directSlot(rows,mode){
 const choices=slotChoices(rows,mode);
 if(loadKind(mode))return choices.length===1?choices[0].slot:null;
 if(mode==='new')return choices.find(blank)?.slot??null;
 return null;
}
export function requiresSlotConfirmation(row,mode){
 return !loadKind(mode)&&!blank(row);
}
const describe=entry=>{
 if(entry.status==='empty')return '空き';
 if(entry.status==='unsupported')return '未対応の保存形式（保護中）';
 if(entry.status==='unavailable')return '保存領域を利用できません';
 if(entry.status==='invalid')return '読み込めないデータ';
 const s=entry.state;
 const location=s.interior?(roomPlotFor(s.zone,s.interior.id)?.title??areaCaptionName(s.zone,s)):s.innerSail?'内海':areaCaptionName(s.zone,s).replace('北東の大陸','西の大地');
 const date=entry.savedAt?'　'+new Intl.DateTimeFormat('ja-JP',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false}).format(entry.savedAt):'';
 return (location||'旅の途中')+'　緋月 '+heroGrowth(s.heart).level+'段'+(s.shirotaeProgress?'・白妙同行':'')+date;
};
const titles={'record-load':'旅の記録から再開','suspend-load':'中断から再開','record-save':'旅を記録する',new:'新しい旅の記録先'};
const css=`
.save-slot-dialog{box-sizing:border-box;position:fixed;inset:0;margin:auto;width:min(420px,calc(100vw - 28px));max-height:calc(100dvh - 22px);overflow:auto;overscroll-behavior:contain;touch-action:pan-y;color:#fff5db;background:#222134;border:1px solid #c5a977;border-radius:8px;box-shadow:0 4px 28px #000b;padding:12px;font:inherit;text-shadow:none;text-align:left}
.save-slot-dialog::backdrop{background:#080710a0}
.save-slot-dialog h2{font-size:1.15rem;margin:0 0 8px;padding:0;color:#fff1ce}
.save-slot-dialog p{margin:6px 0;line-height:1.5}
.save-slot-dialog .save-rows{display:grid;gap:5px}
.save-slot-dialog button{box-sizing:border-box;min-height:44px;font:inherit;color:#fff5db;background:#343048;border:1px solid #a18a63;border-radius:5px;padding:5px 10px;touch-action:manipulation;text-align:left}
.save-slot-dialog button:focus-visible,.save-slot-dialog button[data-current=true]{outline:2px solid #e9cb80;outline-offset:-3px}
.save-slot-dialog button:disabled{color:#bbb6a8;background:#252431;opacity:.68}
.save-slot-dialog button strong,.save-slot-dialog button small{display:block;line-height:1.35}
.save-slot-dialog button small{font-size:.82rem;font-weight:normal}
.save-slot-dialog .save-actions{display:flex;justify-content:flex-end;gap:8px;margin-top:8px}
.save-slot-dialog .save-actions button{min-width:88px;text-align:center}
.save-write-notice{position:fixed;z-index:2147483646;left:50%;top:max(10px,env(safe-area-inset-top));transform:translateX(-50%);width:max-content;max-width:calc(100vw - 32px);box-sizing:border-box;padding:8px 14px;background:#302432ee;color:#fff2c8;border:1px solid #c5a977;border-radius:6px;font:inherit;text-align:center;pointer-events:none}
`;
function installStyles(doc){
 if(doc.querySelector('style[data-save-slots]'))return;
 const style=doc.createElement('style');style.dataset.saveSlots='';style.textContent=css;doc.head.append(style);
}
const element=(doc,tag,txt)=>{const el=doc.createElement(tag);if(txt!==undefined)el.textContent=txt;return el;};
export function openSaveSlots(doc,rows,mode,current=1){
 installStyles(doc);
 const choices=slotChoices(rows,mode);
 return new Promise(resolve=>{
  const dialog=element(doc,'dialog');dialog.className='save-slot-dialog';dialog.setAttribute('aria-label',titles[mode]);
  const render=()=>{
   dialog.replaceChildren(element(doc,'h2',titles[mode]));
   if(mode==='record-save'||mode==='new')dialog.append(element(doc,'p','記録先を選んでください。'));
   const list=element(doc,'div');list.className='save-rows';
   for(const row of rows){
    const button=element(doc,'button');button.type='button';button.dataset.saveSlot=String(row.slot);button.dataset.current=String(row.slot===current);
    button.disabled=!choices.includes(row);
    button.append(element(doc,'strong','記録 '+row.slot+(row.slot===current&&mode==='record-save'?'（現在）':'')),
     element(doc,'small','記録：'+describe(row.record)),element(doc,'small','中断：'+describe(row.suspend)));
    button.onclick=()=>requiresSlotConfirmation(row,mode)?confirmSlot(row):finish(row.slot);
    list.append(button);
   }
   const actions=element(doc,'div');actions.className='save-actions';
   const cancel=element(doc,'button','戻る');cancel.type='button';cancel.onclick=()=>finish(null);actions.append(cancel);dialog.append(list,actions);
  };
  let result=null;
  function finish(slot){result=slot;dialog.close();}
  function confirmSlot(row){
   dialog.replaceChildren(element(doc,'h2','記録 '+row.slot+' の確認'));
   const msg=mode==='new'?'新しい旅をこの枠で始めますか？ 前の記録は残りますが、次回の中断でこの枠の中断データは上書きされます。':'この枠に旅を記録しますか？ この枠の以前の記録を上書きし、次の中断もこの枠に保存します。';
   dialog.append(element(doc,'p',msg),element(doc,'p','記録：'+describe(row.record)),element(doc,'p','中断：'+describe(row.suspend)));
   const actions=element(doc,'div');actions.className='save-actions';
   const yes=element(doc,'button',mode==='new'?'始める':'記録する'),no=element(doc,'button','戻る');yes.type=no.type='button';yes.dataset.saveConfirm='';yes.onclick=()=>finish(row.slot);no.onclick=render;actions.append(no,yes);dialog.append(actions);no.focus();
  }
  dialog.addEventListener('close',()=>{dialog.remove();resolve(result);},{once:true});
  // Native HTML dialog stays in the document; unlike window.confirm it never pauses audio.
  doc.body.append(dialog);render();
  try{dialog.showModal();}catch{dialog.remove();resolve(null);}
 });
}
export const AUTO_SAVE_FAILURE='中断データを自動保存できませんでした。手動で記録するか、もう一度中断してください。';
export function showSaveNotice(doc,message){
 installStyles(doc);
 doc.querySelector('.save-write-notice')?.remove();
 const notice=element(doc,'div',message);notice.className='save-write-notice';notice.setAttribute('role','status');
 doc.body.append(notice);doc.defaultView.setTimeout(()=>notice.remove(),10000);
}
