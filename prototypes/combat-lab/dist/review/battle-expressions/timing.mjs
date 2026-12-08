export const clips = {
 neutral:{name:'待機',detail:'下のボタンで表情を試せます。',hero:[[0,0]],white:[[0,0]],peaks:[0,0],end:0},
 hit:{name:'被弾',detail:'緋月は強く目を細めて口を結び、白妙は口を結んだまま少し長く耐えます。',hero:[[0,0],[75,1],[450,2],[820,0]],white:[[0,0],[100,1],[560,2],[975,0]],peaks:[1,1],end:1020},
 cast:{name:'術に集中',detail:'目を細め、眉間を寄せて一点を見据える。二人の険しさに差をつけています。',hero:[[0,0],[135,3],[450,4],[1390,3],[1680,0]],white:[[0,0],[115,3],[405,4],[1490,3],[1740,0]],peaks:[4,4],end:1780},
 win:{name:'勝利の安堵',detail:'一度目を伏せて息をつき、それから力の抜けた微笑みに変わります。',hero:[[0,0],[240,5],[640,6]],white:[[0,0],[350,5],[890,6]],peaks:[6,6],end:1420},
};
export function appearance(key,elapsed,hold,target){
 const c=clips[key]||clips.neutral;
 const state=(n,i)=>{
  if(target!=='both'&&target!==n)return 0;
  if(hold)return c.peaks[i];
  let f=0;for(const [t,v] of c[n])if(elapsed>=t)f=v;return f;
 };
 return {hero:state('hero',0),white:state('white',1)};
}
