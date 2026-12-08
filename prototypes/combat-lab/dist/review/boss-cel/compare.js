'use strict';
const grid = document.querySelector('#comparison');
const name = {wide:'ボス戦の引き画',hero:'緋月の寄り画',white:'白妙の寄り画'};
const hints = {wide:'引き画では、二人の衣装と石鈴の番人の質感の違いを見比べられます。',hero:'緋月は頬や首、赤い身頃と生成りの袖の陰影に注目。',white:'白妙は顔の明暗と、薄紫の袖や襟の重なりに注目。'};
function buttons(id, callback) {
  document.querySelector(id).addEventListener('click', e => {
    const button=e.target.closest('button[data-value]');
    if (!button) return;
    const group=e.currentTarget;
    group.querySelector('[aria-pressed="true"]').setAttribute('aria-pressed','false');
    button.setAttribute('aria-pressed','true');
    callback(button.dataset.value);
  });
}
buttons('#shots', shot => {
  const [w,h]=shot==='wide'?[960,540]:[900,675];
  for(const fig of grid.querySelectorAll('figure')) {
    const img=fig.querySelector('img'), look=fig.dataset.look;
    img.width=w; img.height=h; img.alt=name[shot]+'、'+(look==='original'?'通常版':'セル調');
    img.src=look==='original'?'../boss-shading/'+shot+'-original.webp':'./'+shot+'-cel.webp';
  }
  document.querySelector('#context').textContent=hints[shot];
});
buttons('#layouts', layout => {grid.dataset.layout=layout;});
