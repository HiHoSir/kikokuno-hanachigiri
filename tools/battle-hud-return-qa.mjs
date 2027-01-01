import assert from 'node:assert/strict';

// Observe the same task in which showCombat publishes its state. Waiting only
// until the field is visible missed the brief HUD resurrection during leave.
export async function trackBattleReturn(page){
 await page.evaluate(()=>{
  const game=document.querySelector('#game'),panel=document.querySelector('#dusk-skirmish'),header=panel.querySelector('header');
  window.battleReturnFrames=[];
  new MutationObserver(()=>{
   if(game.dataset.encounterState==='leave'){
    const panelVisible=getComputedStyle(panel).display!=='none';
    window.battleReturnFrames.push({panelVisible,vitalsVisible:panelVisible&&getComputedStyle(header).display!=='none'});
   }
  }).observe(game,{attributes:true,attributeFilter:['data-encounter-state']});
 });
}
export async function assertBattleReturnHidden(page){
 const frames=await page.evaluate(()=>window.battleReturnFrames);
 assert.ok(frames.length,'return transition was actually observed');
 assert.ok(frames.every(frame=>!frame.panelVisible&&!frame.vitalsVisible),JSON.stringify(frames));
 assert.equal(await page.locator('#dusk-skirmish').isVisible(),false);
}
