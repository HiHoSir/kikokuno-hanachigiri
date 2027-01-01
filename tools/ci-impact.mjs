// Conservative browser coverage budgets. Unknown or shared changes run all suites.
import {execFileSync} from 'node:child_process';
import {appendFileSync,readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
export const ALL_GROUPS=Object.freeze(['map','shop','world','party-combat','party-rewards','party-recovery','tsukumo','walk','shadow','forest']);
const rules=[
 [/^game\/shop-menu\.(css|mjs)$/,['shop']],
 [/^game\/enishi-(progress|sound|travel)\.mjs$/,['forest']],
 [/^game\/assets\/opponents\//,['party-combat','party-rewards','forest']],
 [/^game\/forest-(atmosphere|dungeon-(layout|scene)|floor-style|landscape-scene|sprite-trees|tree-form|understory(-layout)?)\.mjs$/,['world','walk','shadow','forest']],
 [/^game\/assets\/(forest-(plant|floor|fallen|sugi)-[^/]+|cedar(-column|-full|-flare)?|kunugi|maple|momiji-(green|red))\.(webp|svg)$/,['world','walk','shadow','forest']],
 [/^game\/forest-(dungeon-story|story-vision)\.mjs$/,['forest']],
 [/^game\/forest-enemies\.mjs$/,['world','party-combat','party-rewards','forest']],
 [/^game\/woodwork-(field-site|village-layout|village-scene)\.mjs$/,['world','shadow','forest']],
 [/^game\/(moon-shell-glint|kyubi-shell-event|kyubi-shell-rewards)\.mjs$/,['world','party-rewards','party-recovery']],
 [/^game\/(riparian-nature|foothill-brook-render|foothill-spring-layout)\.mjs$/,['world','walk']],
 [/^game\/(enemy-models|enemy-sizes)\.mjs$/,['party-combat','party-rewards','forest']],
 [/^game\/(shop-signs)\.mjs$/,['map','shop','world','shadow']],
 [/^game\/(wind-pinwheels|wind-air-effects)\.mjs$/,['world','walk','shadow']],
 [/^tests\/ci-impact\.test\.js$/,ALL_GROUPS],
];
export function selectImpact(paths,full=false){
 if(full)return {unit:true,groups:[...ALL_GROUPS]};
 let unit=false;
 const groups=new Set();
 for(const path of paths){
  if(/^docs\/.*\.md$/.test(path)||path==='README.md')continue;
  unit=true;
  const rule=rules.find(([re])=>re.test(path));
  if(!rule)return {unit:true,groups:[...ALL_GROUPS]};
  for(const group of rule[1])groups.add(group);
 }
 return {unit,groups:ALL_GROUPS.filter(x=>groups.has(x))};
}
// Ignore only exact version-string rewrites on static ES import statements.
export function cacheOnly(before,after){
 const normalize=s=>s.replace(/(^\s*import\s+(?:[^;\n]*?\s+from\s+)?['"][^'"\n]+\.mjs\?v=)[\w.-]+(?=['"])/gm,'$1<VERSION>');
 return before!==after&&normalize(before)===normalize(after);
}
export function validReceipt(receipt,expected){
 return receipt?.schema===1&&['tree','head','runId'].every(k=>typeof expected[k]==='string'&&expected[k].length>0&&receipt[k]===expected[k]);
}
const git=(...args)=>execFileSync('git',args,{encoding:'utf8',maxBuffer:64*1024*1024});
export function changedPaths(base,head){
 const paths=git('diff','--name-only','--no-renames','-z',base,head).split('\0').filter(Boolean);
 return paths.filter(p=>{
  if(!p.endsWith('.mjs'))return true;
  try{return !cacheOnly(git('show',base+':'+p),git('show',head+':'+p));}catch{return true;}
 });
}
function emit(plan){
 const lines=['unit='+String(plan.unit),...ALL_GROUPS.map(g=>g.replaceAll('-','_')+'='+String(plan.groups.includes(g)))];
 const suites=['combat','rewards','recovery'].filter(x=>plan.groups.includes('party-'+x));
 lines.push('party='+String(suites.length>0),'party_matrix='+JSON.stringify({engine:['chromium','webkit'],suite:suites.length?suites:['combat']}));
 console.log(JSON.stringify(plan));
 if(process.env.GITHUB_OUTPUT)appendFileSync(process.env.GITHUB_OUTPUT,lines.join('\n')+'\n');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [mode,...args]=process.argv.slice(2);
 if(mode==='receipt'){
  try{process.exit(validReceipt(JSON.parse(readFileSync(args[0],'utf8')),{tree:args[1],head:args[2],runId:args[3]})?0:1);}catch{process.exit(1);}
 }else if(mode==='reuse')emit({unit:false,groups:[]});
 else if(mode==='full')emit(selectImpact([],true));
 else if(mode==='diff'){
  try{emit(selectImpact(changedPaths(...args)));}catch(e){console.warn('Unable to classify changes, running full coverage:',e.message);emit(selectImpact([],true));}
 }else throw new Error('expected full, diff, reuse or receipt');
}
