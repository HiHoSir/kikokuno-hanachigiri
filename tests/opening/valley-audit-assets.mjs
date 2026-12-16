import {readFileSync} from 'node:fs';
export function valleyAssetFor(role){
 const key=role==='farmer'?'m':'f',b=readFileSync(new URL('../../game/assets/valley-elder-'+key+'-astra.bin',import.meta.url));
 return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);
}
