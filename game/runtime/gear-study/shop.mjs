export const gear={label:'鉄灯の兵具屋',goods:[
 {id:'steel',name:'朧月の太刀',description:'攻撃 +8',slot:'weapon',bonus:8,price:90,swatch:'steel'},
 {id:'indigo',name:'藍緒の胴',description:'守備 +6',slot:'armor',bonus:6,price:75,swatch:'indigo'},
 {id:'guard',name:'柿渋の籠手',description:'守備 +3',slot:'hands',bonus:3,price:40,swatch:'guard'},
]};
export const fresh=()=>({money:220,bag:{},equipped:{weapon:null,armor:null,hands:null}});
export function totals(state){
 const value=slot=>gear.goods.find(g=>g.id===state.equipped[slot]&&g.slot===slot)?.bonus??0;
 return {atk:12+value('weapon'),def:8+value('armor')+value('hands')};
}
export function transact(shop,state,id,mode){
 const item=shop.goods.find(g=>g.id===id);
 if(!item)return 'その品は取り扱っていません。';
 if(mode==='buy'){
  if(state.bag[id])return 'すでに持っています。';
  if(state.money<item.price)return '所持金が足りません。';
  state.money-=item.price;state.bag[id]=1;
  return item.name+'を購入しました。装備タブで着けられます。';
 }
 if(mode!=='use')return '操作できません。';
 if(!state.bag[id])return '先に購入してください。';
 if(state.equipped[item.slot]===id){state.equipped[item.slot]=null;return item.name+'を外しました。';}
 state.equipped[item.slot]=id;return item.name+'を装備しました。';
}
