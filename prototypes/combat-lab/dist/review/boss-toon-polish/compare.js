'use strict';
const grid = document.querySelector('#comparison');
const name = {wide:'ボス戦の引き画',hero:'緋月の寄り画',white:'白妙の寄り画'};
const hints = {wide:'引き画では、引き画では、髪の明るい側を軽くしつつ、袖や足元の輪郭は残しています。',hero:'緋月は髪の上は線を細く、袖の下は少し濃く。線の強弱を見比べられます。',white:'白妙は白い髪は線を薄い紫に寄せ、袖の線だけが残りすぎないようにしています。'};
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
    img.width=w; img.height=h; img.alt=name[shot]+'、'+(look==='original'?'前回の輪郭線':'ブラッシュアップ');
    img.src=look==='original'?'../boss-toon-edge/'+shot+'-edge.webp':'./'+shot+'-ink.webp';
  }
  document.querySelector('#context').textContent=hints[shot];
});
buttons('#layouts', layout => {grid.dataset.layout=layout;});
