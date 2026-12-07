// Transaction rules are independent from the tea-house map and can later serve other shops.
export const tea={
 label:'山吹茶店',category:'recovery',
 goods:[
  {id:'herbal',name:'山吹茶',description:'体力を30回復',price:18,stat:'hp',amount:30,swatch:'leaf'},
  {id:'dango',name:'焼き団子',description:'体力を60回復',price:32,stat:'hp',amount:60,swatch:'dango'},
  {id:'green',name:'よもぎ茶',description:'術力を12回復',price:26,stat:'mp',amount:12,swatch:'cup'},
 ]
};
export const fresh=()=>({money:100,hp:38,maxHp:100,mp:8,maxMp:30,bag:{}});
export function transact(shop,state,id,mode){
 const item=shop.goods.find(g=>g.id===id);
 if(!item)return 'その品は取り扱っていません。';
 const n=state.bag[id]??0;
 if(mode==='buy'){
  if(state.money<item.price)return '所持金が足りません。';
  state.money-=item.price;state.bag[id]=n+1;
  return item.name+'をひとつ購入しました。';
 }
 if(mode!=='use')return '操作できません。';
 if(!n)return '持っていません。';
 const max=item.stat==='hp'?state.maxHp:state.maxMp;
 const recovered=Math.min(item.amount,max-state[item.stat]);
 if(recovered<=0)return (item.stat==='hp'?'体力':'術力')+'は満タンです。';
 state.bag[id]=n-1;state[item.stat]+=recovered;
 return (item.stat==='hp'?'体力':'術力')+'が'+recovered+'回復しました。';
}
