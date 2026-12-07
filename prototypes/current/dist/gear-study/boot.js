(function () {
 var status=document.getElementById('startup-status');
 var root=document.documentElement;
 var timer=window.setTimeout(function(){
  if(root.dataset.sceneStatus==='loading')status.textContent='操作画面を準備中。先に店内を画像で見られます。';
 },4500);
 function fail(){
  clearTimeout(timer);
  root.dataset.sceneStatus='preview';
  status.textContent='操作画面を読み込めませんでした。店内の画像はそのまま見られます。';
 }
 try {
  var script=document.createElement('script');
  script.type='module';
  script.src='./main.mjs?v=counter-1';
  script.addEventListener('error',fail);
  window.addEventListener('gear-load-error',fail);
  window.addEventListener('gear-ready',function(){clearTimeout(timer);});
  document.head.appendChild(script);
 } catch(e) {fail();}
}());
