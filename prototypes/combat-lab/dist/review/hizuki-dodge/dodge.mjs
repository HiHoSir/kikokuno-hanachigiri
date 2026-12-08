import {sampleAttack,attackAt,exchangeDuration} from './rules.mjs?v=08';
const $=id=>document.getElementById(id),c=$('scene').getContext('2d',{alpha:false}),reduce=matchMedia('(prefers-reduced-motion:reduce)');
const load=src=>new Promise((resolve,reject)=>{const x=new Image();x.onload=()=>resolve(x);x.onerror=reject;x.src=src;});
const src={bg:'../../assets/biomes.webp',enemy:'../../assets/guardian.webp',white:'../../assets/white.webp',battle:'./battle.webp',front:'./front.webp'};
const frames=[1,4,7,9,11,13,15,17,19,21,24,27,30,33,36,40,43,46];
async function run(){
 const a=Object.fromEntries(await Promise.all(Object.entries(src).map(async ([k,v])=>[k,await load(v)])));
 let start=null, result=null,last=null,front=false, raf=null;
 function shadow(x,y,w,h,alpha=.24){
  const g=c.createRadialGradient(x,y,1,x,y,w);g.addColorStop(0,'rgba(10,19,24,'+alpha+')');g.addColorStop(1,'rgba(10,19,24,0)');
  c.save();c.translate(x,y);c.scale(1,h/w);c.translate(-x,-y);c.fillStyle=g;c.beginPath();c.arc(x,y,w,0,Math.PI*2);c.fill();c.restore();
 }
 function draw(t,reset=false){
  const miss=result?.missed===true, time=reduce.matches?0:t;
  if(front){const g=c.createLinearGradient(0,0,0,432);g.addColorStop(0,'#182638');g.addColorStop(1,'#354451');c.fillStyle=g;c.fillRect(0,0,768,432);}
  else {c.drawImage(a.bg,61,0,902,507,0,0,768,432);
   shadow(470,258,69,11);c.drawImage(a.enemy,372,72,199,211);
   shadow(603,382,55,12);c.drawImage(a.white,533,207,140,186);
  }
  const swing=result?Math.max(0,1-Math.abs(time-attackAt)/135):0;
  const k=front?1.06:.69,hy=front?394:354,x=front?384:263;
  const hit=result&&!miss?Math.max(0,1-Math.abs(time-attackAt-55)/105):0;
  const f=Math.min(46,1+Math.max(0,time-65)*.030);
  let index=0;if(miss)while(index<frames.length-1&&f>=(frames[index]+frames[index+1])/2)index++;
  if(!front&&swing>0&&!reduce.matches){
   c.save();c.globalAlpha=.54*swing;c.strokeStyle='#fff0b7';c.lineWidth=3;
   c.beginPath();c.moveTo(461,226);c.quadraticCurveTo(363,242,x+1,301);c.stroke();c.restore();
  }
  shadow(x-(miss?15*swing:0),hy,front?82:58,10);
  c.drawImage(front?a.front:a.battle,index%6*300,Math.floor(index/6)*340,300,340,x-150*k-10*hit,hy-312*k,300*k,340*k);
  if(result&&!reset&&t>=attackAt){
   const s=result.missed?'回避':'11 ダメージ',bx=front?383:270,by=front?56:133;
   c.font='bold 20px system-ui';const w=c.measureText(s).width+26;c.fillStyle='#16212be6';c.fillRect(bx-w/2,by-23,w,31);
   c.textAlign='center';c.fillStyle=result.missed?'#ffe09a':'#f4c5aa';c.fillText(s,bx,by);
  }
 }
 function step(ts){
  if(start===null)start=ts;
  const t=ts-start;draw(t);
  if(t>=attackAt&&last!==result){last=result;$('readout').textContent=result.missed?'緋月は攻撃をかわした。ダメージなし。':'攻撃が当たった。11ダメージ。';}
  if(t<exchangeDuration)raf=requestAnimationFrame(step);
  else {raf=null;$('random').disabled=$('dodge').disabled=false;}
 }
 function play(v){
  if(raf!==null)return;
  result=v;start=null;$('random').disabled=$('dodge').disabled=true;$('readout').textContent='石鈴の番人が攻撃。';raf=requestAnimationFrame(step);
 }
 $('random').onclick=()=>play(sampleAttack());
 $('dodge').onclick=()=>play({missed:true,damage:0});
 $('angle').onclick=()=>{front=!front;$('angle').textContent=front?'戦闘視点に戻す':'斜め前から見る';$('angle').setAttribute('aria-pressed',String(front));if(raf===null){result=null;draw(0,true);}};
 $('random').disabled=$('dodge').disabled=$('angle').disabled=false;$('readout').textContent='ボタンで試せます。';draw(0,true);
}
run().catch(()=>{$('readout').textContent='素材を読み込めませんでした。ページを開き直してください。';});
