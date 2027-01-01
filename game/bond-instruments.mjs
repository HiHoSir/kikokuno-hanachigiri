import {FOREST_CONTRACT_FLAG} from './forest-dungeon-story.mjs?v=firstAwakening1';
// The instruments are proof of restored bonds, not consumables. Deriving the
// collection from the existing completion flags makes old saves compatible.
export const BOND_INSTRUMENTS=Object.freeze([
 Object.freeze({id:'water-harp',name:'水の竪琴',description:'水の流れを司る蛟から授かった竪琴。',flag:'mizuchiResolved'}),
 Object.freeze({id:'earth-bell',name:'土鈴',description:'大地の恵みを司る土鈴の番人から授かった鈴。',flag:'earthResolved'}),
 Object.freeze({id:'wind-flute',name:'風の篠笛',description:'風を司る天狗から授かった篠笛。',flag:'windResolved'}),
 Object.freeze({id:'forest-xylophone',name:'森の木琴',description:'森のめぐみをわかちあうための木琴。',flag:FOREST_CONTRACT_FLAG})
]);
export const bondInstruments=progress=>BOND_INSTRUMENTS.filter(p=>p.id==='wind-flute'?Boolean((progress?.windFlags??0)&16):p.id==='forest-xylophone'?Boolean(progress?.handled?.includes(FOREST_CONTRACT_FLAG)):progress?.[p.flag]===true);
export const WATER_INSTRUMENT_PAGES=[['蛟','これは水の竪琴。水の流れを忘れぬよう、お前に託そう。','water-harp'],['緋月','水の竪琴を手に入れた。']];
export const EARTH_INSTRUMENT_PAGES=[['土鈴の番人','これを持ってゆけ。大地の恵みを忘れぬための土鈴だ。'],['緋月','土鈴を手に入れた。','clay-bell']];

export const WIND_INSTRUMENT_PAGES=[['天狗','これは風の篠笛。風と共に旅を続けるがよい。'],['天狗','東の港からなら、帆船で海へ出られるぞ。'],['緋月','風の篠笛を手に入れた。']];
