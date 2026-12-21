const species=['daikon','daikon','eggplant','eggplant','eggplant','taro','taro','taro'];
export const gardenRows=Object.freeze(species.map((crop,row)=>{
 const back=-13.98+(row%2)*.08,front=-9.25-(row%3===0?.34:0);
 const plants=[];
 for(let z=back+.32,col=0;z<front-.26;z+=.56,col++){
  if(row===7&&col>4)break;
  plants.push(z);
 }
 return Object.freeze({crop,row,x:-5.64+row*.97,back,front,plants:Object.freeze(plants)});
}));
const descriptions={
 daikon:'土から白い肩がのぞいてる。もうすぐ大根が抜けそうだ。',
 eggplant:'ナスがつやつやしてる。葉の下に小さな実も隠れてるね。',
 taro:'これ、里芋の葉だ。大きな葉の上で水滴がころころ転がってる。'
};
export const gardenRidgeBlocked=(x,z,r)=>gardenRows.some(b=>
 Math.abs(x-b.x)<.215+r&&z>b.back+.25-r&&z<b.front-.25+r
);
export function gardenInspection(p){
 let limit=.87**2,found;
 for(const b of gardenRows){
  const dx=(p.x-b.x)**2;if(dx>=limit)continue;
  for(const z of b.plants){
   const d=dx+(p.z-z)**2;
   if(d<limit){limit=d;found={id:'garden-crop',label:'作物を調べる',crop:b.crop,x:b.x,z,lines:[descriptions[b.crop]]};}
  }
 }
 return found;
}
