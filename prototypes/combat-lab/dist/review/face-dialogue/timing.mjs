export const END=6600;
const hero=[[1450,1],[1620,2],[1950,3],[2220,4],[2460,5],[2850,6]];
const white=[[3200,1],[3420,2],[3710,3],[3940,4],[4250,5],[4580,6]];
function frame(t,key){let n=0;for(const [at,i] of key)if(t>=at)n=i;return n;}
export function at(t,animate=true) {
 const line=t<1830?0:t<4290?1:2;
 return {line,hero:animate?frame(t,hero):0,white:animate?frame(t,white):0};
}
