export function statusValues(hero,vitals){
 return {hp:`${vitals.hp} / ${hero.hp}`,mp:`${vitals.mp} / ${hero.mp}`,
  atk:String(hero.atk),def:String(hero.def),speed:String(hero.speed),spellPower:String(hero.spellPower)};
}
