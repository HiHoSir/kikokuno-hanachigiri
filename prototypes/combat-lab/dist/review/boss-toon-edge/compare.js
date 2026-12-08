'use strict';
const grid = document.querySelector('#comparison');
const name = {wide:'ボス戦の引き画',hero:'緋月の寄り画',white:'白妙の寄り画'};
const hints = {wide:'引き画では、髪や袖の形が背景からどれくらい浮き立つかを見比べられます。',hero:'緋月は髪先や生成りの袖のシルエットに注目。',white:'白妙は白い髪や薄紫の袖の輪郭に注目。'};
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
    img.width=w; img.height=h; img.alt=name[shot]+'、'+(look==='original'?'線なし':'輪郭線あり');
    img.src=look==='original'?'../boss-cel/'+shot+'-cel.webp':'./'+shot+'-edge.webp';
  }
  document.querySelector('#context').textContent=hints[shot];
});
buttons('#layouts', layout => {grid.dataset.layout=layout;});
