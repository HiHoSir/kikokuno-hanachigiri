import * as springs from './springs-form.mjs?v=springs1';

const hash=i=>{const p=Math.sin(i*39.83+7.1)*38171.18;return p-Math.floor(p);};
const grove=(x,z)=>z>43.85&&z<48.62&&x>97.7&&x<103.28;
const trees=new Set(['tree','springBroad']);
const replaced=springs.props.filter(p=>trees.has(p.type)&&grove(p.x,p.z));
const retained=springs.props.filter(p=>!trees.has(p.type)||!grove(p.x,p.z));
const candidates=[...replaced.map(p=>[p.x,p.z]),[100.24,46.34],[101.67,46.44],[100.00,45.58],[101.65,45.45],[100.76,44.84],[102.46,45.51],[101.74,44.17],[102.94,46.06],[102.89,44.41],[99.38,44.75]];
const clusters=[],allStems=[];
// The camera-side break makes the arrival group legible without moving
// the player or fading stems. Keep the grove dense on either side.
const sightline=(x,z)=>z>46.16&&Math.abs(x-(100.89-.38*(z-46.10)))<.54;
const dry=(x,z,r)=>!sightline(x,z)&&springs.coast(x,z)>.38&&springs.waters(x,z).lake>.12&&springs.track(x,z).d>=.51+r;
for(const [i,[x,z]] of candidates.entries()){
 if(clusters.some(p=>Math.hypot(p.x-x,p.z-z)<.36))continue;
 const stems=[];
 for(let k=0;k<4;k++){
  const b=i*7+k,angle=k*2.399+hash(i+61),gap=k===0?0:.113+hash(b+84)*.077;
  const a=x+Math.cos(angle)*gap,c=z+Math.sin(angle)*gap,radius=.040+hash(b+52)*.018;
  if(!dry(a,c,radius)||allStems.some(p=>Math.hypot(p.x-a,p.z-c)<radius+p.radius+.021))continue;
  if(retained.some(p=>p.radius>0&&Math.hypot(p.x-a,p.z-c)<radius+p.radius+.018))continue;
  const height=.26+hash(b+35)*.25,lean=(hash(b+76)-.45)*.17;
  const stem={x:a,z:c,radius,height,angle,lean,tone:hash(b+42)};
  stems.push(stem);allStems.push(stem);
 }
 if(stems.length)clusters.push({x,z,type:'bamboo',stems,radius:0});
}
const props=[...retained,...clusters];
export const bambooProfile={
 ...springs,bamboo:true,props,reset:'青竹の小径から',
 marks:{...springs.marks,springGrove:[...springs.marks.springGrove.slice(0,2),'青竹の小径','forest']},
 obstacle(x,z){
  return retained.some(p=>p.radius>0&&(x-p.x)**2+(z-p.z)**2<p.radius**2)||
   allStems.some(p=>(x-p.x)**2+(z-p.z)**2<p.radius**2);
 },
};
