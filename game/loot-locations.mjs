// Stable identities: never recycle a collected id. The physical prop itself
// is the clue. Ordinary visible cave chests retain their existing interaction.
export const LOOT=Object.freeze({
 'foothill-stone':{zone:'field',x:11.85,z:-2.22,kind:'gear',gear:'trailTabi'},
 'clay-money':{zone:'clay',kind:'money',amount:24},
 'clay-dumpling':{zone:'clay',kind:'item',item:'dumpling',amount:1},
 'clay-water':{zone:'clay',kind:'item',item:'spiritWater',amount:2},
 'clay-brace':{zone:'clay',kind:'gear',gear:'stoneBrace'},
 'fish-chest':{zone:'lake',room:'home',prop:'plainChest',title:'タンス',kind:'gear',gear:'cottonBrace'},
 'farm-jar':{zone:'lake',room:'cedar-home',prop:'storageJar',title:'壺',kind:'money',amount:12},
 'farm-chest':{zone:'lake',room:'cedar-home',prop:'chest',title:'タンス',kind:'item',item:'herb',amount:2},
 'weave-cabinet':{zone:'lake',room:'plaster-home',prop:'thread',title:'糸の棚',kind:'item',item:'guardCharm',amount:1},
 'fish-floatbox':{zone:'lake',room:'home',prop:'washTub',title:'洗い桶',kind:'description',text:'網や漁具を洗うための桶。'},
 'earth-inn-shelf':{zone:'earth',room:'inn',prop:'shelf',title:'棚',kind:'description',text:'旅人が忘れた品を保管している。'}
});
export const LOOT_IDS=Object.freeze(Object.keys(LOOT));
