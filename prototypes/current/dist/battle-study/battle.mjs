export const MAX=Object.freeze({hp:84,sp:18,foe:132});
export const moves=Object.freeze({
 attack:{label:'斬る',cost:0},
 bloom:{label:'花灯',cost:5},
 mend:{label:'息吹',cost:6},
 guard:{label:'防ぐ',cost:0},
});
const cycle=[
 {name:'根の薙ぎ払い',hint:'次は通常攻撃',damage:14,fx:'swipe'},
 {name:'根の力を溜める',hint:'次のターンに大技が来る',damage:0,fx:'charge'},
 {name:'大地震わせ',hint:'大技。防御で受けると隙ができる',damage:34,fx:'slam'},
 {name:'根の薙ぎ払い',hint:'次は通常攻撃',damage:14,fx:'swipe'},
];
export function begin(){return {hp:MAX.hp,sp:MAX.sp,foe:MAX.foe,turn:1,exposed:false,result:''};}
export const intent=s=>cycle[(s.turn-1)%cycle.length];
export const available=(s,k)=>Object.hasOwn(moves,k)&&!s.result&&s.sp>=moves[k].cost&&(k!=='mend'||s.hp<MAX.hp);
export function round(current,action){
 if(!available(current,action))return null;
 const s={...current}, events=[];
 const add=(fx,text,n=0)=>events.push({fx,text,n,state:{...s}});
 const exp=s.exposed;s.exposed=false;s.sp-=moves[action].cost;
 if(action==='attack'||action==='bloom'){
  const hit=Math.min(s.foe,(action==='attack'?19:34)+(exp?13:0));
  s.foe-=hit;
  if(!s.foe)s.result='win';
  add(action,`${moves[action].label}${exp?'で隙を突いた':'が決まった'}。守り手に ${hit}。`,hit);
 }else if(action==='mend'){
  const heal=Math.min(MAX.hp-s.hp,32);
  s.hp+=heal;add('mend',`息吹。緋月の体力が ${heal} 回復した。`,heal);
 }else{
  const charge=Math.min(MAX.sp-s.sp,3);
  s.sp+=charge;add('guard',`緋月は身構えた。${charge?`術力が ${charge} 戻った。`:''}`);
 }
 if(s.result)return {events,state:s};
 const ai=intent(s);
 if(ai.damage){
  const dmg=Math.min(s.hp,action==='guard'?Math.ceil(ai.damage*.24):ai.damage);
  s.hp-=dmg;
  if(s.hp===0)s.result='lose';
  if(ai.fx==='slam'&&action==='guard')s.exposed=true;
  add(action==='guard'?'block':ai.fx,`${ai.name}。緋月に ${dmg}。${s.exposed?'守り手に隙ができた！':''}`,dmg);
 }else add('charge','守り手が根を張った。次は大技が来る。');
 if(!s.result)s.turn++;
 return {events,state:s};
}
