// The source sprites and uniforms stay untouched. Each service instance
// has its own staff ID and hair palette; non-tea shops also get apron dyes.
import {roomServiceIdentity} from '../../npc-narrative.mjs?v=firstAwakening1';
const palettes={
 'lake/tea':[[83,58,44],null], 'earth/tea':[[57,54,49],null],
 'lake/inn':[[79,57,51],null], 'earth/inn':[[110,94,77],[84,105,122]],
 'bridge-village/bridge-inn':[[54,52,52],[105,86,118]],
 'east-port/east-port-inn':[[107,78,59],[90,119,113]],
 'woodwork-village/woodwork-inn':[[117,109,104],[128,105,72]],
 'bridge-village/bridge-tool-shop':[[82,65,47],[100,115,145]],
 'east-port/east-port-shop':[[48,48,58],[136,97,82]],
 'woodwork-village/woodwork-gear':[[71,54,37],[119,127,72]],
 'woodwork-village/woodwork-goods':[[106,99,75],[127,105,72]],
 'lake/gear':[[81,74,69],null], 'earth/gear':[[115,100,84],null],
 'bridge-village/bridge-gear-shop':[[56,53,57],null],
};
export function roomStaffProfile(zone,instanceId,template,index=0){
 const service=roomServiceIdentity(zone,instanceId,template);
 if(!service)return null;
 const palette=palettes[zone+'/'+instanceId];
 if(!palette)return null;
 const [hair,cloth]=palette;
 return {id:service.id+':'+index,hair:index===0?hair:hair.map(c=>Math.max(24,c-8)),cloth:cloth??null,mode:service.kind==='inn'?'purple':'green'};
}
const clamp=x=>Math.max(0,Math.min(1,x));
const lum=(r,g,b)=>.299*r+.587*g+.114*b;
function dye(data,i,target,weight){
 const l=lum(data[i],data[i+1],data[i+2]),base=lum(...target)||1;
 for(let c=0;c<3;c++)data[i+c]=Math.round(data[i+c]*(1-weight)+Math.max(0,Math.min(255,target[c]*l/base))*weight);
}
export function tintStaffAtlas(data,width,height,p,cellWidth=96,cellHeight=144){
 if(!p)return data;
 for(let row=0;row<height;row+=cellHeight)for(let col=0;col<width;col+=cellWidth){
  const bottom=Math.min(height,row+cellHeight),right=Math.min(width,col+cellWidth);
  let top=bottom;
  for(let y=row;y<bottom&&top===bottom;y++)for(let x=col;x<right;x++)if(data[(y*width+x)*4+3]>96){top=y;break;}
  for(let y=top;y<bottom;y++)for(let x=col;x<right;x++){
   const i=(y*width+x)*4;if(data[i+3]<16)continue;
   const r=data[i],g=data[i+1],b=data[i+2],l=lum(r,g,b),offset=y-top;
   // Limit to the crown and hair-colored midtones. Bright skin, black eyes,
   // alpha, silhouettes and lower garments are untouched for the hair pass.
   const hair=clamp((27-offset)/8)*clamp((l-27)/15)*clamp((150-l)/24)*clamp((47-Math.abs(r-g))/12)*clamp((62-Math.abs(r-b))/15);
   if(hair>.02)dye(data,i,p.hair,.86*hair);
   if(p.cloth&&y-row>56){
    const cloth=p.mode==='purple'?clamp((r-g-3)/16)*clamp((b-g-2)/13):clamp((g-r+9)/15)*clamp((g-b-4)/18);
    if(cloth>.02)dye(data,i,p.cloth,.80*cloth);
   }
  }
 }
 return data;
}

// A tool shop borrows the tea room's floor and counter, not its cook or menu.
// All replacements preserve the exact authored fixture footprint and collision.
export function roomStaffEntries(plan,zone,instanceId){
 return roomServiceIdentity(zone,instanceId,plan.id)?.kind==='goods'?plan.staff.slice(0,1):plan.staff;
}
export function roomMerchandiseProps(plan,zone,instanceId){
 if(roomServiceIdentity(zone,instanceId,plan.id)?.kind!=='goods')return plan.props;
 const replace={grill:'goods-crate',stove:'goods-crate',pot:'storageJar','tea-table':'goods-table'};
 return plan.props.map(([kind,...p])=>[replace[kind]??kind,...p]);
}
